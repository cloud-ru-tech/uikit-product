import { Characteristic } from '../types';

/** Тултип у названия характеристики. Нет public_ui_description или пустая строка — без тултипа. */
export function getLabelTooltip(characteristic: Characteristic): string | undefined {
  return characteristic.public_ui_description?.trim() || undefined;
}
