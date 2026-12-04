import { createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { describe, expect, it, test, vi } from 'vitest';

import { FieldSelectControl } from '../controls/FieldSelectControl';
import { CalculatorSkuProvider } from '../providers/CalculatorSkuProvider';
import { Characteristic, OptionModel } from '../types';
import { compareOptionLabels } from '../utils/compareValues';

describe('порядок подписей в выпадающем списке', () => {
  it.each([
    { name: 'целые числа', ordered: ['-20', '-2', '0', '2', '10', '128'] },
    { name: 'дроби с точкой и запятой', ordered: ['-2,5', '-2.05', '0', '0,125', '1.09', '1,11', '1.2'] },
    { name: 'сначала числа, затем названия', ordered: ['2', '10', '2 vCPU', '10 vCPU', 'GPU'] },
    { name: 'русский алфавит', ordered: ['Архив', 'база данных', 'Виртуальная машина', 'диск', 'Ядро'] },
    { name: 'латиница в разном регистре', ordered: ['archive', 'Backup', 'compute', 'Storage'] },
    { name: 'цифры в конце', ordered: ['GPU 1', 'gpu 2', 'GPU 10', 'GPU 100'] },
    { name: 'цифры без пробелов', ordered: ['Диск2А', 'диск2Б', 'Диск10А'] },
    { name: 'несколько чисел', ordered: ['2 vCPU / 8 ГБ', '2 vCPU / 16 ГБ', '10 vCPU / 4 ГБ'] },
    { name: 'версии', ordered: ['PostgreSQL 9.6', 'PostgreSQL 14.2', 'PostgreSQL 14.10', 'PostgreSQL 16'] },
    {
      name: 'похожие подписи из конфигурации DNS',
      ordered: [
        'Запросы к внешним доменным зонам',
        'Запросы к приватным доменным зонам',
        'Запросы к публичным доменным зонам',
      ],
    },
  ])('$name', ({ ordered }) => {
    expect([...ordered].reverse().sort(compareOptionLabels)).toEqual(ordered);
  });

  it('сохраняет исходный порядок равных подписей', () => {
    const labels = ['gpu 02', 'GPU 2', 'Gpu 2', '02', '2', '2,0'];
    expect(labels.sort(compareOptionLabels)).toEqual(['02', '2', '2,0', 'gpu 02', 'GPU 2', 'Gpu 2']);
  });
});

const characteristic: Characteristic = {
  id: 'gpu',
  int_name: 'gpu',
  name: 'Модель GPU',
  description: '',
  display_order: 0,
  required: true,
  value_kind: 'VALUE_KIND_STRING',
};

function option(value: string, label: string, flags: Partial<OptionModel> = {}): OptionModel {
  return { value, label, available: true, selected: false, disabled: false, ...flags };
}

test.each(['desktop', 'mobile'] as const)(
  'сортирует подписи и возвращает значение при выборе (%s)',
  async layoutType => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.stubGlobal('CSS', { escape: (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, '\\$&') });
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
      },
    );
    const container = document.body.appendChild(document.createElement('div'));
    const root = createRoot(container);
    const options = [
      option('sku-a', 'GPU 10', { selected: true }),
      option('sku-b', 'GPU 4', { available: false, disabled: true }),
      option('sku-c', 'GPU 2'),
      option('sku-d', 'GPU 1', { available: false }),
    ];
    Object.freeze(options);
    const onChange = vi.fn();

    try {
      const field = createElement(FieldSelectControl, { characteristic, options, onChange });
      await act(async () =>
        root.render(layoutType === 'mobile' ? createElement(CalculatorSkuProvider, { layoutType }, field) : field),
      );
      const input = container.querySelector('input');
      if (!input) throw new Error('Не найдено поле выбора GPU');
      expect(input.value).toBe('GPU 10');
      expect(input.inputMode).toBe(layoutType === 'mobile' ? 'none' : 'text');
      await act(async () => input.click());

      const items = Array.from(document.querySelectorAll<HTMLElement>('[data-test-id^="field-select__list-option-"]'));
      expect(items.map(item => item.textContent)).toEqual(['GPU 2', 'GPU 4', 'GPU 10']);
      await act(async () => items[1].click());
      expect(onChange).not.toHaveBeenCalled();
      await act(async () => items[0].click());
      expect(onChange).toHaveBeenCalledExactlyOnceWith('sku-c');
    } finally {
      act(() => root.unmount());
      container.remove();
      vi.unstubAllGlobals();
    }
  },
);
