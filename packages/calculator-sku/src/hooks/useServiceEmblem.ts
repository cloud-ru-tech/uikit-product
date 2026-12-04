import { Card } from '@snack-uikit/card';

import { useCalculatorSkuContext } from '../context';
import { getServiceIcon, isIconUrl } from '../utils';

type Emblem = NonNullable<Card.HeaderProps['emblem']>;

/** Эмблема сервиса для `Card.Header`: ссылка — картинкой, имя — компонентом иконки. */
export function useServiceEmblem(icon?: string): Emblem {
  const { icons } = useCalculatorSkuContext();

  if (isIconUrl(icon)) {
    return { src: icon, alt: '' };
  }

  return { icon: getServiceIcon(icon, icons), decor: false, appearance: 'neutral', shape: 'square' };
}
