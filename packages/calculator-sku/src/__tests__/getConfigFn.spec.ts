import { afterEach, describe, expect, it, vi } from 'vitest';

import { getConfigFn } from '../services/getConfigFn';

function mockFetch(payload: unknown = { success: true, data: { resources: [], rules: [] } }) {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => payload });
  vi.stubGlobal('fetch', fetchMock);

  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe('getConfigFn', () => {
  it.each([undefined, ''])('без группы документов сохраняет прежний URL (%s)', async documentGroupIntName => {
    const fetchMock = mockFetch();

    await getConfigFn({ backendHost: '' })({ cpId: 'eiv', documentGroupIntName });

    expect(fetchMock).toHaveBeenCalledWith('/calculatorgateway/v1/product-configurations/eiv', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
  });

  it('передаёт группу документов в query-параметре calculator-gateway', async () => {
    const fetchMock = mockFetch();

    await getConfigFn({ backendHost: '' })({ cpId: 'advanced', documentGroupIntName: 'elastic_cloud_server' });

    expect(fetchMock.mock.calls[0][0]).toBe(
      '/calculatorgateway/v1/product-configurations/advanced?documentGroupIntName=elastic_cloud_server',
    );
  });

  it('экранирует продукт и группу документов', async () => {
    const fetchMock = mockFetch();

    await getConfigFn({ backendHost: 'https://example.com' })({
      cpId: 'product/name',
      documentGroupIntName: 'group & value/#',
    });

    const url = new URL(fetchMock.mock.calls[0][0]);
    expect(url.pathname).toBe('/calculatorgateway/v1/product-configurations/product%2Fname');
    expect(url.searchParams.get('documentGroupIntName')).toBe('group & value/#');
    expect([...url.searchParams.keys()]).toEqual(['documentGroupIntName']);
  });

  it('разворачивает конверт и нормализует правила для запроса с группой', async () => {
    const resourceAttribute = { resource_int_name: 'vm', attribute_kind: 'ATTRIBUTE_KIND_QUANTITY' };
    const valueSetup = { range: { min: 1, max: 10 } };
    mockFetch({
      success: true,
      data: {
        resources: [],
        rules: [{ actions: [{ resource_attribute: resourceAttribute, values_setup: valueSetup }] }],
      },
    });

    const response = await getConfigFn()({ cpId: 'advanced', documentGroupIntName: 'ims' });

    expect(response).toEqual({
      resources: [],
      rules: [{ conditions: [], actions: [{ resource_attribute: resourceAttribute, value_setup: valueSetup }] }],
    });
  });
});
