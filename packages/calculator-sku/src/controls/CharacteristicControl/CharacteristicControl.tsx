import { ComponentType } from 'react';

import { AlertControl } from '../AlertControl';
import { CarouselControl } from '../CarouselControl';
import { ChipToggleCharacteristicControl } from '../ChipToggleCharacteristicControl';
import { FieldSelectControl } from '../FieldSelectControl';
import { SliderControl } from '../SliderControl';
import { ToggleControl } from '../ToggleControl';
import { SKU_CONTROL } from './constants';
import { CharacteristicControlProps, ControlProps, SkuControlType } from './types';
import { resolveCharacteristicControl } from './utils';

const CONTROLS: Record<SkuControlType, ComponentType<ControlProps>> = {
  [SKU_CONTROL.Toggle]: ToggleControl,
  [SKU_CONTROL.Alert]: AlertControl,
  [SKU_CONTROL.Carousel]: CarouselControl,
  [SKU_CONTROL.FieldSelect]: FieldSelectControl,
  [SKU_CONTROL.Slider]: SliderControl,
  [SKU_CONTROL.ChipToggle]: ChipToggleCharacteristicControl,
};

/** Подбирает контрол под характеристику и рисует его. */
export function CharacteristicControl({ controlType, ...props }: CharacteristicControlProps) {
  const Control = CONTROLS[controlType ?? resolveCharacteristicControl(props)];

  return <Control {...props} />;
}
