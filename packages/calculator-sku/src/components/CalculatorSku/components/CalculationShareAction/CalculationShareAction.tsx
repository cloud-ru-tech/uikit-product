import { MouseEvent, useEffect, useRef, useState } from 'react';

import { CheckFilledSVG, LinkSVG } from '@cloud-ru/uikit-product-icons';

import { useCalculatorLocale } from '../../../../locale';
import { CartItem } from '../../../../types';
import { CalculationActionButton } from '../CalculationActionButton';
import { LINK_COPIED_TIMEOUT } from './constants';
import styles from './styles.module.scss';

type CalculationShareActionProps = {
  /** Позиции расчёта. */
  cart: CartItem[];
  /** Кнопка недоступна. */
  disabled: boolean;
  /** Клик по кнопке «Поделиться ссылкой». */
  onShareClick(cart: CartItem[]): Promise<void> | void;
};

/** «Поделиться»: после клика на секунду показывает «Ссылка скопирована». */
export function CalculationShareAction({ cart, disabled, onShareClick }: CalculationShareActionProps) {
  const { t } = useCalculatorLocale();
  const [linkCopied, setLinkCopied] = useState(false);
  const timerId = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timerId.current), []);

  const handleClick = async (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();

    await onShareClick(cart);

    setLinkCopied(true);
    clearTimeout(timerId.current);
    timerId.current = setTimeout(() => setLinkCopied(false), LINK_COPIED_TIMEOUT);
  };

  const tip = linkCopied ? (
    <span className={styles.tooltip}>
      <CheckFilledSVG />
      {t('copied')}
    </span>
  ) : (
    t('share')
  );

  return (
    <CalculationActionButton
      tip={tip}
      icon={<LinkSVG />}
      testId='actions-share'
      disabled={disabled}
      tooltipOpen={linkCopied || undefined}
      onClick={handleClick}
    />
  );
}
