import { ValueOf } from '@snack-uikit/utils';

import { Characteristic, OptionModel } from '../../types';
import { SKU_CONTROL } from './constants';

/** Тип UI-контрола для характеристики. */
export type SkuControlType = ValueOf<typeof SKU_CONTROL>;

export type CharacteristicControlProps = {
  /** Характеристика, значения которой выбираем. */
  characteristic: Characteristic;
  /** Значения характеристики. */
  options: OptionModel[];
  /** Тип контрола, если уже вычислен. Без него подбирается по характеристике. */
  controlType?: SkuControlType;
  /** Вызывается при выборе значения. */
  onChange(value: string): void;
};

/** Пропсы конкретного контрола характеристики. */
export type ControlProps = Omit<CharacteristicControlProps, 'controlType'>;
