import { AdaptiveFieldSelect } from '@cloud-ru/uikit-product-mobile-fields';
import { BaseOptionProps } from '@snack-uikit/fields';

import { useCalculatorLayoutType } from '../../context';
import { Characteristic, OptionModel } from '../../types';
import { compareOptionLabels, getLabelTooltip } from '../../utils';

type FieldSelectControlProps = {
  /** Характеристика, значения которой выбираем. */
  characteristic: Characteristic;
  /** Значения характеристики. */
  options: OptionModel[];
  /** Вызывается при выборе значения. */
  onChange(value: string): void;
};

function toSelectOptions(options: OptionModel[]): BaseOptionProps[] {
  return options
    .map(({ value, label, disabled }) => ({ value, option: label, disabled }))
    .sort((a, b) => compareOptionLabels(a.option, b.option));
}

export function FieldSelectControl({ characteristic, options, onChange }: FieldSelectControlProps) {
  const layoutType = useCalculatorLayoutType();
  const visibleOptions = options.filter(option => option.available || option.disabled || option.selected);
  const selectedValue = visibleOptions.find(option => option.selected)?.value;

  if (visibleOptions.length === 0) {
    return null;
  }

  const fixed = visibleOptions.length <= 1;

  return (
    <AdaptiveFieldSelect
      layoutType={layoutType}
      widthStrategy='eq'
      size='m'
      selection='single'
      searchable={visibleOptions.length > 6}
      showClearButton={false}
      showCopyButton={false}
      readonly={fixed}
      label={characteristic.name}
      labelTooltip={getLabelTooltip(characteristic)}
      value={selectedValue}
      onChange={value => {
        if (value) onChange(value);
      }}
      options={toSelectOptions(visibleOptions)}
    />
  );
}
