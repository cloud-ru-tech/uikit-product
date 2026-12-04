import { useMemo } from 'react';

import { Carousel } from '@snack-uikit/carousel';
import { FieldDecorator } from '@snack-uikit/fields';
import { ToggleGroup } from '@snack-uikit/toggles';

import { Characteristic, OptionModel } from '../../types';
import { getLabelTooltip } from '../../utils';
import { CarouselCardOption } from '../CarouselCardOption';

type CarouselControlProps = {
  /** Характеристика, значения которой выбираем. */
  characteristic: Characteristic;
  /** Значения характеристики. */
  options: OptionModel[];
  /** Вызывается при выборе значения. */
  onChange(value: string): void;
};

export function CarouselControl({ characteristic, options, onChange }: CarouselControlProps) {
  const visibleOptions = useMemo(
    () => options.filter(option => option.available || option.disabled || option.selected),
    [options],
  );
  const selectedValue = visibleOptions.find(option => option.selected)?.value;

  if (visibleOptions.length === 0) {
    return null;
  }

  return (
    <FieldDecorator label={characteristic.name} labelTooltip={getLabelTooltip(characteristic)} size='m'>
      <ToggleGroup
        selectionMode='single'
        value={selectedValue}
        onChange={value => {
          if (value) onChange(value);
        }}
      >
        <Carousel showItems={3} gap='8' swipe arrows={visibleOptions.length > 3}>
          {visibleOptions.map(option => (
            <CarouselCardOption key={option.value} option={option} />
          ))}
        </Carousel>
      </ToggleGroup>
    </FieldDecorator>
  );
}
