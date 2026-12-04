import { Resource, ValueSetupRange } from '../types';

/** Список инстансов нужен при количестве > 1 или при возможности удалить единственный инстанс. */
export function hasInstanceList(resource: Resource): boolean {
  return resource.instance_count_min === 0 || (resource.instance_count_max ?? resource.instance_count_min) > 1;
}

/** Есть ли диапазон количества: max задан и строго больше min. */
export function hasQuantityRange(resource: Resource): boolean {
  return resource.quantity_max !== undefined && resource.quantity_max > resource.quantity_min;
}

/**
 * Диапазон количества для степпера: quantity_min..quantity_max, суженный range из правил.
 * Нет своего диапазона — undefined. Правило не пересекается с диапазоном ресурса — берём диапазон ресурса.
 */
export function getQuantityRange(resource: Resource, ruleRange?: ValueSetupRange): ValueSetupRange | undefined {
  if (!hasQuantityRange(resource)) return undefined;

  const own = { min: resource.quantity_min, max: resource.quantity_max as number };
  if (!ruleRange) return own;

  const min = Math.max(own.min, ruleRange.min);
  const max = Math.min(own.max, ruleRange.max);
  return min <= max ? { min, max } : own;
}

/** Ограничивает количество диапазоном quantity_min..quantity_max. */
export function clampQuantity(resource: Resource, quantity: number): number {
  const max = resource.quantity_max ?? Number.POSITIVE_INFINITY;
  return Math.min(Math.max(quantity, resource.quantity_min), max);
}

/** Количество по умолчанию. */
export function getDefaultQuantity(resource: Resource): number {
  return clampQuantity(resource, resource.quantity_default ?? resource.quantity_min);
}

/** Ограничивает число инстансов диапазоном instance_count_min..instance_count_max. */
export function clampInstanceCount(resource: Resource, instanceCount: number): number {
  const max = resource.instance_count_max ?? Number.POSITIVE_INFINITY;
  const count = Number.isFinite(instanceCount) ? Math.trunc(instanceCount) : resource.instance_count_min;
  return Math.min(Math.max(count, resource.instance_count_min), max);
}

/** Число инстансов по умолчанию. */
export function getDefaultInstanceCount(resource: Resource): number {
  return clampInstanceCount(resource, resource.instance_count_default ?? resource.instance_count_min);
}
