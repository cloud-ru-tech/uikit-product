import { Resource, Sku, SkuCharacteristicValue, SkuValueLabelMap, SkuValueMap } from '../types';
import { readSkuValue } from './skuValue';

/** SKU и ресурсы из конфига не меняются, поэтому разбор кэшируем по ссылке. */
const skuValueMapCache = new WeakMap<Sku, SkuValueMap>();
const valueLabelMapCache = new WeakMap<Resource, SkuValueLabelMap>();

/**
 * Раскладывает SKU в map characteristic_id -> строковое значение.
 * Результат общий для всех вызовов — не мутировать.
 */
export function buildSkuValueMap(sku: Sku): SkuValueMap {
  const cached = skuValueMapCache.get(sku);
  if (cached) return cached;

  const map: SkuValueMap = {};
  for (const cv of sku.characteristic_values) {
    map[cv.characteristic_id] = readSkuValue(cv.value);
  }
  skuValueMapCache.set(sku, map);
  return map;
}

function addValueLabel(labels: SkuValueLabelMap, cv: SkuCharacteristicValue): void {
  const description = cv.description?.trim();
  if (!description) return;

  const byValue = (labels[cv.characteristic_id] ??= {});
  const value = readSkuValue(cv.value);
  byValue[value] ??= description;
}

/**
 * Собирает человекочитаемые подписи значений по всем SKU ресурса:
 * characteristic_id -> значение -> description. Пустые description
 * пропускаем — для таких значений подписью останется само значение.
 */
export function buildValueLabelMap(resource: Resource): SkuValueLabelMap {
  const cached = valueLabelMapCache.get(resource);
  if (cached) return cached;

  const labels: SkuValueLabelMap = {};
  for (const sku of resource.sku_list) {
    sku.characteristic_values.forEach(cv => addValueLabel(labels, cv));
  }
  valueLabelMapCache.set(resource, labels);
  return labels;
}

/** Совпадает ли SKU с выбором по заданному набору характеристик. */
export function skuMatches(skuMap: SkuValueMap, values: SkuValueMap, fixedIds: string[]): boolean {
  return fixedIds.every(id => skuMap[id] === values[id]);
}

/** Значение характеристики в SKU. */
export function readSkuCharacteristic(sku: Sku, characteristicId: string): string | undefined {
  return buildSkuValueMap(sku)[characteristicId];
}

/** Уникальные значения характеристики по списку SKU в порядке появления. */
export function collectValues(skus: Sku[], characteristicId: string): string[] {
  const seen = new Set<string>();
  for (const sku of skus) {
    const value = readSkuCharacteristic(sku, characteristicId);
    if (value !== undefined) seen.add(value);
  }
  return [...seen];
}

/** Оставляет SKU с нужным значением характеристики. Если таких нет — список не меняется. */
export function narrowSkus(skus: Sku[], characteristicId: string, value: string | undefined): Sku[] {
  const narrowed = skus.filter(sku => readSkuCharacteristic(sku, characteristicId) === value);
  return narrowed.length > 0 ? narrowed : skus;
}
