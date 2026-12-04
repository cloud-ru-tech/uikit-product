import {
  AttributeConstraintRule,
  AttributeConstraintRuleAction,
  AttributeConstraintRuleCondition,
  CalculatorState,
  Resource,
  ResourceAttribute,
  ResourceInstanceSelection,
  RuleConstraint,
  RuleConstraintMap,
  SkuValue,
  ValueSetup,
  ValueSetupEnum,
  ValueSetupRange,
} from '../types';
import { characteristicKey, quantityKey } from './attributeKey';
import { getAllValues } from './characteristicValues';
import { compareValues } from './compareValues';
import { findCharacteristicByIntName, findResourceByIntName } from './findByIntName';
import { getInstanceState, getResourceInstances, instanceSelectionsEqual, withResourceInstances } from './instances';
import { hasQuantityRange } from './resourceBounds';
import { getSelection, selectValue } from './selection';
import { getValueSetupType, readSkuValue } from './skuValue';

/** Предел проходов applyRules: защита от правил, которые переключают друг друга по кругу. */
const MAX_RULE_PASSES = 10;

/** Атрибут правила, найденный в ресурсах. */
type AttributeTarget =
  | { kind: 'characteristic'; key: string; resource: Resource; characteristicId: string }
  | { kind: 'quantity'; key: string; resource: Resource };

/** Значения quantity из правил по id ресурса. */
type QuantityDomainMap = Record<string, string[] | undefined>;

/** Множитель quantity в запросе цены по id ресурса. */
export type QuantityMultiplierMap = Record<string, number | undefined>;

function resolveCharacteristicTarget(resource: Resource, intName: string): AttributeTarget | undefined {
  const characteristic = findCharacteristicByIntName(resource, intName);
  if (!characteristic) return undefined;

  return {
    kind: 'characteristic',
    key: characteristicKey(resource.id, characteristic.id),
    resource,
    characteristicId: characteristic.id,
  };
}

function resolveAttribute(resources: Resource[], attribute: ResourceAttribute): AttributeTarget | undefined {
  const resource = findResourceByIntName(resources, attribute.resource_int_name);
  if (!resource) return undefined;

  switch (attribute.attribute_kind) {
    case 'ATTRIBUTE_KIND_QUANTITY':
      return { kind: 'quantity', key: quantityKey(resource.id), resource };
    case 'ATTRIBUTE_KIND_CHARACTERISTIC':
      return resolveCharacteristicTarget(resource, attribute.characteristic_int_name ?? '');
    default:
      return undefined;
  }
}

/** Ключ атрибута правила. Атрибут не найден — undefined. */
function resolveAttributeKey(resources: Resource[], attribute: ResourceAttribute): string | undefined {
  return resolveAttribute(resources, attribute)?.key;
}

/** Текущее значение атрибута из стейта (характеристика или quantity). */
function readAttributeValue(selection: ResourceInstanceSelection, target: AttributeTarget): string | undefined {
  return target.kind === 'quantity' ? String(selection.quantity) : selection.values[target.characteristicId];
}

function conditionMatches(
  resources: Resource[],
  state: CalculatorState,
  condition: AttributeConstraintRuleCondition,
  instance?: ResourceInstanceSelection,
): boolean {
  const target = resolveAttribute(resources, condition.resource_attribute);
  if (!target) return false;

  const expected = readSkuValue(condition.value);
  if (!getSelection(state, target.resource).active || !instance) return expected === '0';

  const current = readAttributeValue(instance, target);
  return (current === undefined && expected === '0') || current === expected;
}

/** AND: условия одного ресурса должны выполняться на одном и том же инстансе. */
export function ruleMatches(
  resources: Resource[],
  state: CalculatorState,
  conditions: AttributeConstraintRuleCondition[],
): boolean {
  const grouped = new Map<Resource, AttributeConstraintRuleCondition[]>();
  for (const condition of conditions) {
    const target = resolveAttribute(resources, condition.resource_attribute);
    if (!target) return false;
    const group = grouped.get(target.resource) ?? [];
    group.push(condition);
    grouped.set(target.resource, group);
  }

  return [...grouped].every(([resource, group]) => {
    const selection = getSelection(state, resource);
    const instances = selection.active ? getResourceInstances(selection) : [];
    return instances.length === 0
      ? group.every(condition => conditionMatches(resources, state, condition))
      : instances.some(instance => group.every(condition => conditionMatches(resources, state, condition, instance)));
  });
}

function readSingleValue(value?: SkuValue): string[] | undefined {
  return value ? [readSkuValue(value)] : undefined;
}

function readEnumValues(setupEnum?: ValueSetupEnum): string[] {
  return (setupEnum?.values ?? []).map(readSkuValue);
}

/** Значения из value / enum строками. Для range и multiply — undefined. */
function readSetupValues(setup: ValueSetup): string[] | undefined {
  switch (getValueSetupType(setup)) {
    case 'value':
      return readSingleValue(setup.value);
    case 'enum':
      return readEnumValues(setup.enum);
    default:
      return undefined;
  }
}

