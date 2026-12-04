import { ButtonTonal, ButtonTonalProps } from '@snack-uikit/button';
import { Tooltip, TooltipProps } from '@snack-uikit/tooltip';

import { parseKeyToDataTest } from '../../../../utils';
import { HOVER_DELAY } from './constants';

type CalculationActionButtonProps = {
  /** Содержимое тултипа. */
  tip: TooltipProps['tip'];
  /** Иконка кнопки. */
  icon: ButtonTonalProps['icon'];
  /** Суффикс `data-test-id`. */
  testId: string;
  /** Кнопка недоступна. */
  disabled: boolean;
  /** Принудительно открыть тултип. */
  tooltipOpen?: TooltipProps['open'];
  /** Клик по кнопке. */
  onClick: ButtonTonalProps['onClick'];
};

/** Кнопка-иконка действия с тултипом. */
export function CalculationActionButton({
  tip,
  icon,
  testId,
  disabled,
  tooltipOpen,
  onClick,
}: CalculationActionButtonProps) {
  return (
    <Tooltip tip={tip} hoverDelayOpen={HOVER_DELAY} open={tooltipOpen}>
      <ButtonTonal
        size='m'
        appearance='neutral'
        fullWidth
        disabled={disabled}
        icon={icon}
        onClick={onClick}
        data-test-id={parseKeyToDataTest('calculation', testId)}
      />
    </Tooltip>
  );
}
