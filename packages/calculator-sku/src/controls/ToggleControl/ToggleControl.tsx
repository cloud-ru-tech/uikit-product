import { Switch } from '@snack-uikit/toggles';
import { QuestionTooltip } from '@snack-uikit/tooltip';
import { Typography } from '@snack-uikit/typography';

import { Characteristic, OptionModel } from '../../types';
import { getLabelTooltip } from '../../utils';
import styles from './styles.module.scss';

type ToggleControlProps = {
  /** Характеристика, значения которой выбираем. */
  characteristic: Characteristic;
  /** Значения характеристики: булев контрол ждёт 'true' / 'false'. */
  options: OptionModel[];
  /** Вызывается при переключении. */
  onChange(value: string): void;
};

export function ToggleControl({ characteristic, options, onChange }: ToggleControlProps) {
  const selected = options.find(option => option.selected);
  const checked = selected?.value === 'true';
  const labelTooltip = getLabelTooltip(characteristic);

  const locked =
    options.every(option => option.disabled) || !options.some(option => !option.selected && option.available);

  return (
    <div className={styles.toggleRow}>
      <Typography.SansBodyM className={styles.toggleLabel}>
        {characteristic.name}
        {labelTooltip && (
          <span className={styles.tipWrapper}>
            <QuestionTooltip tip={labelTooltip} size='s' tabIndex={-1} />
          </span>
        )}
      </Typography.SansBodyM>

      <Switch
        size='m'
        checked={checked}
        disabled={locked}
        showIcon={false}
        onChange={nextChecked => onChange(String(nextChecked))}
      />
    </div>
  );
}
