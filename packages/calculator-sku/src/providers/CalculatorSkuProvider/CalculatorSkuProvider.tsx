import { PropsWithChildren, ReactNode, useEffect, useMemo, useState } from 'react';

import { LAYOUT_TYPE, LayoutType } from '@cloud-ru/uikit-product-utils';

import { CalculatorSkuContext, CalculatorSkuContextType } from '../../context/CalculatorSkuContext';
import { getStoredTotalPrice } from '../../store';
import {
  CalculatorSkuActions,
  CartItem,
  Price,
  PricePeriod,
  SelectedSku,
  ServiceIconMap,
  ServiceMenuItem,
} from '../../types';
import { useCalculationStore, usePricePeriod } from './hooks';
import { isMobileLayout, readStoredPrice, withServiceDefaults } from './utils';

export type CalculatorSkuProviderProps = PropsWithChildren<{
  /** Сервисы для меню «Добавить сервис». */
  services?: ServiceMenuItem[];
  /** Позиции расчёта. */
  cart?: CartItem[];
  /** id открытой позиции расчёта. */
  selectedId?: string | null;
  /** Цена открытой конфигурации. */
  price?: Price;
  /** Общая стоимость расчёта. */
  totalPrice?: Price;
  /** Период тарификации. */
  pricePeriod?: PricePeriod;
  /** Карта иконок сервисов. */
  icons?: ServiceIconMap;
  /** Тип устройства. */
  layoutType?: LayoutType;
  /** Текст сноски под формой. */
  disclaimer?: ReactNode;
  /** Картинка на фоне заглушки пустого расчёта. */
  bgImage?: string;
  /** Node под блоком цены. */
  footerPrice?: ReactNode;
  /** Колбеки на действия внутри калькулятора. */
  actions?: CalculatorSkuActions;
}>;

/** Стабильные дефолты: новые `[]` / `{}` на каждый рендер сбрасывали бы мемоизацию. */
const EMPTY_SERVICES: ServiceMenuItem[] = [];
const EMPTY_CART: CartItem[] = [];
const EMPTY_ACTIONS: CalculatorSkuActions = {};

export function CalculatorSkuProvider({
  children,
  services = EMPTY_SERVICES,
  cart = EMPTY_CART,
  selectedId,
  price,
  totalPrice,
  pricePeriod: pricePeriodProp,
  icons,
  layoutType = LAYOUT_TYPE.Desktop,
  disclaimer,
  bgImage,
  footerPrice,
  actions = EMPTY_ACTIONS,
}: CalculatorSkuProviderProps) {
  const store = useCalculationStore();

  const [catalogOpen, setCatalogOpen] = useState(false);
  const [selected, setSelected] = useState<SelectedSku[]>([]);
  const [pricePeriod, setPricePeriod] = usePricePeriod(pricePeriodProp, actions.onPricePeriodChange);

  useEffect(() => {
    for (const item of cart) {
      if (item.price) store.writePrice(item.id, item.price);
    }

    store.prune(cart.map(({ id }) => id));
  }, [cart, store]);

  const filledCart = useMemo(() => cart.map(item => withServiceDefaults(item, services)), [cart, services]);

  const value = useMemo<CalculatorSkuContextType>(
    () => ({
      services,
      cart: filledCart,
      selectedItem: filledCart.find(({ id }) => id === selectedId) ?? null,
      price: price ?? readStoredPrice(store, selectedId),
      totalPrice: totalPrice ?? getStoredTotalPrice(filledCart, store),
      pricePeriod,
      setPricePeriod,
      catalogOpen,
      setCatalogOpen,
      selected,
      setSelected,
      store,
      icons,
      layoutType,
      isMobile: isMobileLayout(layoutType),
      disclaimer,
      bgImage,
      footerPrice,
      actions,
    }),
    [
      actions,
      bgImage,
      catalogOpen,
      disclaimer,
      filledCart,
      footerPrice,
      icons,
      layoutType,
      price,
      pricePeriod,
      selected,
      selectedId,
      services,
      setPricePeriod,
      store,
      totalPrice,
    ],
  );

  return <CalculatorSkuContext.Provider value={value}>{children}</CalculatorSkuContext.Provider>;
}
