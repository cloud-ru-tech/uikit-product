import { KebabSVG } from '@cloud-ru/uikit-product-icons';
import { AdaptiveDroplist } from '@cloud-ru/uikit-product-mobile-dropdown';
import { ButtonFunction } from '@snack-uikit/button';

import { useCalculatorSkuContext } from '../../../../context';
import { useCalculatorLocale } from '../../../../locale';
import { CartItem } from '../../../../types';
import { parseKeyToDataTest } from '../../../../utils';
import styles from './styles.module.scss';

type CartCardMenuProps = {
  /** Позиция расчёта. */
  item: CartItem;
};

/** Меню карточки с удалением позиции. */
export function CartCardMenu({ item }: CartCardMenuProps) {
  const { t } = useCalculatorLocale();
  const {
    layoutType,
    actions: { onDelete },
  } = useCalculatorSkuContext();

  if (!onDelete) return null;

  return (
    <div className={styles.cardMenu} role='presentation' onClick={event => event.stopPropagation()}>
      <AdaptiveDroplist
        layoutType={layoutType}
        placement='bottom-end'
        size='m'
        closeDroplistOnItemClick
        items={[
          {
            id: 'remove',
            content: { option: t('remove') },
            onClick: () => onDelete(item.id),
          },
        ]}
      >
        <ButtonFunction
          icon={<KebabSVG />}
          size='m'
          data-test-id={parseKeyToDataTest('calculation', 'cart-card-menu')}
        />
      </AdaptiveDroplist>
    </div>
  );
}
