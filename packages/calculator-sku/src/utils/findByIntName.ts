import { Characteristic, Resource } from '../types';

/** Ресурс по int_name — так на него ссылаются правила. */
export function findResourceByIntName(resources: Resource[], intName: string): Resource | undefined {
  return resources.find(r => r.int_name === intName);
}

/** Характеристика ресурса по int_name — так на неё ссылаются правила. */
export function findCharacteristicByIntName(resource: Resource, intName: string): Characteristic | undefined {
  return resource.characteristics.find(c => c.int_name === intName);
}
