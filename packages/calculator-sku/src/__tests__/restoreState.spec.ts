import { describe, expect, it } from 'vitest';

import { CalculatorState, Characteristic, Resource, Sku } from '../types';
import { addResourceInstance, getInitialState, removeResourceInstance, restoreState } from '../utils/state';

function characteristic(id: string, order: number): Characteristic {
  return {
    id,
    name: id,
    description: '',
    display_order: order,
    required: true,
    value_kind: 'VALUE_KIND_INT',
    int_name: id,
  };
}

function sku(id: string, values: Record<string, string>): Sku {
  return {
    id,
    characteristic_values: Object.entries(values).map(([characteristic_id, value]) => ({
      characteristic_id,
      value: { kind: 'VALUE_KIND_INT', int_value: value },
    })),
  };
}

function resource(overrides: Partial<Resource> = {}): Resource {
  return {
    id: 'vm',
    product_id: 'p',
    name: 'Виртуальная машина',
    int_name: 'vm',
    display_order: 1,
    required: true,
    instance_count_min: 1,
    instance_count_max: 10,
    quantity_min: 1,
    quantity_max: 8,
    characteristics: [characteristic('cpu', 1)],
    sku_list: [sku('sku-2', { cpu: '2' }), sku('sku-4', { cpu: '4' })],
    ...overrides,
  };
}

describe('restoreState', () => {
  it('возвращает сохранённый выбор вместо дефолтного', () => {
    const resources = [resource()];
    const saved: CalculatorState = {
      vm: {
        resourceId: 'vm',
        selectedSkuId: 'sku-4',
        values: { cpu: '4' },
        active: true,
        quantity: 3,
        instanceCount: 2,
      },
    };

    expect(getInitialState(resources).vm.selectedSkuId).toBe('sku-2');

    const restored = restoreState(resources, saved);

    expect(restored.vm.selectedSkuId).toBe('sku-4');
    expect(restored.vm.values).toEqual({ cpu: '4' });
    expect(restored.vm.quantity).toBe(3);
    expect(restored.vm.instanceCount).toBe(2);
  });

  it.each([undefined, 7])('восстанавливает старый счётчик %s и не переиспользует удалённый ID', nextInstanceId => {
    const resources = [resource()];
    const saved = {
      vm: { ...getInitialState(resources).vm, instances: undefined, instanceCount: 2, nextInstanceId },
    };
    const start = nextInstanceId ?? 0;
    const restored = restoreState(resources, saved);
    const ids = (state: CalculatorState) => state.vm.instances?.map(instance => instance.id);

    expect(ids(restored)).toEqual([`vm:${start}`, `vm:${start + 1}`]);
    expect(restored.vm.nextInstanceId).toBe(start + 2);
    expect(restoreState(resources, restored)).toEqual(restored);

    const remaining = removeResourceInstance(resources, restored, 'vm', `vm:${start + 1}`);
    expect(ids(addResourceInstance(resources, remaining, 'vm'))).toEqual([`vm:${start}`, `vm:${start + 2}`]);
  });

  it.each([
    { savedCount: 4, min: 1, max: 2, ids: ['vm:7', 'vm:8'], next: 11 },
    { savedCount: 1, min: 2, max: 4, ids: ['vm:7', 'vm:8'], next: 9 },
  ])('учитывает смену лимитов для старого снимка ($savedCount → $min..$max)', ({ savedCount, min, max, ids, next }) => {
    const resources = [resource({ instance_count_min: min, instance_count_max: max })];
    const saved = {
      ...getInitialState(resources).vm,
      instances: undefined,
      instanceCount: savedCount,
      nextInstanceId: 7,
    };
    const { vm } = restoreState(resources, { vm: saved });
    expect(vm.instances?.map(instance => instance.id)).toEqual(ids);
    expect(vm.nextInstanceId).toBe(next);
  });

  it('сохраняет разреженные ID из снимка без счётчика', () => {
    const resources = [resource()];
    const initial = getInitialState(resources).vm;
    const instances = ['vm:3', 'vm:9'].map(id => ({ ...initial, id }));
    const restored = restoreState(resources, {
      vm: { ...initial, instanceCount: 2, instances, nextInstanceId: undefined },
    });
    const remaining = removeResourceInstance(resources, restored, 'vm', 'vm:9');

    expect(addResourceInstance(resources, remaining, 'vm').vm.instances?.map(item => item.id)).toEqual([
      'vm:3',
      'vm:10',
    ]);
  });

  it('ресурсу без снимка отдаёт дефолт', () => {
    const disk = resource({ id: 'disk', int_name: 'disk', sku_list: [sku('disk-10', { cpu: '10' })] });
    const saved: CalculatorState = {
      vm: {
        resourceId: 'vm',
        selectedSkuId: 'sku-4',
        values: { cpu: '4' },
        active: true,
        quantity: 1,
        instanceCount: 1,
      },
    };

    const restored = restoreState([resource(), disk], saved);

    expect(restored.vm.selectedSkuId).toBe('sku-4');
    expect(restored.disk.selectedSkuId).toBe('disk-10');
  });

  it('снимки исчезнувших ресурсов отбрасывает', () => {
    const saved: CalculatorState = {
      vm: {
        resourceId: 'vm',
        selectedSkuId: 'sku-4',
        values: { cpu: '4' },
        active: true,
        quantity: 1,
        instanceCount: 1,
      },
      gone: { resourceId: 'gone', selectedSkuId: 'x', values: {}, active: true, quantity: 1, instanceCount: 1 },
    };

    expect(Object.keys(restoreState([resource()], saved))).toEqual(['vm']);
  });

  it('падает в дефолт, если сохранённое значение больше не собирается в SKU', () => {
    const saved: CalculatorState = {
      vm: {
        resourceId: 'vm',
        selectedSkuId: 'sku-8',
        values: { cpu: '8' },
        active: true,
        quantity: 1,
        instanceCount: 1,
      },
    };

    const restored = restoreState([resource()], saved);

    expect(restored.vm.selectedSkuId).toBe('sku-2');
  });

  it('зажимает количества в текущие границы', () => {
    const saved: CalculatorState = {
      vm: {
        resourceId: 'vm',
        selectedSkuId: 'sku-2',
        values: { cpu: '2' },
        active: true,
        quantity: 999,
        instanceCount: 0,
      },
    };

    const restored = restoreState([resource()], saved);

    expect(restored.vm.quantity).toBe(8);
    expect(restored.vm.instanceCount).toBe(1);
  });
});
