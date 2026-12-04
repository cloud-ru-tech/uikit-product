import { JSXElementConstructor } from 'react';

import { ValueOf } from '@snack-uikit/utils';

import type { PRICE_PERIOD } from '../constants';
import { SelectedSku } from './Selection';

export type PricePeriod = ValueOf<typeof PRICE_PERIOD>;

/** Цена с НДС по периодам тарификации. Считает и присылает бэкенд в ответ на `onChange`. */
export type Price = Partial<Record<PricePeriod, number>>;

/** Сервис в меню «Добавить сервис». */
export type ServiceMenuItem = {
  /** Внутреннее имя сервиса, оно же `cpId` его конфигурации. */
  intName: string;
  /** Группа документов каталога внутри продукта. */
  documentGroupIntName?: string;
  /** Название сервиса. */
  title: string;
  /** Имя иконки из `@cloud-ru/uikit-product-icons` — с суффиксом `SVG` или без. */
  icon?: string;
  /** Описание под названием. */
  description?: string;
  /** Бесплатная конфигурация — добавляется в расчёт только один раз. */
  freeTier?: boolean;
};

/** Позиция расчёта — сервис с уже выбранными SKU. */
export type CartItem = {
  /** Идентификатор позиции. Уникален в пределах расчёта. */
  id: string;
  /** Внутреннее имя сервиса, оно же `cpId` его конфигурации. */
  intName: string;
  /** Группа документов каталога внутри продукта. */
  documentGroupIntName?: string;
  /** Название позиции. По умолчанию берётся из меню по `intName`. */
  title?: string;
  /** Имя иконки. По умолчанию берётся из меню по `intName`. */
  icon?: string;
  /** Бесплатная конфигурация. По умолчанию берётся из меню по `intName`. */
  freeTier?: boolean;
  /** Число копий сервиса в расчёте. */
  quantity?: number;
  /** Цена позиции с НДС за все копии (`quantity`). */
  price?: Price;
  /** Выбранные SKU позиции. */
  selected?: SelectedSku[];
};

/** Компонент иконки в том виде, в котором его ждёт `IconPredefined`. */
export type ServiceIconComponent = JSXElementConstructor<{ size?: number; className?: string }>;

/** Карта иконок сервисов: имя из данных → компонент, с суффиксом `SVG` или без. */
export type ServiceIconMap = Record<string, ServiceIconComponent>;

/** Колбеки на действия внутри калькулятора. */
export type CalculatorSkuActions = {
  /** Выбор сервиса в меню «Добавить сервис». */
  onServiceAdd?(service: ServiceMenuItem): void;
  /** Открытие позиции расчёта. */
  onSelect?(id: string): void;
  /** Удаление позиции из расчёта. */
  onDelete?(id: string): void;
  /** Изменение числа копий открытого сервиса. */
  onQuantityChange?(id: string, quantity: number): void;
  /** Смена периода тарификации. */
  onPricePeriodChange?(pricePeriod: PricePeriod): void;
  /** Открытие меню «Добавить сервис». */
  onCatalogOpen?(): void;
  /** Клик по кнопке «Подключить». */
  onConnectClick?(item: CartItem, selected: SelectedSku[]): void;
  /** Клик по кнопке «Поделиться ссылкой». */
  onShareClick?(cart: CartItem[]): Promise<void> | void;
  /** Клик по кнопке «Скачать расчет». */
  onDownloadFileClick?(cart: CartItem[]): Promise<void> | void;
  /** Клик по кнопке «Запросить консультацию». */
  onRequestConsultationClick?(cart: CartItem[]): void;
};
