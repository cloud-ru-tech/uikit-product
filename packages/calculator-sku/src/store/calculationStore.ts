import { CartItem, Price, SelectedSku } from '../types';
import { configurationKey } from '../utils/configurationKey';
import { getTotalPrice } from '../utils/price';
import { CalculationEntry, CalculationSnapshots } from './types';

/** Снимки конфигураций и цен по id позиций расчёта. */
export type CalculationStore = {
  /** Снимок позиции, если он есть и относится к тому же сервису. */
  read(id: string, intName: string, documentGroupIntName?: string): CalculationEntry | undefined;
  /** Сохраняет конфигурацию позиции, не трогая известную цену. */
  write(
    id: string,
    intName: string,
    state: CalculationEntry['state'],
    selected: SelectedSku[],
    documentGroupIntName?: string,
  ): void;
  /** Запоминает цену позиции. */
  writePrice(id: string, price: Price): void;
  /** Последняя известная цена позиции. */
  readPrice(id: string): Price | undefined;
  /** Все снимки — для отладки и восстановления расчёта целиком. */
  snapshot(): CalculationSnapshots;
  /** Выбрасывает снимки позиций, которых больше нет в расчёте. */
  prune(ids: string[]): void;
};

export function createCalculationStore(initial: CalculationSnapshots = {}): CalculationStore {
  const entries = new Map<string, CalculationEntry>(Object.entries(initial));

  return {
    read(id, intName, documentGroupIntName) {
      const entry = entries.get(id);

      return entry &&
        configurationKey(entry.intName, entry.documentGroupIntName) === configurationKey(intName, documentGroupIntName)
        ? entry
        : undefined;
    },

    write(id, intName, state, selected, documentGroupIntName) {
      const previous = entries.get(id);
      const sameConfiguration =
        previous &&
        configurationKey(previous.intName, previous.documentGroupIntName) ===
          configurationKey(intName, documentGroupIntName);

      entries.set(id, {
        intName,
        documentGroupIntName,
        state,
        selected,
        price: sameConfiguration ? previous.price : undefined,
      });
    },

    writePrice(id, price) {
      const previous = entries.get(id);

      if (previous) entries.set(id, { ...previous, price });
    },

    readPrice(id) {
      return entries.get(id)?.price;
    },

    snapshot() {
      return Object.fromEntries(entries);
    },

    prune(ids) {
      const alive = new Set(ids);

      for (const id of entries.keys()) {
        if (!alive.has(id)) entries.delete(id);
      }
    },
  };
}

/** Цены позиций: присланная хостом приоритетнее снимка. */
export function withStoredPrices(cart: CartItem[], store: CalculationStore): CartItem[] {
  return cart.map(item => (item.price ? item : { ...item, price: store.readPrice(item.id) }));
}

/** Общая стоимость расчёта с учётом цен из снимков. */
export function getStoredTotalPrice(cart: CartItem[], store: CalculationStore): Price {
  return getTotalPrice(withStoredPrices(cart, store));
}
