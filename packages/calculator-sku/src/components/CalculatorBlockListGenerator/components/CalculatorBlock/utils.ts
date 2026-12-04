import { ResourceBlockModel } from '../../../../types';
import { hasInstanceList } from '../../../../utils/resourceBounds';

/** Рендерится ли контрол количества: значения из правил или диапазон. */
export function hasQuantityControl(block: ResourceBlockModel): boolean {
  return block.quantityOptions ? block.quantityOptions.length > 0 : Boolean(block.quantityRange);
}

/** Есть ли что показать внутри блока. */
export function hasBlockContent(block: ResourceBlockModel): boolean {
  return block.characteristics.length > 0 || hasQuantityControl(block) || hasInstanceList(block.resource);
}