/** ValueSetup → ограничение. multiply пока не поддерживаем: не определено, что на что умножать. */
function toConstraint(setup: ValueSetup): RuleConstraint | undefined {
  const setupType = getValueSetupType(setup);

  if (setupType === 'value' || setupType === 'enum') {
    return { values: readSetupValues(setup), locked: setupType === 'value' };
  }

  if (setupType === 'range' && setup.range) {
    return { range: setup.range, locked: false };
  }

  return undefined;
}

function intersectValues(a?: string[], b?: string[]): string[] | undefined {
  if (!a) return b;
  if (!b) return a;
  return a.filter(value => b.includes(value));
}

function intersectRanges(a?: ValueSetupRange, b?: ValueSetupRange): ValueSetupRange | undefined {
  if (!a) return b;
  if (!b) return a;
  return { min: Math.max(a.min, b.min), max: Math.min(a.max, b.max) };
}

/** Пересечение двух ограничений одного атрибута. */
function mergeConstraints(a: RuleConstraint | undefined, b: RuleConstraint): RuleConstraint {
  if (!a) return b;

  return {
    values: intersectValues(a.values, b.values),
    range: intersectRanges(a.range, b.range),
    locked: a.locked || b.locked,
  };
}

function isInValues(value: string, values?: string[]): boolean {
  return !values || values.includes(value);
}

function isInRange(value: string, range?: ValueSetupRange): boolean {
  if (!range) return true;

  const numeric = Number(value);
  return numeric >= range.min && numeric <= range.max;
}

/** Проходит ли значение ограничение. Без ограничения — проходит любое. */
export function isAllowedByConstraint(value: string, constraint?: RuleConstraint): boolean {
  if (!constraint) return true;
  return isInValues(value, constraint.values) && isInRange(value, constraint.range);
}

function addActionConstraint(
  constraints: RuleConstraintMap,
  resources: Resource[],
  action: AttributeConstraintRuleAction,
): void {
  const key = resolveAttributeKey(resources, action.resource_attribute);
  const constraint = toConstraint(action.value_setup);
  if (key === undefined || !constraint) return;

  constraints[key] = mergeConstraints(constraints[key], constraint);
}

/** Ограничения от всех правил, у которых выполнены conditions. */
export function getRuleConstraints(
  resources: Resource[],
  state: CalculatorState,
  rules: AttributeConstraintRule[],
): RuleConstraintMap {
  const constraints: RuleConstraintMap = {};

  rules
    .filter(rule => ruleMatches(resources, state, rule.conditions))
    .forEach(rule => rule.actions.forEach(action => addActionConstraint(constraints, resources, action)));

  return constraints;
}

/** Значения quantity из conditions без `0`: отсутствие ресурса задаётся его выключением. */
function collectConditionQuantities(resources: Resource[], rule: AttributeConstraintRule, key: string): string[] {
  return rule.conditions
    .filter(condition => resolveAttributeKey(resources, condition.resource_attribute) === key)
    .map(condition => readSkuValue(condition.value))
    .filter(value => value !== '0');
}

/**
 * Постоянные значения quantity — из conditions правил. Нужны ресурсам без диапазона
 * quantity_min..quantity_max: кроме правил выбор взять неоткуда. Значения из actions
 * в домен не входят — они доступны, только пока их правило срабатывает (см. `getAllowedQuantities`).
 * Если диапазон есть, quantity выбирается степпером, а правила только сужают.
 */
export function getQuantityDomain(
  resources: Resource[],
  resource: Resource,
  rules: AttributeConstraintRule[],
): string[] | undefined {
  if (hasQuantityRange(resource)) return undefined;

  const key = quantityKey(resource.id);
  const domain = new Set(rules.flatMap(rule => collectConditionQuantities(resources, rule, key)));

  return domain.size > 0 ? [...domain].sort(compareValues) : undefined;
}

/** Домены quantity всех ресурсов: считаются один раз на набор ресурсов и правил. */
export function getQuantityDomains(resources: Resource[], rules: AttributeConstraintRule[]): QuantityDomainMap {
  return Object.fromEntries(resources.map(resource => [resource.id, getQuantityDomain(resources, resource, rules)]));
}

/**
 * Допустимые значения quantity: value / enum сработавших правил, а без них — домен
 * из conditions. Ограничение range сужает результат.
 */
export function getAllowedQuantities(domain: string[] | undefined, constraint?: RuleConstraint): string[] {
  const base = constraint?.values ?? domain ?? [];
  return base.filter(value => isAllowedByConstraint(value, constraint));
}

/** Первое допустимое значение, если текущее не допустимо. */
function pickAllowedQuantity(quantity: number, domain?: string[], constraint?: RuleConstraint): number | undefined {
  const allowed = getAllowedQuantities(domain, constraint);
  if (allowed.length === 0 || allowed.includes(String(quantity))) return undefined;

  return Number(allowed[0]);
}

/** Значение, прижатое к диапазону, если текущее за его пределами. */
function clampToRange(quantity: number, range?: ValueSetupRange): number | undefined {
  if (!range) return undefined;

  const clamped = Math.min(Math.max(quantity, range.min), range.max);
  return clamped === quantity ? undefined : clamped;
}

