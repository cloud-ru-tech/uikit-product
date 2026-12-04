import { SelectedSku } from './Selection';
import { Price } from './Service';

export type PriceFnProps = {
  /** Выбранные SKU открытой позиции — то, что приходит в `onChange`. */
  selected: SelectedSku[];
  /** Число копий сервиса — степпер в шапке формы (`cart[].quantity`). @default 1 */
  quantity?: number;
};

/** Ответ price API. `undefined` — цену посчитать не из чего. */
export type PriceFnResponse = Price | undefined;

/**
 * Функция расчёта цены по выбранным SKU.
 * Готовая реализация поверх BFF — `getPriceFn`.
 */
export type PriceFn = (props: PriceFnProps) => Promise<PriceFnResponse>;
