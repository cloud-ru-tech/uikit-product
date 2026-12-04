import { FieldStepper } from '@snack-uikit/fields';

import { useCalculatorSkuContext } from '../../../../context';
import { CartItem } from '../../../../types';
import { parseKeyToDataTest } from '../../../../utils';
import styles from './styles.module.scss';

type ServiceFormHeaderCounterProps = {
  /** Открытая позиция расчёта. */
  item?: CartItem;
};

/** Число копий сервиса. Без `onQuantityChange` не показывается. */
export function ServiceFormHeaderCounter({ item }: ServiceFormHeaderCounterProps) {
  const {
    actions: { onQuantityChange },
  } = useCalculatorSkuContext();

  if (!onQuantityChange) return null;

  const handleChange = (value?: number) => {
    if (item) onQuantityChange(item.id, value ?? 1);
  };

  return (
    <div className={styles.counter} data-test-id={parseKeyToDataTest('form-header', 'counter')}>
      <FieldStepper
        size='m'
        step={1}
        min={1}
        max={99}
        allowMoreThanLimits={false}
        disabled={!item}
        value={item?.quantity ?? 1}
        onChange={handleChange}
      />
    </div>
  );
}
