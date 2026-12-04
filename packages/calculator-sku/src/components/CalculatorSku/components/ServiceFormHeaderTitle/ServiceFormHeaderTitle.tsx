import { TruncateString } from '@snack-uikit/truncate-string';
import { Typography } from '@snack-uikit/typography';

import { useCalculatorSkuContext } from '../../../../context';
import { useCalculatorLocale } from '../../../../locale';
import { CartItem } from '../../../../types';
import { getCartItemTitle, parseKeyToDataTest } from '../../../../utils';
import { ServiceIcon } from '../ServiceIcon';
import styles from './styles.module.scss';

type ServiceFormHeaderTitleProps = {
  /** Открытая позиция расчёта. */
  item?: CartItem;
};

/** Иконка и название сервиса. */
export function ServiceFormHeaderTitle({ item }: ServiceFormHeaderTitleProps) {
  const { t } = useCalculatorLocale();
  const { isMobile } = useCalculatorSkuContext();

  const TitleComponent = isMobile ? Typography.SansTitleM : Typography.SansTitleL;

  return (
    <div className={styles.title}>
      {item && <ServiceIcon icon={item.icon} size={isMobile ? 's' : 'm'} />}

      <TitleComponent>
        <TruncateString
          text={item ? getCartItemTitle(item) : t('configuration')}
          maxLines={2}
          variant='end'
          data-test-id={parseKeyToDataTest('form-header', 'title')}
        />
      </TitleComponent>
    </div>
  );
}
