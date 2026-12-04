import { CalculatorResponse } from '../../src/types';

/** Небольшой конфиг Compute для проверки отдельных дисков без запросов к BFF. */
export const computeConfig: CalculatorResponse = {
  resources: [
    {
      id: 'storage',
      product_id: 'compute',
      name: 'Диск',
      int_name: 'storage',
      display_order: 1,
      required: true,
      instance_count_min: 1,
      instance_count_max: 8,
      quantity_min: 10,
      quantity_max: 64000,
      quantity_default: 10,
      characteristics: [
        {
          id: 'storage_type',
          int_name: 'storage_type',
          name: 'Тип',
          description: '',
          display_order: 1,
          required: true,
          value_kind: 'VALUE_KIND_STRING',
        },
      ],
      sku_list: ['hdd', 'ssd'].map(type => ({
        id: `storage-${type}`,
        resource_spec_code: `eiv.storage#${type}`,
        characteristic_values: [
          {
            characteristic_id: 'storage_type',
            value: { kind: 'VALUE_KIND_STRING', string_value: type },
            description: type.toUpperCase(),
          },
        ],
      })),
    },
  ],
  rules: [],
};
