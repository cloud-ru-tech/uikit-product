import { Card } from '@snack-uikit/card';

import { useCalculatorSkuContext } from '../../../../context';
import { useServiceEmblem } from '../../../../hooks';
import { useCalculatorLocale } from '../../../../locale';
import { CartItem } from '../../../../types';
import { formatNumber, getPriceByPeriod, parseKeyToDataTest } from '../../../../utils';
import { CartCardMenu } from '../CartCardMenu';
import { FREE_TIER_BADGE } from './constants';
import styles from './styles.module.scss';
import { getCardTitle } from './utils';

type CartCardProps = {
  /** Позиция расчёта. */
  item: CartItem;
};

/** Карточка позиции расчёта: название, цена и меню с удалением. */
export function CartCard({ item }: CartCardProps) {
  const { t } = useCalculatorLocale();
  const {
    pricePeriod,
    selectedItem,
    actions: { onSelect },
  } = useCalculatorSkuContext();

  const emblem = useServiceEmblem(item.icon);
  const price = getPriceByPeriod(item.price, pricePeriod);

  return (
    <Card
      size='s'
      outline
      checked={selectedItem?.id === item.id}
      onClick={onSelect ? () => onSelect(item.id) : undefined}
      promoBadge={item.freeTier ? FREE_TIER_BADGE : undefined}
      data-test-id={parseKeyToDataTest('calculation', 'cart-card')}
    >
      <div className={styles.card}>
        <Card.Header
          className={styles.cardHeader}
          emblem={emblem}
          truncate={{ title: 2, description: 1 }}
          title={getCardTitle(item)}
          description={`${formatNumber(price)} ₽ ${t(`period.${pricePeriod}` as const)}`}
        />

        <CartCardMenu item={item} />
      </div>
    </Card>
  );
}
