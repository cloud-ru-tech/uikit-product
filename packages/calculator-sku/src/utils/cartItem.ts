import { CartItem } from '../types';

/** Название позиции расчёта: без явного title — внутреннее имя сервиса. */
export function getCartItemTitle(item: CartItem): string {
  return item.title ?? item.intName;
}
