import { Typography } from '@snack-uikit/typography';

import { useCalculatorSkuContext } from '../../../../context';
import { useCalculatorLocale } from '../../../../locale';
import { CartItem } from '../../../../types';
import { formatNumber, getPriceByPeriod, parseKeyToDataTest } from '../../../../utils';
import styles from './styles.module.scss';

type ServiceFormHeaderPriceProps = {
  /** Открытая позиция расчёта. */
  item?: CartItem;
};

/** Цена открытой конфигурации за выбранный период. */
export function ServiceFormHeaderPrice({ item }: ServiceFormHeaderPriceProps) {
  const { t } = useCalculatorLocale();
  const { price, pricePeriod } = useCalculatorSkuContext();

  return (
    <div className={styles.summary} data-test-id={parseKeyToDataTest('form-header', 'price')}>
      <Typography.SansTitleM>
        {formatNumber(item ? getPriceByPeriod(price, pricePeriod) : 0)}&nbsp;₽
      </Typography.SansTitleM>
      <Typography.SansBodyS className={styles.caption}>
        {t(`priceCaption.${pricePeriod}` as const)}
      </Typography.SansBodyS>
    </div>
  );
}
