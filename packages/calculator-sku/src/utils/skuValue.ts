import { SkuValue, ValueSetup, ValueSetupType } from '../types';

type SkuValueKind = SkuValue['kind'];

/** Чтение сырого значения для каждого kind. */
const SKU_VALUE_READERS: { [K in SkuValueKind]: (value: Extract<SkuValue, { kind: K }>) => string } = {
  VALUE_KIND_INT: value => value.int_value,
  VALUE_KIND_BOOL: value => String(value.bool_value),
  VALUE_KIND_FLOAT: value => String(value.float_value),
  VALUE_KIND_TIMESTAMP: value => value.timestamp_value,
  VALUE_KIND_STRING: value => value.string_value,
  VALUE_KIND_UNSPECIFIED: () => '',
};

/** Какой вариант oneof setup_type задан в ValueSetup. */
export function getValueSetupType(setup: ValueSetup): ValueSetupType | undefined {
  if (setup.value !== undefined) return 'value';
  if (setup.enum !== undefined) return 'enum';
  if (setup.range !== undefined) return 'range';
  if (setup.multiply !== undefined) return 'multiply';
  return undefined;
}

/** Сырое значение SkuValue строкой — ключ для сравнения. */
export function readSkuValue(value: SkuValue): string {
  const read = SKU_VALUE_READERS[value.kind] as ((value: SkuValue) => string) | undefined;
  return read ? read(value) : '';
}
