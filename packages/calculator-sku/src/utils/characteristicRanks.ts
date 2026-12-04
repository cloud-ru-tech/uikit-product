import { AvailabilityMode, Characteristic } from '../types';

/**
 * Приоритет характеристик: чем меньше rank, тем выше. Сортировка по
 * display_order, индекс в массиве — тай-брейк (в данных display_order часто 0).
 */
export function getCharacteristicRanks(characteristics: Characteristic[]): Record<string, number> {
  const ordered = [...characteristics].sort((a, b) => a.display_order - b.display_order);
  return Object.fromEntries(ordered.map(({ id }, rank) => [id, rank]));
}

/** Характеристики, по которым фильтруем при вычислении доступности `cid`. */
export function getFixedIds(characteristics: Characteristic[], cid: string, mode: AvailabilityMode): string[] {
  if (mode === 'strict') {
    return characteristics.filter(c => c.id !== cid).map(c => c.id);
  }
  const ranks = getCharacteristicRanks(characteristics);
  const targetRank = ranks[cid] ?? 0;
  return characteristics.filter(c => c.id !== cid && (ranks[c.id] ?? 0) < targetRank).map(c => c.id);
}
