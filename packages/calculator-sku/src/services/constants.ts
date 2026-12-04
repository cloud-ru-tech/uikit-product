/** Базовый адрес BFF (без хвостового слэша). Пустая строка — запрос на текущий origin. */
export const DEFAULT_BACKEND_HOST = 'https://api.dev.site.sbercloud.dev';

/** Путь до ручки конфигуратора. `cpId` идёт path-параметром. */
export const PRODUCT_CONFIGURATIONS_PATH = '/calculatorgateway/v1/product-configurations';

/** Путь до ручки расчёта цены. */
export const PRICE_CALCULATOR_SKU_LIST_PATH = '/calculatorgateway/v1/price-calculator/sku-list';

/** Идентификатор калькулятора по умолчанию. */
export const DEFAULT_CP_ID = 'eiv';

export const DEFAULT_HEADERS = {
  Accept: 'application/json',
};
