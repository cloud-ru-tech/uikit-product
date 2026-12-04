/** Значения характеристик SKU по characteristic_id. */
export type SkuValueMap = Record<string, string | undefined>;

/** Подписи значений: characteristic_id -> значение -> description. */
export type SkuValueLabelMap = Record<string, Record<string, string> | undefined>;

/**
 * Режим вычисления доступности значений. Влияет только на флаг `available`
 * в модели отрисовки:
 *  - 'hierarchical' — фильтр по характеристикам выше по приоритету: первая
 *    показывает все свои значения, остальные сужаются под выбор;
 *  - 'strict' — значение доступно, только если есть SKU со всеми текущими
 *    значениями остальных характеристик. Для связанных осей схлопывает выбор.
 */
export type AvailabilityMode = 'strict' | 'hierarchical';

/** Независимая конфигурация одного инстанса ресурса. */
export type ResourceInstanceSelection = {
  /** Стабильный ключ инстанса внутри ресурса. */
  id: string;
  selectedSkuId: string | null;
  values: SkuValueMap;
  quantity: number;
};

/** Выбор пользователя в рамках одного ресурса. */
export type ResourceSelection = {
  resourceId: string;
  /** id SKU из sku_list. */
  selectedSkuId: string | null;
  /** Выбранные значения по characteristic_id. */
  values: SkuValueMap;
  /** Активен ли ресурс. Если false — характеристики не показываем. */
  active: boolean;
  /** Количество ресурса на 1 инстанс, в пределах quantity_min..quantity_max. */
  quantity: number;
  /** Число отдельных инстансов, в пределах instance_count_min..instance_count_max. */
  instanceCount: number;
  /** Конфигурации инстансов. Поля выбора выше отражают первый инстанс. Нет списка — старый снимок. */
  instances?: ResourceInstanceSelection[];
  /** Следующий номер для стабильного ключа: удалённые ключи не используются повторно. */
  nextInstanceId?: number;
};

/** Состояние всего калькулятора: выбор по каждому ресурсу. */
export type CalculatorState = Record<string, ResourceSelection>;

/** Выбранный SKU одного ресурса. */
export type SelectedSku = {
  resourceId: string;
  /** Инстанс ресурса, которому принадлежит выбранный SKU. */
  instanceId?: string;
  resourceIntName: string;
  /** product_id ресурса — он же `product_instance_id` в запросе цены. */
  productId: string;
  /** Активен ли ресурс. */
  active: boolean;
  /** id SKU из sku_list. */
  skuId: string | null;
  /** resource_spec_code выбранного SKU. Нет выбранного SKU — undefined. */
  resourceSpecCode?: string;
  /** Выбранные значения по characteristic_id. */
  values: SkuValueMap;
  /** Количество ресурса на 1 инстанс. */
  quantity: number;
  /** Множитель количества от правил с `multiply`. Нет правил — 1. */
  quantityMultiplier?: number;
  /** Для отдельного инстанса всегда 1. Значения > 1 поддерживаются для старых интеграций. */
  instanceCount: number;
};
