import { CharacteristicControl, resolveCharacteristicControl } from '../../../../controls/CharacteristicControl';
import { CharacteristicBlockModel } from '../../../../types';
import { ControlCell } from '../ControlCell';
import { WIDE_CONTROLS } from './constants';

type CharacteristicItemProps = CharacteristicBlockModel & {
  /** Вызывается при выборе значения. */
  onChange(value: string): void;
};

/** Характеристика ресурса в сетке: тип контрола вычисляется один раз. */
export function CharacteristicItem({ characteristic, options, onChange }: CharacteristicItemProps) {
  const controlType = resolveCharacteristicControl({ characteristic, options });

  return (
    <ControlCell wide={WIDE_CONTROLS.includes(controlType)}>
      <CharacteristicControl
        characteristic={characteristic}
        options={options}
        controlType={controlType}
        onChange={onChange}
      />
    </ControlCell>
  );
}
