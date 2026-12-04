import cn from 'classnames';

import { IconPredefined } from '@snack-uikit/icon-predefined';

import { useCalculatorSkuContext } from '../../../../context';
import { getServiceIcon, isIconUrl } from '../../../../utils';
import styles from './styles.module.scss';

type ServiceIconProps = {
  /** Имя иконки из данных или ссылка на изображение. */
  icon?: string;
  /** Размер иконки. */
  size?: 's' | 'm' | 'l';
  className?: string;
};

/** Иконка сервиса: ссылка рисуется картинкой, имя — компонентом из карты `icons`. */
export function ServiceIcon({ icon, size = 'm', className }: ServiceIconProps) {
  const { icons } = useCalculatorSkuContext();

  if (isIconUrl(icon)) {
    return <img className={cn(styles.image, className)} data-size={size} src={icon} alt='' />;
  }

  return (
    <IconPredefined
      className={className}
      icon={getServiceIcon(icon, icons)}
      size={size}
      decor={false}
      appearance='primary'
    />
  );
}
