import { CartItem } from '../../../../types';
import { getCartItemTitle } from '../../../../utils';

/** Название с числом копий: `ВМ × 3`. */
export function getCardTitle(item: CartItem): string {
  const title = getCartItemTitle(item);
  const quantity = item.quantity ?? 1;
  return quantity > 1 ? `${title} × ${quantity}` : title;
}
