import cn from 'classnames';

import { PlusSVG } from '@cloud-ru/uikit-product-icons';
import { ButtonTonal } from '@snack-uikit/button';
import { Divider } from '@snack-uikit/divider';
import { Scroll } from '@snack-uikit/scroll';
import { TruncateString } from '@snack-uikit/truncate-string';
import { Typography } from '@snack-uikit/typography';

import { useCalculatorSkuContext } from '../../../../context';
import { useCalculatorLocale } from '../../../../locale';
import { formatNumber, getPriceByPeriod, parseKeyToDataTest } from '../../../../utils';
import { CalculationActions } from '../CalculationActions';
import { CartCard } from '../CartCard';
import { PricePeriodSelect } from '../PricePeriodSelect';
import styles from './styles.module.scss';

type CalculationProps = {
  className?: string;
};

/** Правая колонка: корзина уже добавленных сервисов и общая стоимость. */
export function Calculation({ className }: CalculationProps) {
  const { t } = useCalculatorLocale();
  const {
    cart,
    totalPrice,
    pricePeriod,
    isMobile,
    layoutType,
    footerPrice,
    setCatalogOpen,
    actions: { onCatalogOpen },
  } = useCalculatorSkuContext();

  const TitleComponent = isMobile ? Typography.SansTitleL : Typography.SansHeadlineS;

  const handleCatalogOpen = () => {
    onCatalogOpen?.();
    setCatalogOpen(true);
  };

  return (
    <div
      className={cn(styles.calculation, className)}
      data-layout-type={layoutType}
      data-test-id={parseKeyToDataTest('calculation')}
    >
      <div className={styles.header} data-layout-type={layoutType}>
        <TitleComponent className={styles.title}>{t('title')}</TitleComponent>

        <ButtonTonal
          appearance='primary'
          size='m'
          label={t('addService')}
          icon={<PlusSVG />}
          fullWidth={isMobile}
          onClick={handleCatalogOpen}
          data-test-id={parseKeyToDataTest('calculation', 'add-service')}
        />
      </div>

      <Divider />

      {cart.length > 0 && (
        <>
          <Scroll className={styles.scroll} data-test-id={parseKeyToDataTest('calculation', 'cart')}>
            <div className={styles.cart} data-layout-type={layoutType}>
              {cart.map(item => (
                <CartCard key={item.id} item={item} />
              ))}
            </div>
          </Scroll>

          <Divider />
        </>
      )}

      <div className={styles.footer} data-layout-type={layoutType}>
        <div className={styles.summary}>
          <Typography.SansBodyS className={styles.caption}>{t('total')}</Typography.SansBodyS>

          <div className={styles.total} data-test-id={parseKeyToDataTest('calculation', 'total')}>
            <Typography.SansHeadlineS className={styles.totalValue}>
              <TruncateString text={`${formatNumber(getPriceByPeriod(totalPrice, pricePeriod))} ₽`} maxLines={1} />
            </Typography.SansHeadlineS>

            <PricePeriodSelect />
          </div>
        </div>

        <CalculationActions />

        {footerPrice}
      </div>
    </div>
  );
}
