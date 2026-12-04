import { createElement } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useCalculator } from '../hooks/useCalculatorBlockList';
import { getPriceFn } from '../services/getPriceFn';
import { Resource, SelectedSku } from '../types';

const resources: Resource[] = [0, 1, 10].map((quantity, index) => ({
  id: `resource-${index}`,
  product_id: 'product',
  name: `resource-${index}`,
  int_name: `resource-${index}`,
  display_order: index,
  required: true,
  instance_count_min: 1,
  instance_count_max: 8,
  quantity_min: quantity,
  characteristics: [],
  sku_list: [{ id: `sku-${index}`, resource_spec_code: `spec-${index}`, characteristic_values: [] }],
}));

describe('количество инстансов в расчёте SKU', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    container = document.createElement('div');
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    vi.unstubAllGlobals();
  });

  it('передаёт отдельные инстансы через onChange и суммирует их количество в запросе цены', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ month_price: 100 }) });
    vi.stubGlobal('fetch', fetchMock);
    const onChange = vi.fn<(selected: SelectedSku[]) => void>();
    let calculator: ReturnType<typeof useCalculator>;

    function Harness() {
      calculator = useCalculator(resources, { onChange });
      return null;
    }

    act(() => root.render(createElement(Harness)));

    for (const instanceCount of [5, 2, 1]) {
      onChange.mockClear();
      act(() => {
        resources.forEach(resource => calculator.setInstanceCount(resource.id, instanceCount));
      });

      expect(onChange).toHaveBeenCalledTimes(1);
      const [selected] = onChange.mock.calls[0];
      expect(selected).toHaveLength(instanceCount * resources.length);
      expect(selected.every(item => item.instanceCount === 1)).toBe(true);
      expect(new Set(selected.map(item => item.instanceId)).size).toBe(selected.length);

      await getPriceFn()({ selected, quantity: 3 });

      const body = JSON.parse(fetchMock.mock.lastCall?.[1].body);
      expect(body.sku_list).toEqual([
        { resource_spec_code: 'spec-0', quantity: instanceCount * 3 },
        { resource_spec_code: 'spec-1', quantity: instanceCount * 3 },
        { resource_spec_code: 'spec-2', quantity: 10 * instanceCount * 3 },
      ]);
    }
  });
});
