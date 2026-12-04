import { Resource } from '../../types';

/** Есть ли диапазон инстансов: max задан и строго больше min. */
export function hasInstanceCountRange(resource: Resource): boolean {
  return resource.instance_count_max !== undefined && resource.instance_count_max > resource.instance_count_min;
}
