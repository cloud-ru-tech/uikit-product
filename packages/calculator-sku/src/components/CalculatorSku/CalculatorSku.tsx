import { ReactNode, useMemo } from 'react';

import { LayoutType } from '@cloud-ru/uikit-product-utils';

import { CalculatorSkuProvider, ContentProvider } from '../../providers';
import {
  CalculatorSkuActions,
  CartItem,
  ConfigFn,
  Price,
  PricePeriod,
  SelectedSku,
  ServiceIconMap,
  ServiceMenuItem,
} from '../../types';
import { CalculatorSkuLayout } from './components/CalculatorSkuLayout';
import { resolveCart, resolveSelected } from './utils';

export type CalculatorSkuProps = {
  /**
   * Идентификатор конфигурации по умолчанию (`cpId`).
   * Используется, когда `cart` не передан.
   */
  cpId?: string;
  /** Группа документов каталога для `cpId`. Используется, когда `cart` не передан. */
  documentGroupIntName?: string;
  /** Функция получения данных sku. */
  configFn: ConfigFn;
  /** Сервисы для меню «Добавить сервис». */
  services?: ServiceMenuItem[];
  /** Позиции расчёта — сервисы с уже выбранными SKU. */
  cart?: CartItem[];
  /** id открытой позиции расчёта. По умолчанию — первая позиция. */
  selectedId?: string | null;
  /** Цена открытой конфигурации. Приходит от бэкенда в ответ на `onChange`. */
  price?: Price;
  /** Общая стоимость расчёта. По умолчанию — сумма цен позиций. */
  totalPrice?: Price;
  /** Период тарификации. Без пропа переключается компонентом. */
  pricePeriod?: PricePeriod;
  /** Карта иконок сервисов: имя из данных → компонент. */
  icons?: ServiceIconMap;
  /** Тип устройства. @default 'desktop' */
  layoutType?: LayoutType;
  /** Текст сноски под формой. */
  disclaimer?: ReactNode;
  /** Картинка на фоне заглушки пустого расчёта. */
  bgImage?: string;
  /** Node под блоком общей стоимости. */
  footerPrice?: ReactNode;
  /** Колбеки на действия внутри калькулятора. */
  actions?: CalculatorSkuActions;
  /** Вызывается при изменении выбора и на старте со списком выбранных SKU. */
  onChange?(selected: SelectedSku[]): void;
};

export function CalculatorSku({
  cpId,
  documentGroupIntName,
  configFn,
  services,
  cart,
  selectedId,
  price,
  totalPrice,
  pricePeriod,
  icons,
  layoutType,
  disclaimer,
  bgImage,
  footerPrice,
  actions,
  onChange,
}: CalculatorSkuProps) {
  const resolvedCart = useMemo(() => resolveCart(cart, cpId, documentGroupIntName), [cart, cpId, documentGroupIntName]);
  const {
    id: resolvedSelectedId,
    intName: selectedIntName,
    documentGroupIntName: selectedDocumentGroupIntName,
  } = resolveSelected(resolvedCart, selectedId);

  const content = <CalculatorSkuLayout onChange={onChange} />;

  return (
    <CalculatorSkuProvider
      services={services}
      cart={resolvedCart}
      selectedId={resolvedSelectedId}
      price={price}
      totalPrice={totalPrice}
      pricePeriod={pricePeriod}
      icons={icons}
      layoutType={layoutType}
      disclaimer={disclaimer}
      bgImage={bgImage}
      footerPrice={footerPrice}
      actions={actions}
    >
      {selectedIntName ? (
        <ContentProvider configFn={configFn} cpId={selectedIntName} documentGroupIntName={selectedDocumentGroupIntName}>
          {content}
        </ContentProvider>
      ) : (
        content
      )}
    </CalculatorSkuProvider>
  );
}
