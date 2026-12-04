import { AvailabilityMode, CalculatorState, Resource, ResourceSelection, Sku, SkuValueMap } from '../types';
import { getCharacteristicRanks, getFixedIds } from './characteristicRanks';
import { getAllValues, getSkuCharacteristicIds } from './characteristicValues';
import { compareValues } from './compareValues';
import { getResourceInstances, instanceSelectionsEqual, withResourceInstances } from './instances';
import { getDefaultInstanceCount, getDefaultQuantity, hasInstanceList } from './resourceBounds';
import { buildSkuValueMap, collectValues, narrowSkus, readSkuCharacteristic, skuMatches } from './skuValueMap';

/** Поля выбора, которые сравниваются напрямую. */
const SCALAR_SELECTION_KEYS = ['selectedSkuId', 'active', 'quantity', 'instanceCount'] as const;

/** SKU со значениями всех характеристик из SKU. Если таких нет — все SKU ресурса. */
function getCompleteSkus(resource: Resource): Sku[] {
  const ids = getSkuCharacteristicIds(resource);
  const complete = resource.sku_list.filter(sku => {
    const map = buildSkuValueMap(sku);
    return ids.every(id => map[id] !== undefined);
  });
  return complete.length > 0 ? complete : resource.sku_list;
}

/** Id характеристик в порядке приоритета. */
function getRankedCharacteristicIds(resource: Resource): string[] {
  const ranks = getCharacteristicRanks(resource.characteristics);
  return resource.characteristics.map(({ id }) => id).sort((a, b) => ranks[a] - ranks[b]);
}

/** Первое значение каждой характеристики из общего списка (SKU, затем правила). */
function getFirstValues(resource: Resource): SkuValueMap {
  return Object.fromEntries(
    resource.characteristics
      .map(({ id }) => [id, getAllValues(resource, id)[0]] as const)
      .filter(([, value]) => value !== undefined),
  );
}

/** Сужает SKU до первого по сортировке значения характеристики. Значений в SKU нет — список не меняется. */
function narrowToFirstValue(skus: Sku[], characteristicId: string): Sku[] {
  const [first] = collectValues(skus, characteristicId).sort(compareValues);
  return first === undefined ? skus : narrowSkus(skus, characteristicId, first);
}

/** Выбор с заданным SKU: характеристики из SKU берут его значения, остальные значения сохраняются. */
function withSku(resource: Resource, selection: ResourceSelection, sku: Sku | undefined): ResourceSelection {
  const skuValues = sku ? buildSkuValueMap(sku) : {};
  const values = { ...selection.values };

  for (const id of getSkuCharacteristicIds(resource)) {
    if (skuValues[id] === undefined) delete values[id];
    else values[id] = skuValues[id];
  }

  return { ...selection, selectedSkuId: sku ? sku.id : null, values };
}

/**
 * Дефолтный выбор: у каждой характеристики первое значение из общего списка, затем
 * идём по характеристикам в порядке приоритета и сужаем SKU до первого значения.
 * Частичные SKU (без значений части характеристик) пропускаем, чтобы выбор был полным.
 */
export function getDefaultSelection(resource: Resource): ResourceSelection {
  const candidates = getRankedCharacteristicIds(resource).reduce(narrowToFirstValue, getCompleteSkus(resource));

  const base: ResourceSelection = {
    resourceId: resource.id,
    selectedSkuId: null,
    values: getFirstValues(resource),
    active: resource.required,
    quantity: getDefaultQuantity(resource),
    instanceCount: getDefaultInstanceCount(resource),
  };
  const selection = withSku(resource, base, candidates[0]);
  return hasInstanceList(resource) ? withResourceInstances(selection, getResourceInstances(selection)) : selection;
}

/** Выбор ресурса из стейта, а если его там нет — дефолтный. */
export function getSelection(state: CalculatorState, resource: Resource): ResourceSelection {
  return state[resource.id] ?? getDefaultSelection(resource);
}

/**
 * Значения характеристики, доступные при текущем выборе: фильтруем SKU по
 * остальным выбранным значениям (набор зависит от mode) и собираем оставшиеся.
 * Значения, которых нет ни в одном SKU (только из правил), SKU не ограничивают.
 */
export function getAvailableValues(
  resource: Resource,
  values: SkuValueMap,
  characteristicId: string,
  mode: AvailabilityMode = 'hierarchical',
): string[] {
  const skuIds = getSkuCharacteristicIds(resource);
  const fixedIds = getFixedIds(resource.characteristics, characteristicId, mode).filter(id => skuIds.includes(id));
  const matching = resource.sku_list.filter(sku => skuMatches(buildSkuValueMap(sku), values, fixedIds));
  const inSkus = new Set(collectValues(resource.sku_list, characteristicId));
  const inMatching = new Set(collectValues(matching, characteristicId));

  return getAllValues(resource, characteristicId).filter(value => !inSkus.has(value) || inMatching.has(value));
}

/** Находит SKU, совпадающий с набором значений по всем характеристикам из SKU. */
export function findSku(resource: Resource, values: SkuValueMap): Sku | undefined {
  const ids = getSkuCharacteristicIds(resource);
  return resource.sku_list.find(sku => skuMatches(buildSkuValueMap(sku), values, ids));
}

/**
 * Меняет одно значение и доводит выбор до реального SKU:
 *  1. берём SKU, где characteristicId === value;
 *  2. по остальным характеристикам (в порядке display_order) сужаемся до тех,
 *     что сохраняют текущее значение; если таких нет — значение подстроится;
 *  3. берём первый оставшийся SKU.
 * Если значения нет ни в одном SKU (оно из правил) — SKU ищем по остальному выбору;
 * не нашёлся — выбор остаётся без SKU. Активность и количества берутся из текущего выбора.
 */
export function selectValue(
  resource: Resource,
  current: ResourceSelection,
  characteristicId: string,
  value: string,
): ResourceSelection {
  const next = { ...current, values: { ...current.values, [characteristicId]: value } };
  const candidates = resource.sku_list.filter(sku => readSkuCharacteristic(sku, characteristicId) === value);

  if (candidates.length === 0) {
    return { ...next, selectedSkuId: findSku(resource, next.values)?.id ?? null };
  }

  const chosen = resource.characteristics
    .filter(c => c.id !== characteristicId)
    .sort((a, b) => a.display_order - b.display_order)
    .reduce((skus, c) => narrowSkus(skus, c.id, current.values[c.id]), candidates)[0];

  return withSku(resource, next, chosen);
}

function sameValues(a: SkuValueMap, b: SkuValueMap): boolean {
  const aKeys = Object.keys(a);
  return aKeys.length === Object.keys(b).length && aKeys.every(key => a[key] === b[key]);
}

/** Сравнивает два выбора по содержимому. */
export function selectionsEqual(a: ResourceSelection, b: ResourceSelection): boolean {
  if (a === b) return true;
  if (!SCALAR_SELECTION_KEYS.every(key => a[key] === b[key]) || !sameValues(a.values, b.values)) return false;
  const aInstances = getResourceInstances(a);
  const bInstances = getResourceInstances(b);
  return (
    aInstances.length === bInstances.length &&
    aInstances.every((instance, index) => instanceSelectionsEqual(instance, bInstances[index]))
  );
}
