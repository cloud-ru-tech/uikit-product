import { describe, expect, it } from 'vitest';

import { Characteristic, Resource, Sku } from '../types';
import { getBlockModel } from '../utils/blockModel';
import { getDefaultSelection } from '../utils/selection';

const TIER = 'tier';
const CPU = 'cpu';

function characteristic(id: string, order: number, kind: Characteristic['value_kind']): Characteristic {
  return { id, name: id, description: '', display_order: order, required: true, value_kind: kind, int_name: id };
}

function sku(id: string, tier: string, cpu: string, cpuDescription?: string): Sku {
  return {
    id,
    characteristic_values: [
      { characteristic_id: TIER, value: { kind: 'VALUE_KIND_STRING', string_value: tier }, description: '' },
      {
        characteristic_id: CPU,
        value: { kind: 'VALUE_KIND_STRING', string_value: cpu },
        description: cpuDescription,
      },
    ],
  };
}

const resource: Resource = {
  id: 'pangolin',
  product_id: 'p',
  name: 'Pangolin',
  int_name: 'pangolin',
  display_order: 1,
  required: true,
  instance_count_min: 1,
  quantity_min: 1,
  characteristics: [characteristic(TIER, 1, 'VALUE_KIND_STRING'), characteristic(CPU, 2, 'VALUE_KIND_STRING')],
  sku_list: [
    sku('free-1', 'free_tier', '1_vcpu', '1 vCPU'),
    sku('free-2', 'free_tier', '2_vcpu', '2 vCPU'),
    sku('paid-4', 'paid_tier', '4_vcpu'),
  ],
};

function options(characteristicId: string) {
  const block = getBlockModel(resource, getDefaultSelection(resource));

  return block.characteristics.find(item => item.characteristic.id === characteristicId)?.options ?? [];
}

describe('подписи значений характеристик', () => {
  it('label берётся из description значения, value остаётся техническим', () => {
    expect(options(CPU).map(option => [option.value, option.label])).toEqual([
      ['1_vcpu', '1 vCPU'],
      ['2_vcpu', '2 vCPU'],
      ['4_vcpu', '4_vcpu'],
    ]);
  });

  it('пустой description не подменяет значение', () => {
    expect(options(TIER).map(option => option.label)).toEqual(['free_tier', 'paid_tier']);
  });
});