/** Новое значение quantity под правила. undefined — менять нечего. */
function getFittedQuantity(quantity: number, domain?: string[], constraint?: RuleConstraint): number | undefined {
  const hasValues = Boolean(domain || constraint?.values);

  return hasValues ? pickAllowedQuantity(quantity, domain, constraint) : clampToRange(quantity, constraint?.range);
}

/** Подгоняет quantity ресурса под правила. Возвращает тот же state, если менять нечего. */
function fitQuantity(
  state: CalculatorState,
  resource: Resource,
  domain: string[] | undefined,
  constraint: RuleConstraint | undefined,
): CalculatorState {
  const selection = getSelection(state, resource);
  const next = getFittedQuantity(selection.quantity, domain, constraint);

  if (next === undefined || Number.isNaN(next)) return state;

  return { ...state, [resource.id]: { ...selection, quantity: next } };
}

/**
 * Множители quantity от сработавших правил с `multiply`. Несколько правил на один ресурс
 * перемножаются. Ресурса без таких правил в карте нет — множитель 1.
 */
export function getQuantityMultipliers(
  resources: Resource[],
  state: CalculatorState,
  rules: AttributeConstraintRule[],
): QuantityMultiplierMap {
  const multipliers: QuantityMultiplierMap = {};

  rules
    .filter(rule => ruleMatches(resources, state, rule.conditions))
    .flatMap(rule => rule.actions)
    .forEach(action => {
      const target = resolveAttribute(resources, action.resource_attribute);
      const { multiply } = action.value_setup;
      if (target?.kind !== 'quantity' || multiply === undefined) return;

      multipliers[target.resource.id] = (multipliers[target.resource.id] ?? 1) * multiply;
    });

  return multipliers;
}

/** Первое значение характеристики из общего списка (SKU, затем правила), которое проходит ограничение. */
function findFittingValue(
  resource: Resource,
  characteristicId: string,
  constraint: RuleConstraint,
): string | undefined {
  const existing = getAllValues(resource, characteristicId);

  return (constraint.values ?? existing).find(
    value => existing.includes(value) && isAllowedByConstraint(value, constraint),
  );
}

/** Подгоняет значение характеристики под правило, подбирая реальный SKU. */
function fitCharacteristic(
  state: CalculatorState,
  resource: Resource,
  characteristicId: string,
  constraint: RuleConstraint,
): CalculatorState {
  const selection = getSelection(state, resource);
  const current = selection.values[characteristicId];
  if (current !== undefined && isAllowedByConstraint(current, constraint)) return state;

  const target = findFittingValue(resource, characteristicId, constraint);
  if (target === undefined) return state;

  return { ...state, [resource.id]: selectValue(resource, selection, characteristicId, target) };
}

/** Подгоняет все характеристики ресурса под ограничения. */
function fitCharacteristics(
  state: CalculatorState,
  resource: Resource,
  constraints: RuleConstraintMap,
): CalculatorState {
  return resource.characteristics.reduce((next, { id }) => {
    const constraint = constraints[characteristicKey(resource.id, id)];
    return constraint ? fitCharacteristic(next, resource, id, constraint) : next;
  }, state);
}

/** Один проход: считаем ограничения по текущему state и подгоняем под них все атрибуты. */
function fitStateToRules(
  resources: Resource[],
  state: CalculatorState,
  rules: AttributeConstraintRule[],
  domains: QuantityDomainMap,
): CalculatorState {
  return resources.reduce((next, resource) => {
    const selection = getSelection(next, resource);
    const instances = getResourceInstances(selection);
    const fittedInstances = instances.map(instance => {
      const context = getInstanceState(next, resource.id, instance);
      const constraints = getRuleConstraints(resources, context, rules);
      const withQuantity = fitQuantity(context, resource, domains[resource.id], constraints[quantityKey(resource.id)]);
      const fitted = fitCharacteristics(withQuantity, resource, constraints)[resource.id];
      return { id: instance.id, selectedSkuId: fitted.selectedSkuId, values: fitted.values, quantity: fitted.quantity };
    });
    if (instances.every((instance, index) => instanceSelectionsEqual(instance, fittedInstances[index]))) return next;
    return { ...next, [resource.id]: withResourceInstances(selection, fittedInstances) };
  }, state);
}

/**
 * Применяет правила: если conditions выполнены — значение атрибута из actions
 * подставляется в state (value — ровно это значение, enum — текущее, если оно
 * в списке, иначе первое из списка). Изменение может включить другие правила,
 * поэтому повторяем, пока state не перестанет меняться.
 */
export function applyRules(
  resources: Resource[],
  state: CalculatorState,
  rules: AttributeConstraintRule[],
): CalculatorState {
  if (rules.length === 0) return state;

  const domains = getQuantityDomains(resources, rules);
  let next = state;

  for (let pass = 0; pass < MAX_RULE_PASSES; pass++) {
    const fitted = fitStateToRules(resources, next, rules, domains);
    if (fitted === next) break;
    next = fitted;
  }

  return next;
}
