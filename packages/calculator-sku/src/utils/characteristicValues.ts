import { AttributeConstraintRule, Characteristic, Resource, ResourceAttribute, ValueSetup } from '../types';
import { compareValues } from './compareValues';
import { getValueSetupType, readSkuValue } from './skuValue';
import { collectValues } from './skuValueMap';

/**
 * Значения любой характеристики собираются из двух источников по порядку:
 *  1. `sku_list` — значения из SKU, отсортированные;
 *  2. `rules` — значения из conditions (кроме `0`, означающего отсутствие значения)
 *     и из value / enum в actions, в порядке появления.
 * Итог — общий список без дублей. Характеристика может жить только в SKU, только в правилах
 * или сразу в обоих местах — логика одна.
 *
 * Значения из правил `prepareResources` складывает в `rule_values`. Там же характеристика
 * с пустым `id` (так бэк присылает характеристики без SKU) получает стабильный id из `int_name`:
 * state и ключи правил работают по `id`.
 */

/** Префикс id, выданного по `int_name`. `#` в UUID не бывает — с id из бэка не пересечётся. */
const INT_NAME_ID_PREFIX = '#int_name:';

/** Результат подготовки ресурсов кэшируем по ссылкам на ресурсы и правила. */
const preparedCache = new WeakMap<Resource[], WeakMap<AttributeConstraintRule[], Resource[]>>();
const skuCharacteristicIdsCache = new WeakMap<Resource, string[]>();

/**
 * Id характеристик, значения которых есть хотя бы в одном SKU. Только по ним выбор
 * сопоставляется с SKU: характеристика без значений в SKU их не различает.
 */
export function getSkuCharacteristicIds(resource: Resource): string[] {
  const cached = skuCharacteristicIdsCache.get(resource);
  if (cached) return cached;

  const ids = resource.characteristics
    .map(({ id }) => id)
    .filter(id => collectValues(resource.sku_list, id).length > 0);
  skuCharacteristicIdsCache.set(resource, ids);
  return ids;
}

/** Все значения характеристики: сначала из SKU (отсортированные), затем из правил. Без дублей. */
export function getAllValues(resource: Resource, characteristicId: string): string[] {
  const skuValues = collectValues(resource.sku_list, characteristicId).sort(compareValues);
  const ruleValues = resource.characteristics.find(({ id }) => id === characteristicId)?.rule_values ?? [];

  return [...new Set([...skuValues, ...ruleValues])];
}

function isSameAttribute(attribute: ResourceAttribute, resource: Resource, characteristic: Characteristic): boolean {
  return (
    attribute.attribute_kind === 'ATTRIBUTE_KIND_CHARACTERISTIC' &&
    attribute.resource_int_name === resource.int_name &&
    attribute.characteristic_int_name === characteristic.int_name
  );
}

function readSetupValues(setup: ValueSetup): string[] {
  switch (getValueSetupType(setup)) {
    case 'value':
      return setup.value ? [readSkuValue(setup.value)] : [];
    case 'enum':
      return (setup.enum?.values ?? []).map(readSkuValue);
    default:
      return [];
  }
}

/** Значения характеристики из правил в порядке появления, без дублей. */
function collectRuleValues(resource: Resource, characteristic: Characteristic, rules: AttributeConstraintRule[]) {
  const values = new Set<string>();
  const isTarget = (attribute: ResourceAttribute) => isSameAttribute(attribute, resource, characteristic);

  for (const rule of rules) {
    rule.conditions
      .filter(condition => isTarget(condition.resource_attribute))
      .forEach(condition => {
        const value = readSkuValue(condition.value);
        if (value !== '0') values.add(value);
      });

    rule.actions
      .filter(action => isTarget(action.resource_attribute))
      .forEach(action => readSetupValues(action.value_setup).forEach(value => values.add(value)));
  }

  return [...values];
}

function prepareCharacteristic(
  resource: Resource,
  characteristic: Characteristic,
  rules: AttributeConstraintRule[],
): Characteristic {
  if (!characteristic.int_name) return characteristic;

  const ruleValues = collectRuleValues(resource, characteristic, rules);
  const id = characteristic.id || `${INT_NAME_ID_PREFIX}${characteristic.int_name}`;
  if (ruleValues.length === 0 && id === characteristic.id) return characteristic;

  return { ...characteristic, id, rule_values: ruleValues };
}

function prepareResource(resource: Resource, rules: AttributeConstraintRule[]): Resource {
  const characteristics = resource.characteristics.map(c => prepareCharacteristic(resource, c, rules));
  const changed = characteristics.some((c, index) => c !== resource.characteristics[index]);

  return changed ? { ...resource, characteristics } : resource;
}

/**
 * Складывает в характеристики значения из правил и выдаёт id характеристикам без него.
 * Ресурсы, которые правила не упоминают, возвращаются по той же ссылке.
 */
export function prepareResources(resources: Resource[], rules: AttributeConstraintRule[]): Resource[] {
  const byRules = preparedCache.get(resources) ?? new WeakMap<AttributeConstraintRule[], Resource[]>();
  const cached = byRules.get(rules);
  if (cached) return cached;

  const prepared = resources.map(resource => prepareResource(resource, rules));
  byRules.set(rules, prepared);
  preparedCache.set(resources, byRules);

  return prepared;
}
