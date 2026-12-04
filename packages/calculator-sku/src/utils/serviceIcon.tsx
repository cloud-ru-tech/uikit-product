import { CloudSVG } from '@cloud-ru/uikit-product-icons';

import { ServiceIconComponent, ServiceIconMap } from '../types';
import { isImageUrl } from './imageUrl';

/** Иконка задана ссылкой, а не именем компонента. */
export function isIconUrl(icon?: string): icon is string {
  return Boolean(icon && /^(?:https:|data:|\/|\.{1,2}\/)/i.test(icon) && isImageUrl(icon));
}

/** Иконка из карты по имени — с суффиксом `SVG` или без. */
function findIcon(icon: string, icons?: ServiceIconMap): ServiceIconComponent | undefined {
  if (!icons) return undefined;
  return icons[icon] ?? icons[`${icon}SVG`];
}

/** Компонент иконки сервиса по имени из данных. */
export function getServiceIcon(icon?: string, icons?: ServiceIconMap): ServiceIconComponent {
  if (!icon || isIconUrl(icon)) {
    return CloudSVG;
  }

  return findIcon(icon, icons) ?? CloudSVG;
}
