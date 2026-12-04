import { describe, expect, it } from 'vitest';

import { createCalculationStore, getStoredTotalPrice } from '../store/calculationStore';
import { CalculatorState, CartItem, SelectedSku } from '../types';

const state = (skuId: string): CalculatorState => ({
  vm: { resourceId: 'vm', selectedSkuId: skuId, values: { cpu: '4' }, active: true, quantity: 1, instanceCount: 2 },
});

const selected: SelectedSku[] = [
  {
    resourceId: 'vm',
    resourceIntName: 'vm',
    productId: 'product-1',
    active: true,
    skuId: 'sku-4',
    values: { cpu: '4' },
    quantity: 1,
    instanceCount: 2,
  },
];

const cartItem = (id: string, intName: string, price?: CartItem['price']): CartItem => ({ id, intName, price });

describe('calculationStore', () => {
  it('держит конфигурации позиций раздельно', () => {
    const store = createCalculationStore();

    store.write('a', 'eiv', state('sku-4'), selected);
    store.write('b', 'eiv', state('sku-2'), selected);

    expect(store.read('a', 'eiv')?.state.vm.selectedSkuId).toBe('sku-4');
    expect(store.read('b', 'eiv')?.state.vm.selectedSkuId).toBe('sku-2');
  });

  it('не отдаёт снимок, если позиция сменила сервис', () => {
    const store = createCalculationStore();

    store.write('a', 'eiv', state('sku-4'), selected);

    expect(store.read('a', 'nlb')).toBeUndefined();
  });

  it('не переносит снимок и цену между группами одного продукта', () => {
    const store = createCalculationStore();

    store.write('a', 'advanced', state('sku-4'), selected, 'elastic_cloud_server');
    store.writePrice('a', { month: 3500 });

    expect(store.read('a', 'advanced', 'elastic_cloud_server')?.price).toEqual({ month: 3500 });
    expect(store.read('a', 'advanced', 'ims')).toBeUndefined();
    expect(store.read('a', 'advanced')).toBeUndefined();

    store.write('a', 'advanced', state('sku-2'), selected, 'ims');

    expect(store.read('a', 'advanced', 'ims')?.state.vm.selectedSkuId).toBe('sku-2');
    expect(store.readPrice('a')).toBeUndefined();
  });

  it('переписывает конфигурацию, сохраняя известную цену', () => {
    const store = createCalculationStore();

    store.write('a', 'eiv', state('sku-4'), selected);
    store.writePrice('a', { month: 3500 });
    store.write('a', 'eiv', state('sku-2'), selected);

    expect(store.readPrice('a')).toEqual({ month: 3500 });
  });

  it('забывает цену, если позиция сменила сервис', () => {
    const store = createCalculationStore();

    store.write('a', 'eiv', state('sku-4'), selected);
    store.writePrice('a', { month: 3500 });
    store.write('a', 'nlb', state('sku-4'), selected);

    expect(store.readPrice('a')).toBeUndefined();
  });

  it('выбрасывает снимки позиций, которых больше нет в расчёте', () => {
    const store = createCalculationStore();

    store.write('a', 'eiv', state('sku-4'), selected);
    store.write('b', 'nlb', state('sku-2'), selected);
    store.prune(['a']);

    expect(store.read('a', 'eiv')).toBeDefined();
    expect(store.read('b', 'nlb')).toBeUndefined();
  });

  it('в общей стоимости подставляет цену из снимка, пока хост не пересчитал', () => {
    const store = createCalculationStore();

    store.write('a', 'eiv', state('sku-4'), selected);
    store.writePrice('a', { month: 3500 });

    const cart = [cartItem('a', 'eiv'), cartItem('b', 'nlb', { month: 350 })];

    expect(getStoredTotalPrice(cart, store).month).toBe(3850);
  });

  it('цена от хоста приоритетнее снимка', () => {
    const store = createCalculationStore();

    store.write('a', 'eiv', state('sku-4'), selected);
    store.writePrice('a', { month: 3500 });

    expect(getStoredTotalPrice([cartItem('a', 'eiv', { month: 100 })], store).month).toBe(100);
  });
});
