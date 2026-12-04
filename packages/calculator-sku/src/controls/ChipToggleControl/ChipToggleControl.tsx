import { FieldDecorator } from '@snack-uikit/fields';
import { ToggleGroup } from '@snack-uikit/toggles';

import { OptionModel } from '../../types';
import { ChipToggleOption } from '../ChipToggleOption';
import styles from './styles.module.scss';

type ChipToggleControlProps = {
  /** Подпись поля. */
  label: string;
  /** Тултип у подписи. */
  labelTooltip?: string;
  /** Значения характеристики. */
  options: OptionModel[];
  /** Вызывается при выборе значения. */
  onChange(value: string): void;
};

export function ChipToggleControl({ label, labelTooltip, options, onChange }: ChipToggleControlProps) {
  const selectedValue = options.find(option => option.selected)?.value;

  if (options.length === 0) {
    return null;
  }

  return (
    <FieldDecorator label={label} labelTooltip={labelTooltip} size='m'>
      <ToggleGroup
        selectionMode='single'
        value={selectedValue}
        onChange={value => {
          if (value) onChange(value);
        }}
      >
        <div className={styles.chips}>
          {options.map(option => (
            <ChipToggleOption key={option.value} option={option} />
          ))}
        </div>
      </ToggleGroup>
    </FieldDecorator>
  );
}
