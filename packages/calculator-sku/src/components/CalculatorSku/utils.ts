import { CartItem } from '../../types';

/** Позиции расчёта: без `cart` — одна позиция по `cpId`. */
export function resolveCart(
  cart: CartItem[] | undefined,
  cpId: string | undefined,
  documentGroupIntName?: string,
): CartItem[] {
  if (cart) return cart;
  return cpId ? [{ id: cpId, intName: cpId, documentGroupIntName }] : [];
}

/** id открытой позиции (по умолчанию первая) и `intName` её сервиса. */
export function resolveSelected(cart: CartItem[], selectedId: string | null | undefined) {
  const id = selectedId ?? cart[0]?.id ?? null;
  const item = cart.find(item => item.id === id);

  return { id, intName: item?.intName, documentGroupIntName: item?.documentGroupIntName };
}
