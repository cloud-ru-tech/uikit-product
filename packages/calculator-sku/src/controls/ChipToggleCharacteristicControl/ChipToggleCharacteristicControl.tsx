import { getLabelTooltip } from '../../utils';
import { ControlProps } from '../CharacteristicControl/types';
import { ChipToggleControl } from '../ChipToggleControl';

/** Чипы с подписью и тултипом из характеристики. */
export function ChipToggleCharacteristicControl({ characteristic, options, onChange }: ControlProps) {
  return (
    <ChipToggleControl
      label={characteristic.name}
      labelTooltip={getLabelTooltip(characteristic)}
      options={options}
      onChange={onChange}
    />
  );
}
