import { ChipToggle } from '@snack-uikit/chips';
import { useToggleGroup } from '@snack-uikit/toggles';

import { OptionModel } from '../../types';

type ChipToggleOptionProps = {
  /** Значение характеристики. */
  option: OptionModel;
};

/** Чип значения в группе. */
export function ChipToggleOption({ option }: ChipToggleOptionProps) {
  const { isChecked, handleClick } = useToggleGroup({ value: option.value });

  return (
    <ChipToggle
      size='m'
      checked={isChecked}
      onChange={handleClick}
      disabled={option.disabled || !option.available}
      label={option.label}
    />
  );
}
