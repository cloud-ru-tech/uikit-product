import { ResourceBlockModel } from '../../types';

/** Разделитель нужен между двумя подряд идущими обязательными блоками. */
export function needsDivider(blocks: ResourceBlockModel[], index: number): boolean {
  return index > 0 && blocks[index].required && blocks[index - 1].required;
}
