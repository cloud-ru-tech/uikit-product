import { ButtonFilled } from '@snack-uikit/button';
import { Tooltip } from '@snack-uikit/tooltip';

import { useCalculatorSkuContext } from '../../../../context';
import { useCalculatorLocale } from '../../../../locale';
import { CartItem } from '../../../../types';
import { parseKeyToDataTest } from '../../../../utils';

type ConnectButtonProps = {
  /** Позиция расчёта, конфигурация которой подключается. Без неё кнопка неактивна. */
  item?: CartItem;
};

/** «Подключить» — показывается, только если задан `actions.onConnectClick`. */
export function ConnectButton({ item }: ConnectButtonProps) {
  const { t } = useCalculatorLocale();
  const {
    selected,
    isMobile,
    actions: { onConnectClick },
  } = useCalculatorSkuContext();

  if (!onConnectClick) {
    return null;
  }

  return (
    <Tooltip hoverDelayOpen={600} open={item ? undefined : false} tip={t('connectTip')}>
      <ButtonFilled
        appearance='primary'
        size='m'
        label={t('connect')}
        fullWidth={isMobile}
        disabled={!item}
        onClick={item ? () => onConnectClick(item, selected) : undefined}
        data-test-id={parseKeyToDataTest('form-header', 'connect-button')}
      />
    </Tooltip>
  );
}
