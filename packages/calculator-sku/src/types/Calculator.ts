/** Полный набор kind из proto. Для UI значимы STRING/INT/BOOL. */
export type ValueKind =
  | 'VALUE_KIND_UNSPECIFIED'
  | 'VALUE_KIND_STRING'
  | 'VALUE_KIND_INT'
  | 'VALUE_KIND_BOOL'
  | 'VALUE_KIND_FLOAT'
  | 'VALUE_KIND_TIMESTAMP';

/** any.value.Value — значение характеристики внутри SKU. int64 приходит строкой. */
export type SkuValue =
  | { kind: 'VALUE_KIND_BOOL'; bool_value: boolean }
  | { kind: 'VALUE_KIND_INT'; int_value: string }
  | { kind: 'VALUE_KIND_STRING'; string_value: string }
  | { kind: 'VALUE_KIND_FLOAT'; float_value: number }
  | { kind: 'VALUE_KIND_TIMESTAMP'; timestamp_value: string }
  | { kind: 'VALUE_KIND_UNSPECIFIED' };

/** Характеристика ресурса — внутренний блок отрисовки. */
export type Characteristic = {
  id: string;
  name: string;
  description: string;
  display_order: number;
  required: boolean;
  value_kind: ValueKind;
  int_name: string;
  /** Публичное описание для UI. Может прийти пустым. */
  public_ui_description?: string;
  /**
   * Значения характеристики из правил (conditions и value / enum в actions). Дополняют значения
   * из SKU — общий список отдаёт `getAllValues`. Заполняется в `prepareResources`, с бэка не приходит.
   */
  rule_values?: string[];
};

/** Конкретное значение характеристики в составе SKU. */
export type SkuCharacteristicValue = {
  characteristic_id: string;
  value: SkuValue;
  /**
   * Человекочитаемое название значения — то, что показываем пользователю
   * вместо технического value ('1_vcpu' → '1 vCPU'). Может прийти пустым.
   */
  description?: string;
  /** Публичное описание значения для UI. Может прийти пустым. */
  public_ui_description?: string;
  /** Приоритет характеристики на конкретном SKU (proto: display_order). */
  display_order?: number;
};

/** Один SKU — допустимая комбинация значений характеристик. */
export type Sku = {
  id: string;
  characteristic_values: SkuCharacteristicValue[];
  resource_spec_code?: string;
};

/** Ресурс — внешний блок отрисовки. */
export type Resource = {
  id: string;
  product_id: string;
  name: string;
  int_name: string;
  display_order: number;
  required: boolean;
  instance_count_min: number;
  instance_count_max?: number;
  instance_count_default?: number;
  quantity_min: number;
  quantity_max?: number;
  quantity_default?: number;
  characteristics: Characteristic[];
  sku_list: Sku[];
};

/** ResourceAttribute.AttributeKind */
export type AttributeKind = 'ATTRIBUTE_KIND_UNSPECIFIED' | 'ATTRIBUTE_KIND_CHARACTERISTIC' | 'ATTRIBUTE_KIND_QUANTITY';

/** Ссылка на атрибут ресурса — характеристика или quantity. */
export type ResourceAttribute = {
  resource_int_name: string;
  attribute_kind: AttributeKind;
  /** Только при attribute_kind === ATTRIBUTE_KIND_CHARACTERISTIC. */
  characteristic_int_name?: string;
};

/** ValueSetup.Enum — список допустимых значений атрибута. */
export type ValueSetupEnum = {
  values: SkuValue[];
};

/** ValueSetup.Range */
export type ValueSetupRange = {
  min: number;
  max: number;
};

/** ValueSetup — oneof setup_type: в JSON заполнено одно поле из четырёх. */
export type ValueSetup = {
  value?: SkuValue;
  enum?: ValueSetupEnum;
  range?: ValueSetupRange;
  multiply?: number;
};

export type ValueSetupType = 'value' | 'enum' | 'range' | 'multiply';

/** AttributeConstraintRule.Condition */
export type AttributeConstraintRuleCondition = {
  resource_attribute: ResourceAttribute;
  value: SkuValue;
};

/** AttributeConstraintRule.Action */
export type AttributeConstraintRuleAction = {
  resource_attribute: ResourceAttribute;
  value_setup: ValueSetup;
};

/**
 * Связь между атрибутами ресурсов: если все conditions выполнены (AND) —
 * применяются actions. Пустой conditions — правило безусловное.
 */
export type AttributeConstraintRule = {
  conditions: AttributeConstraintRuleCondition[];
  actions: AttributeConstraintRuleAction[];
};

/**
 * Ограничение, которое сработавшие правила накладывают на атрибут:
 *  - value → `values` из одного элемента, `locked`;
 *  - enum  → `values` из списка;
 *  - range → `range`.
 * Несколько правил на один атрибут пересекаются.
 */
export type RuleConstraint = {
  /** Допустимые значения в порядке из правила. */
  values?: string[];
  /** Допустимый диапазон. */
  range?: ValueSetupRange;
  /** Значение выставлено правилом через value — выбрать другое нельзя. */
  locked: boolean;
};

/** Ограничения по ключу атрибута: `characteristicKey` для характеристики, `quantityKey` для quantity. */
export type RuleConstraintMap = Record<string, RuleConstraint | undefined>;

/** Корень ответа configure API. */
export type CalculatorResponse = {
  resources: Resource[];
  rules: AttributeConstraintRule[];
};

export type Rule = AttributeConstraintRule;
export type RuleCondition = AttributeConstraintRuleCondition;
export type RuleAction = AttributeConstraintRuleAction;
export type RuleResourceAttribute = ResourceAttribute;
export type RuleValueSetup = ValueSetup;
