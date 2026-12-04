import { Characteristic, Resource, ValueSetupRange } from './Calculator';

/** Одно значение характеристики в модели отрисовки. */
export type OptionModel = {
  value: string;
  label: string;
  /** Подзаголовок опции (для Carousel / FieldSelect с карточками). */
  description?: string;
  /** Выбрано сейчас. */
  selected: boolean;
  /**
   * Доступно без изменения остальных характеристик. false не запрещает выбор:
   * клик отработает через selectValue, остальные значения подстроятся.
   */
  available: boolean;
  /** Значение запрещено правилом (value / enum / range) — выбрать нельзя. */
  disabled: boolean;
};

/** Характеристика со всеми её значениями для отрисовки. */
export type CharacteristicBlockModel = {
  characteristic: Characteristic;
  options: OptionModel[];
};

/** Модель одного блока-ресурса для отрисовки. */
export type ResourceBlockModel = {
  resource: Resource;
  selectedSkuId: string | null;
  /** Активен ли ресурс. */
  active: boolean;
  /** Обязательный ли ресурс. */
  required: boolean;
  /** Текущее количество. */
  quantity: number;
  /**
   * Значения количества из правил — для ресурсов без диапазона quantity_min..quantity_max.
   * undefined — количество выбирается степпером по диапазону.
   */
  quantityOptions?: OptionModel[];
  /**
   * Диапазон степпера количества: quantity_min..quantity_max, суженный range из правил.
   * undefined — у ресурса нет диапазона.
   */
  quantityRange?: ValueSetupRange;
  /** Текущее число инстансов. */
  instanceCount: number;
  /** Характеристики в порядке display_order. */
  characteristics: CharacteristicBlockModel[];
  /** Модели независимых инстансов. Вложенные блоки не содержат instances. */
  instances?: { id: string; block: ResourceBlockModel }[];
};
