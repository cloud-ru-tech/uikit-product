import { Price, PriceFn, SelectedSku } from '../types';
import { DEFAULT_BACKEND_HOST, DEFAULT_HEADERS, PRICE_CALCULATOR_SKU_LIST_PATH } from './constants';
import { requestJson, unwrapEnvelope } from './request';

/**
 * Элемент `sku_list` запроса. SKU идентифицируется одним полем: в proto
 * `resource_spec_code` и `sku_code` лежат в одном oneof `sku_identifier`,
 * поэтому передаём только `resource_spec_code`.
 */
type SkuListItem = {
  resource_spec_code: string;
  quantity: number;
};

type PriceRequest = {
  product_instance_id: string;
  sku_list: SkuListItem[];
};

/** Цены по периодам в ответе price API. */
type PricePayload = {
  hour_price?: number;
  day_price?: number;
  month_price?: number;
  one_time_price?: number;
};

/** Нулевая цена — отдаём, когда считать нечего, вместо запроса с пустым `sku_list`. */
const EMPTY_PRICE: Price = { month: 0, day: 0, hour: 0 };

/** Минимальное количество в запросе: пропущенное поле или `0` бэк считает нулевой ценой. */
const MIN_QUANTITY = 1;

type GetPriceFnParams = {
  /** Базовый адрес BFF (без хвостового слэша). Пустая строка — запрос на текущий origin. */
  backendHost?: string;
  /** Дополнительные/переопределяющие заголовки запроса. */
  headers?: HeadersInit;
};

/** Активные SKU с известным `resource_spec_code`. Остальные бэкенду нечем посчитать. */
function getPayableSkus(selected: SelectedSku[]) {
  return selected.filter(item => item.active && Boolean(item.resourceSpecCode));
}

/** Множитель количества: не меньше `1`. */
function atLeastOne(value: number | undefined) {
  return Math.max(value ?? MIN_QUANTITY, MIN_QUANTITY);
}

/**
 * Элемент `sku_list`: количество на инстанс умножаем на множитель из правил (`multiply`),
 * на число инстансов и на число копий сервиса. `quantity` передаём всегда, не меньше `1`. Ноль приходит
 * от ресурса без диапазона количества: контрола в форме у него нет, и
 * `quantity` остаётся равным `quantity_min`.
 */
function getSkuListItem(item: SelectedSku, copies: number): SkuListItem {
  const quantity =
    atLeastOne(item.quantity) * (item.quantityMultiplier ?? 1) * atLeastOne(item.instanceCount) * atLeastOne(copies);

  return { resource_spec_code: item.resourceSpecCode as string, quantity };
}

/** Тело запроса цены. */
function getRequestBody(selected: SelectedSku[], copies: number): PriceRequest | undefined {
  const payable = getPayableSkus(selected);

  if (payable.length === 0) return undefined;

  const quantities = new Map<string, number>();
  for (const item of payable) {
    const sku = getSkuListItem(item, copies);
    quantities.set(sku.resource_spec_code, (quantities.get(sku.resource_spec_code) ?? 0) + sku.quantity);
  }

  return {
    product_instance_id: payable[0].productId,
    sku_list: [...quantities].map(([resource_spec_code, quantity]) => ({ resource_spec_code, quantity })),
  };
}

/** Цена из ответа — в конверте или без него. */
function normalizeResponse(raw: unknown): Price | undefined {
  const payload = unwrapEnvelope<PricePayload>(raw);

  if (!payload) return undefined;

  return {
    month: payload.month_price,
    day: payload.day_price,
    hour: payload.hour_price,
  };
}

/**
 * Реализация `PriceFn` поверх BFF calculator-gateway. Запрос без авторизации:
 * токен для product-gateway подставляет BFF. Цена приходит сразу за все копии.
 *
 *   const priceFn = getPriceFn();
 *   const price = await priceFn({ selected, quantity: cartItem.quantity });
 *
 * @function helper
 */
export function getPriceFn(params: GetPriceFnParams = {}): PriceFn {
  const { backendHost = DEFAULT_BACKEND_HOST, headers } = params;

  return async function priceFn({ selected, quantity = 1 }) {
    const body = getRequestBody(selected, quantity);

    if (!body) return EMPTY_PRICE;

    const raw = await requestJson<PricePayload>(
      `${backendHost}${PRICE_CALCULATOR_SKU_LIST_PATH}`,
      {
        method: 'POST',
        headers: { ...DEFAULT_HEADERS, 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(body),
      },
      'getPriceFn',
    );

    return normalizeResponse(raw);
  };
}
