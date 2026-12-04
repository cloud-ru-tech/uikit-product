import { afterEach, describe, expect, it, vi } from 'vitest';

import { getPriceFn } from '../services/getPriceFn';
import { SelectedSku } from '../types';

const sku = (patch: Partial<SelectedSku> = {}): SelectedSku => ({
  resourceId: 'public_ip',
  resourceIntName: 'public_ip',
  productId: 'product-1',
  active: true,
  skuId: 'sku-1',
  resourceSpecCode: 'eiv.public_ip#rent',
  values: {},
  quantity: 1,
  instanceCount: 1,
  ...patch,
});

const response = {
  success: true,
  data: { hour_price: 0.21, day_price: 4.98, month_price: 149.33, one_time_price: 0 },
};

function mockFetch(payload: unknown = response) {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(payload) });
  vi.stubGlobal('fetch', fetchMock);

  return fetchMock;
}

function getRequestBody(fetchMock: ReturnType<typeof mockFetch>) {
  return JSON.parse(fetchMock.mock.calls[0][1].body);
}

afterEach(() => vi.unstubAllGlobals());

describe('getPriceFn', () => {
  it('идентифицирует SKU одним полем resource_spec_code', async () => {
    const fetchMock = mockFetch();

    await getPriceFn()({ selected: [sku({ quantity: 5 })] });

    expect(getRequestBody(fetchMock)).toEqual({
      product_instance_id: 'product-1',
      sku_list: [{ resource_spec_code: 'eiv.public_ip#rent', quantity: 5 }],
    });
  });

  it('шлёт запрос на ручку price-calculator', async () => {
    const fetchMock = mockFetch();

    await getPriceFn({ backendHost: '' })({ selected: [sku()] });

    expect(fetchMock.mock.calls[0][0]).toBe('/calculatorgateway/v1/price-calculator/sku-list');
    expect(fetchMock.mock.calls[0][1].method).toBe('POST');
  });

  it('умножает количество на число инстансов', async () => {
    const fetchMock = mockFetch();

    await getPriceFn()({ selected: [sku({ quantity: 3, instanceCount: 2 })] });

    expect(getRequestBody(fetchMock).sku_list).toEqual([{ resource_spec_code: 'eiv.public_ip#rent', quantity: 6 }]);
  });

  it('умножает количество на множитель из правил', async () => {
    const fetchMock = mockFetch();

    await getPriceFn()({ selected: [sku({ quantity: 16, quantityMultiplier: 2, instanceCount: 1 })] });

    expect(getRequestBody(fetchMock).sku_list).toEqual([{ resource_spec_code: 'eiv.public_ip#rent', quantity: 32 }]);
  });

  it('умножает количество на число копий сервиса', async () => {
    const fetchMock = mockFetch();

    await getPriceFn()({ selected: [sku({ quantity: 0, instanceCount: 2 })], quantity: 8 });

    expect(getRequestBody(fetchMock).sku_list).toEqual([{ resource_spec_code: 'eiv.public_ip#rent', quantity: 16 }]);
  });

  it.each([0, 1])('передаёт quantity = 1 по умолчанию: %i', async quantity => {
    const fetchMock = mockFetch();

    await getPriceFn()({ selected: [sku({ quantity, instanceCount: 1 })] });

    expect(getRequestBody(fetchMock).sku_list).toEqual([{ resource_spec_code: 'eiv.public_ip#rent', quantity: 1 }]);
  });

  it('без контрола количества умножает 1 на число инстансов', async () => {
    const fetchMock = mockFetch();

    await getPriceFn()({ selected: [sku({ quantity: 0, instanceCount: 5 })] });

    expect(getRequestBody(fetchMock).sku_list).toEqual([{ resource_spec_code: 'eiv.public_ip#rent', quantity: 5 }]);
  });

  it('отбрасывает выключенные ресурсы и SKU без resource_spec_code', async () => {
    const fetchMock = mockFetch();

    await getPriceFn()({
      selected: [
        sku(),
        sku({ resourceId: 'storage', resourceSpecCode: 'eiv.storage#ssd', active: false }),
        sku({ resourceId: 'vm', resourceSpecCode: undefined }),
      ],
    });

    expect(getRequestBody(fetchMock).sku_list).toEqual([{ resource_spec_code: 'eiv.public_ip#rent', quantity: 1 }]);
  });

  it('без активных SKU отдаёт нули и не ходит в сеть', async () => {
    const fetchMock = mockFetch();

    const price = await getPriceFn()({ selected: [sku({ active: false })] });

    expect(price).toEqual({ month: 0, day: 0, hour: 0 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('раскладывает цены по периодам', async () => {
    mockFetch();

    const price = await getPriceFn()({ selected: [sku()] });

    expect(price).toEqual({ month: 149.33, day: 4.98, hour: 0.21 });
  });

  it('падает на success: false', async () => {
    mockFetch({ success: false, resultCode: '01001' });

    await expect(getPriceFn()({ selected: [sku()] })).rejects.toThrow('01001');
  });
});
