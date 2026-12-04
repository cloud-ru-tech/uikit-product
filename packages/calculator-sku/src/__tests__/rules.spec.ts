import { describe, expect, it } from 'vitest';

import { AttributeConstraintRule, CalculatorState, Resource } from '../types';
import { quantityKey } from '../utils/attributeKey';
import { getBlockModel } from '../utils/blockModel';
import { getQuantityDomains, getRuleConstraints } from '../utils/rules';
import { getDefaultSelection } from '../utils/selection';
import { applySelection, getInitialState, setResourceActive } from '../utils/state';

describe('правила по характеристикам', () => {
  const resource: Resource = {
    id: 'vm',
    product_id: 'p',
    name: 'vm',
    int_name: 'vm',
    display_order: 0,
    required: true,
    instance_count_min: 1,
    quantity_min: 1,
    characteristics: [
      {
        id: 'cat',
        name: 'cat',
        description: '',
        display_order: 0,
        required: true,
        value_kind: 'VALUE_KIND_STRING',
        int_name: 'cat',
      },
      {
        id: 'cpu',
        name: 'cpu',
        description: '',
        display_order: 1,
        required: true,
        value_kind: 'VALUE_KIND_INT',
        int_name: 'cpu',
      },
    ],
    sku_list: ['shared:2', 'shared:4', 'dedicated:4', 'dedicated:8', 'dedicated:16'].map(id => {
      const [cat, cpu] = id.split(':');
      return {
        id,
        characteristic_values: [
          { characteristic_id: 'cat', value: { kind: 'VALUE_KIND_STRING', string_value: cat } },
          { characteristic_id: 'cpu', value: { kind: 'VALUE_KIND_INT', int_value: cpu } },
        ],
      };
    }),
  };

  const catRules: AttributeConstraintRule[] = [
    {
      conditions: [
        {
          resource_attribute: {
            resource_int_name: 'vm',
            attribute_kind: 'ATTRIBUTE_KIND_CHARACTERISTIC',
            characteristic_int_name: 'cat',
          },
          value: { kind: 'VALUE_KIND_STRING', string_value: 'dedicated' },
        },
      ],
      actions: [
        {
          resource_attribute: {
            resource_int_name: 'vm',
            attribute_kind: 'ATTRIBUTE_KIND_CHARACTERISTIC',
            characteristic_int_name: 'cpu',
          },
          value_setup: {
            enum: {
              values: [
                { kind: 'VALUE_KIND_INT', int_value: '8' },
                { kind: 'VALUE_KIND_INT', int_value: '16' },
              ],
            },
          },
        },
      ],
    },
  ];

  const cpuModel = (state: CalculatorState) =>
    getBlockModel(
      resource,
      state.vm,
      'hierarchical',
      getRuleConstraints([resource], state, catRules),
    ).characteristics.find(item => item.characteristic.id === 'cpu');

  it('enum подбирает SKU с первым значением из списка и выключает остальные', () => {
    const state = getInitialState([resource], catRules);

    expect(getDefaultSelection(resource).selectedSkuId).toBe('dedicated:4');
    expect(state.vm.selectedSkuId).toBe('dedicated:8');
    expect(
      cpuModel(state)
        ?.options.filter(option => option.disabled)
        .map(option => option.value),
    ).toEqual(['2', '4']);
  });

  it('когда условие перестаёт выполняться, ограничение снимается', () => {
    const state = applySelection([resource], getInitialState([resource], catRules), 'vm', 'cat', 'shared', catRules);

    expect(state.vm.values.cat).toBe('shared');
    expect(cpuModel(state)?.options.some(option => option.disabled)).toBe(false);
  });
});

