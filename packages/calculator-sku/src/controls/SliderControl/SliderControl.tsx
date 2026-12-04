import { useMemo } from 'react';

import { FieldDecorator, FieldSlider, FieldSliderProps } from '@snack-uikit/fields';

import { Characteristic, OptionModel } from '../../types';
import { getLabelTooltip } from '../../utils';

type SliderControlProps = {
  /** Характеристика, значения которой выбираем. */
  characteristic: Characteristic;
  /** Значения характеристики. */
  options: OptionModel[];
  /** Вызывается при выборе значения. */
  onChange(value: string): void;
};

export function SliderControl({ characteristic, options, onChange }: SliderControlProps) {
  // У слайдера нельзя выключить отдельную отметку — запрещённые правилом значения не показываем.
  const visibleOptions = options.filter(option => !option.disabled && (option.available || option.selected));
  // FieldSlider при смене marks повторно обрабатывает ввод и может вызвать onChange.
  // Ключ по значениям сохраняет ссылку на marks, когда меняется только выбранная опция.
  const valuesKey = visibleOptions.map(option => option.value).join('|');

  const sortedValues = useMemo(
    () => visibleOptions.map(option => option.value).sort((a, b) => Number(a) - Number(b)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [valuesKey],
  );

  const marks = useMemo(
    () =>
      sortedValues.reduce<FieldSliderProps['marks']>((result, value, index) => {
        result[index + 1] = Number(value);
        return result;
      }, {}),
    [sortedValues],
  );

  const textInputValueFormatter = (index: number): string => String(marks[index] ?? index);

  const selectedValue = visibleOptions.find(option => option.selected)?.value;
  const currentIndex = selectedValue ? sortedValues.indexOf(selectedValue) + 1 : 1;

  if (sortedValues.length === 0) {
    return null;
  }

  return (
    <FieldDecorator label={characteristic.name} labelTooltip={getLabelTooltip(characteristic)} size='m'>
      <FieldSlider
        range={false}
        size='m'
        value={currentIndex}
        marks={marks}
        min={1}
        max={sortedValues.length}
        step={null}
        showScaleBar
        disabled={sortedValues.length <= 1}
        textInputFormatter={textInputValueFormatter}
        tipFormatter={mark => String(marks?.[mark as number] ?? mark)}
        onChange={newValue => {
          const index = Array.isArray(newValue) ? newValue[0] : newValue;
          const valueByKey = String(marks[index as number] ?? sortedValues[(index as number) - 1]);
          onChange(valueByKey);
        }}
      />
    </FieldDecorator>
  );
}
