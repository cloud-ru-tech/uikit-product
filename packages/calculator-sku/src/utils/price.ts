import { PRICE_PERIOD } from '../constants';
import { CartItem, Price, PricePeriod } from '../types';

const PRICE_PERIODS = Object.values(PRICE_PERIOD);

/** Цена за выбранный период. Нет данных — 0. */
export function getPriceByPeriod(price: Price | undefined, pricePeriod: PricePeriod): number {
  return price?.[pricePeriod] ?? 0;
}

/** Сумма двух цен по всем периодам. */
function addPrices(a: Price | undefined, b: Price | undefined): Price {
  return Object.fromEntries(
    PRICE_PERIODS.map(period => [period, getPriceByPeriod(a, period) + getPriceByPeriod(b, period)]),
  );
}

/** Сумма цен позиций расчёта. `cart[].price` уже учитывает количество копий. */
export function getTotalPrice(cart: CartItem[]): Price {
  return cart.reduce<Price>((total, item) => addPrices(total, item.price), { month: 0, day: 0, hour: 0 });
}