describe('правила по выключенному ресурсу', () => {
  const gpu: Resource = {
    id: 'gpu',
    product_id: 'p',
    name: 'gpu',
    int_name: 'gpu',
    display_order: 0,
    required: false,
    instance_count_min: 1,
    quantity_min: 0,
    characteristics: [
      {
        id: 'type',
        name: 'type',
        description: '',
        display_order: 0,
        required: true,
        value_kind: 'VALUE_KIND_STRING',
        int_name: 'type',
      },
    ],
    sku_list: [
      {
        id: 'v100',
        characteristic_values: [
          { characteristic_id: 'type', value: { kind: 'VALUE_KIND_STRING', string_value: 'v100' } },
        ],
      },
    ],
  };

  const cpu: Resource = {
    id: 'cpu',
    product_id: 'p',
    name: 'cpu',
    int_name: 'cpu',
    display_order: 1,
    required: true,
    instance_count_min: 1,
    quantity_min: 0,
    characteristics: [],
    sku_list: [{ id: 'cpu', characteristic_values: [] }],
  };

  const resources = [gpu, cpu];

  const cpuQuantityRule = (quantity: string): AttributeConstraintRule => ({
    conditions: [
      {
        resource_attribute: { resource_int_name: 'cpu', attribute_kind: 'ATTRIBUTE_KIND_QUANTITY' },
        value: { kind: 'VALUE_KIND_INT', int_value: quantity },
      },
    ],
    actions: [],
  });

  const rules: AttributeConstraintRule[] = [
    {
      conditions: [
        {
          resource_attribute: {
            resource_int_name: 'gpu',
            attribute_kind: 'ATTRIBUTE_KIND_CHARACTERISTIC',
            characteristic_int_name: 'type',
          },
          value: { kind: 'VALUE_KIND_STRING', string_value: 'v100' },
        },
      ],
      actions: [
        {
          resource_attribute: { resource_int_name: 'cpu', attribute_kind: 'ATTRIBUTE_KIND_QUANTITY' },
          value_setup: { value: { kind: 'VALUE_KIND_INT', int_value: '2' } },
        },
      ],
    },
    cpuQuantityRule('1'),
    cpuQuantityRule('4'),
  ];

  it('условие по выключенному ресурсу не срабатывает', () => {
    const state = getInitialState(resources, rules);

    expect(state.gpu.active).toBe(false);
    expect(getRuleConstraints(resources, state, rules)).toEqual({});
  });

  it('после включения ресурса условие срабатывает', () => {
    const state = setResourceActive(resources, getInitialState(resources, rules), 'gpu', true, rules);

    expect(getRuleConstraints(resources, state, rules)[quantityKey('cpu')]?.values).toEqual(['2']);
    expect(state.cpu.quantity).toBe(2);
  });
});

describe('quantity из actions доступен, только пока правило срабатывает (Notebooks)', () => {
  const quantityCondition = (resource: string, value: string) => ({
    resource_attribute: { resource_int_name: resource, attribute_kind: 'ATTRIBUTE_KIND_QUANTITY' as const },
    value: { kind: 'VALUE_KIND_INT' as const, int_value: value },
  });
  const setQuantity = (resource: string, value: string) => ({
    resource_attribute: { resource_int_name: resource, attribute_kind: 'ATTRIBUTE_KIND_QUANTITY' as const },
    value_setup: { value: { kind: 'VALUE_KIND_INT' as const, int_value: value } },
  });
  const plain = (id: string, required: boolean): Resource => ({
    id,
    product_id: 'p',
    name: id,
    int_name: id,
    display_order: 0,
    required,
    instance_count_min: 1,
    quantity_min: 0,
    characteristics: [],
    sku_list: [{ id, characteristic_values: [] }],
  });

  const gpu: Resource = {
    ...plain('gpu', false),
    characteristics: [
      {
        id: 'type',
        name: 'type',
        description: '',
        display_order: 0,
        required: true,
        value_kind: 'VALUE_KIND_STRING',
        int_name: 'type',
      },
    ],
    sku_list: [
      {
        id: 'v100',
        characteristic_values: [
          { characteristic_id: 'type', value: { kind: 'VALUE_KIND_STRING', string_value: 'v100' } },
        ],
      },
    ],
  };
  const resources = [gpu, plain('cpu', true), plain('ram', true)];

  const rules: AttributeConstraintRule[] = [
    {
      conditions: [
        {
          resource_attribute: {
            resource_int_name: 'gpu',
            attribute_kind: 'ATTRIBUTE_KIND_CHARACTERISTIC',
            characteristic_int_name: 'type',
          },
          value: { kind: 'VALUE_KIND_STRING', string_value: 'v100' },
        },
      ],
      actions: [setQuantity('cpu', '3'), setQuantity('ram', '63')],
    },
    { conditions: [quantityCondition('cpu', '1')], actions: [setQuantity('ram', '4')] },
    { conditions: [quantityCondition('cpu', '2')], actions: [setQuantity('ram', '8')] },
  ];

  const options = (state: CalculatorState, id: string) => {
    const resource = resources.find(item => item.id === id) as Resource;
    const constraints = getRuleConstraints(resources, state, rules);
    return getBlockModel(
      resource,
      state[id],
      'hierarchical',
      constraints,
      getQuantityDomains(resources, rules)[id],
    ).quantityOptions?.map(option => (option.selected ? `[${option.value}]` : option.value));
  };

  it('без GPU — значения из conditions, RAM под выбранный vCPU', () => {
    const state = getInitialState(resources, rules);

    expect(options(state, 'cpu')).toEqual(['[1]', '2']);
    expect(options(state, 'ram')).toEqual(['[4]']);
  });

  it('с GPU — значения из правила GPU', () => {
    const state = setResourceActive(resources, getInitialState(resources, rules), 'gpu', true, rules);

    expect(options(state, 'cpu')).toEqual(['[3]']);
    expect(options(state, 'ram')).toEqual(['[63]']);
  });

  it('после выключения GPU его значения пропадают, выбор сбрасывается', () => {
    const withGpu = setResourceActive(resources, getInitialState(resources, rules), 'gpu', true, rules);
    const state = setResourceActive(resources, withGpu, 'gpu', false, rules);

    expect(options(state, 'cpu')).toEqual(['[1]', '2']);
    expect(options(state, 'ram')).toEqual(['[4]']);
  });
});
