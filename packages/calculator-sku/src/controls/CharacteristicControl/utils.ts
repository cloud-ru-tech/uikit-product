import { Characteristic, OptionModel } from '../../types';
import { SKU_CONTROL, SKU_CONTROL_THRESHOLDS } from './constants';
import { SkuControlType } from './types';

type ResolveCharacteristicControlInput = {
  characteristic: Characteristic;
  options: OptionModel[];
};

function hasLongLabel(options: OptionModel[]): boolean {
  return options.some(option => (option.label ?? option.value).length > SKU_CONTROL_THRESHOLDS.maxLabelLength);
}

/** У опций есть подзаголовок — режим карточек. */
function optionsHaveTitleAndSubtitle(options: OptionModel[]): boolean {
  return options.some(option => Boolean(option.description));
}

/** Опции с подзаголовками: много — карусель, мало — селект. */
function resolveCardControl(options: OptionModel[]): SkuControlType {
  return options.length > SKU_CONTROL_THRESHOLDS.carouselMinItems ? SKU_CONTROL.Carousel : SKU_CONTROL.FieldSelect;
}

/** Числа: много — слайдер, длинные подписи — селект, иначе чипы. */
function resolveNumericControl(options: OptionModel[]): SkuControlType {
  if (options.length > SKU_CONTROL_THRESHOLDS.selectMinItems) return SKU_CONTROL.Slider;
  return hasLongLabel(options) ? SKU_CONTROL.FieldSelect : SKU_CONTROL.ChipToggle;
}

/** Текст: много или длинные подписи — селект, иначе чипы. */
function resolveTextControl(options: OptionModel[]): SkuControlType {
  const needsSelect = options.length > SKU_CONTROL_THRESHOLDS.selectMinItems || hasLongLabel(options);
  return needsSelect ? SKU_CONTROL.FieldSelect : SKU_CONTROL.ChipToggle;
}

/**
 * Выбор контрола: bool → Toggle, карточки → Carousel/FieldSelect,
 * текст/число → FieldSelect/ChipToggle/Slider.
 */
export function resolveCharacteristicControl({
  characteristic,
  options,
}: ResolveCharacteristicControlInput): SkuControlType {
  if (characteristic.value_kind === 'VALUE_KIND_BOOL') return SKU_CONTROL.Toggle;
  if (optionsHaveTitleAndSubtitle(options)) return resolveCardControl(options);

  return characteristic.value_kind === 'VALUE_KIND_INT' ? resolveNumericControl(options) : resolveTextControl(options);
}
