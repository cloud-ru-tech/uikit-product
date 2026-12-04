import { describe, expect, it } from 'vitest';

import { Characteristic, Resource, Sku, SkuValue } from '../types';
import { getBlockModel } from '../utils/blockModel';
import { getDefaultSelection } from '../utils/selection';

const CAT = 'cat';
const CPU = 'cpu';
const RAM = 'ram';

function characteristic(id: string, order: number, kind: Characteristic['value_kind']): Characteristic {
  return { id, name: id, description: '', display_order: order, required: true, value_kind: kind, int_name: id };
}

function value(kind: Characteristic['value_kind'], raw: string): SkuValue {
  return kind === 'VALUE_KIND_INT'
    ? { kind: 'VALUE_KIND_INT', int_value: raw }
    : { kind: 'VALUE_KIND_STRING', string_value: raw };
}

function sku(id: string, cat: string, cpu: string, ram: string): Sku {
  return {
    id,
    characteristic_values: [
      { characteristic_id: CAT, value: value('VALUE_KIND_STRING', cat) },
      { characteristic_id: CPU, value: value('VALUE_KIND_INT', cpu) },
      { characteristic_id: RAM, value: value('VALUE_KIND_INT', ram) },
    ],
  };
}

/** Категория → vCPU → RAM: связь сверху вниз по display_order. */
const resource: Resource = {
  id: 'vm',
  product_id: 'p',
  name: 'Виртуальная машина',
  int_name: 'vm',
  display_order: 1,
  required: true,
  instance_count_min: 1,
  quantity_min: 1,
  characteristics: [
    characteristic(CAT, 1, 'VALUE_KIND_STRING'),
    characteristic(CPU, 2, 'VALUE_KIND_INT'),
    characteristic(RAM, 3, 'VALUE_KIND_INT'),
  ],
  sku_list: [
    sku('shared-2-4', 'shared', '2', '4'),
    sku('shared-4-8', 'shared', '4', '8'),
    sku('dedicated-8-32', 'dedicated', '8', '32'),
    sku('dedicated-40-320', 'dedicated', '40', '320'),
  ],
};

function availableValues(values: Record<string, string>, characteristicId: string): string[] {
  const block = getBlockModel(resource, { ...getDefaultSelection(resource), values });

  return (
    block.characteristics
      .find(item => item.characteristic.id === characteristicId)
      ?.options.filter(option => option.available)
      .map(option => option.value) ?? []
  );
}

describe('доступность значений сверху вниз', () => {
  it('верхняя характеристика показывает все свои значения', () => {
    expect(availableValues({ [CAT]: 'dedicated', [CPU]: '8', [RAM]: '32' }, CAT)).toEqual(['dedicated', 'shared']);
  });

  it('средняя сужается под выбранную категорию', () => {
    expect(availableValues({ [CAT]: 'dedicated', [CPU]: '8', [RAM]: '32' }, CPU)).toEqual(['8', '40']);
    expect(availableValues({ [CAT]: 'shared', [CPU]: '2', [RAM]: '4' }, CPU)).toEqual(['2', '4']);
  });

  it('нижняя сужается под категорию и vCPU', () => {
    expect(availableValues({ [CAT]: 'dedicated', [CPU]: '8', [RAM]: '32' }, RAM)).toEqual(['32']);
    expect(availableValues({ [CAT]: 'dedicated', [CPU]: '40', [RAM]: '320' }, RAM)).toEqual(['320']);
  });

  it('в модель попадают все значения, недоступные помечены флагом', () => {
    const block = getBlockModel(resource, {
      ...getDefaultSelection(resource),
      values: { [CAT]: 'dedicated', [CPU]: '8', [RAM]: '32' },
    });
    const ram = block.characteristics.find(item => item.characteristic.id === RAM);

    expect(ram?.options.map(option => option.value)).toEqual(['4', '8', '32', '320']);
    expect(ram?.options.filter(option => !option.available).map(option => option.value)).toEqual(['4', '8', '320']);
  });
});
