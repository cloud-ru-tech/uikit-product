import { LAYOUT_TYPE, LayoutType } from '@cloud-ru/uikit-product-utils';

import { CalculationStore } from '../../store';
import { CartItem, Price, ServiceMenuItem } from '../../types';
import { configurationKey } from '../../utils/configurationKey';

/** Поля позиции, которые можно взять из меню сервисов. */
type ServiceDefaults = Pick<CartItem, 'title' | 'icon' | 'freeTier'>;

/** Объект без полей со значением `undefined` / `null` — чтобы spread не затирал дефолты. */
function omitEmpty<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(Object.entries(value).filter(([, field]) => field != null)) as Partial<T>;
}

function getServiceDefaults(service?: ServiceMenuItem): ServiceDefaults {
  if (!service) return {};
  return omitEmpty({ title: service.title, icon: service.icon, freeTier: service.freeTier });
}

/** Дополняет позицию расчёта названием и иконкой из меню, если они не заданы явно. */
export function withServiceDefaults(item: CartItem, services: ServiceMenuItem[]): CartItem {
  const key = configurationKey(item.intName, item.documentGroupIntName);
  const service = services.find(
    ({ intName, documentGroupIntName }) => configurationKey(intName, documentGroupIntName) === key,
  );

  return { title: item.intName, ...getServiceDefaults(service), ...omitEmpty(item) } as CartItem;
}

export function isMobileLayout(layoutType: LayoutType): boolean {
  return layoutType !== LAYOUT_TYPE.Desktop && layoutType !== LAYOUT_TYPE.DesktopSmall;
}

export function readStoredPrice(store: CalculationStore, id?: string | null): Price | undefined {
  return id ? store.readPrice(id) : undefined;
}
