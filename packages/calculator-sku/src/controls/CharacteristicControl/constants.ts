/** Тип UI-контрола для характеристики. */
export const SKU_CONTROL = {
  Toggle: 'toggle',
  Alert: 'alert',
  Carousel: 'carousel',
  FieldSelect: 'field-select',
  ChipToggle: 'chip-toggle',
  Slider: 'slider',
} as const;

/** Пороги выбора контрола: число опций и длина подписи. */
export const SKU_CONTROL_THRESHOLDS = {
  carouselMinItems: 8,
  selectMinItems: 6,
  maxLabelLength: 12,
} as const;
