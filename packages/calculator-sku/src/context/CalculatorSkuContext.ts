import { createContext, ReactNode, useContext } from 'react';

import { LAYOUT_TYPE, LayoutType } from '@cloud-ru/uikit-product-utils';

import { CalculationStore } from '../store';
import {
  CalculatorSkuActions,
  CartItem,
  Price,
  PricePeriod,
  SelectedSku,
  ServiceIconMap,
  ServiceMenuItem,
} from '../types';

export type CalculatorSkuContextType = {
  /** Сервисы для меню «Добавить сервис». */
  services: ServiceMenuItem[];
  /** Позиции расчёта. */
  cart: CartItem[];
  /** Открытая позиция расчёта. */
  selectedItem: CartItem | null;
  /** Цена открытой конфигурации. */
  price?: Price;
  /** Общая стоимость расчёта. */
  totalPrice: Price;
  /** Период тарификации. */
  pricePeriod: PricePeriod;
  setPricePeriod(pricePeriod: PricePeriod): void;
  /** Открыто ли меню «Добавить сервис». */
  catalogOpen: boolean;
  setCatalogOpen(open: boolean): void;
  /** Выбранные SKU открытой конфигурации. */
  selected: SelectedSku[];
  setSelected(selected: SelectedSku[]): void;
  /** Снимки конфигураций позиций расчёта. */
  store: CalculationStore;
  /** Карта иконок сервисов. */
  icons?: ServiceIconMap;
  layoutType: LayoutType;
  isMobile: boolean;
  /** Текст под формой. */
  disclaimer?: ReactNode;
  /** Картинка на фоне заглушки пустого расчёта. */
  bgImage?: string;
  /** Node под блоком цены. */
  footerPrice?: ReactNode;
  actions: CalculatorSkuActions;
};

export const CalculatorSkuContext = createContext<CalculatorSkuContextType | null>(null);

export function useCalculatorSkuContext() {
  const context = useContext(CalculatorSkuContext);
  if (!context) throw new Error('CalculatorSkuProvider is required');
  return context;
}

/** Отдельный CalculatorBlockListGenerator по умолчанию использует десктопную раскладку. */
export function useCalculatorLayoutType() {
  return useContext(CalculatorSkuContext)?.layoutType ?? LAYOUT_TYPE.Desktop;
}
