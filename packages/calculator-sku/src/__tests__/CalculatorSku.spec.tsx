import { createRoot, Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CalculatorSku, CalculatorSkuLocaleProvider } from '../';
import { useCalculatorSkuContext } from '../context';
import { CalculatorSkuProvider } from '../providers/CalculatorSkuProvider';
import { CalculationStore } from '../store';
import { ConfigFn } from '../types';

describe('CalculatorSku', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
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
    // eslint-disable-next-line @cloud-ru/ssr-safe-react/domApi -- Тест монтирует React в jsdom.
    container = document.createElement('div');
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    vi.unstubAllGlobals();
  });

  it('показывает русский текст по умолчанию и учитывает язык, переводы и сноску приложения', () => {
    const configFn = vi.fn();
    act(() => root.render(<CalculatorSku configFn={configFn} bgImage='/bg.webp' />));
    expect(container.textContent).toContain('Нажмите «Добавить сервис»');
    expect(container.textContent).toContain('ООО «Облачные технологии»');
    expect(container.querySelector('img[src="/bg.webp"]')).not.toBeNull();

    act(() =>
      root.render(
        <CalculatorSkuLocaleProvider
          lang='en-GB'
          overrideLocales={{ 'en-GB': { CalculatorSku: { addService: 'Choose a product' } } }}
        >
          <CalculatorSku configFn={configFn} disclaimer='Custom terms' bgImage='data:text/plain,hello' />
        </CalculatorSkuLocaleProvider>,
      ),
    );
    expect(container.textContent).toContain('Choose a product');
    expect(container.textContent).toContain('Service configuration');
    expect(container.textContent).toContain('Per month including VAT');
    expect(container.textContent).toContain('Choose a service from the catalog');
    expect(container.querySelector('[data-test-id="calculator-sku-disclaimer"]')?.textContent).toBe('Custom terms');
    expect(container.querySelector('[data-test-id="calculator-sku-welcome-image"]')).toBeNull();
  });

  it('показывает загрузку, ошибку запроса и пустой результат на выбранном языке', async () => {
    let rejectRequest!: (error: Error) => void;
    const configFn = vi
      .fn<ConfigFn>()
      .mockImplementationOnce(
        () =>
          new Promise((_, reject) => {
            rejectRequest = reject;
          }),
      )
      .mockResolvedValue(undefined);
    const calculator = (cpId: string) => (
      <CalculatorSkuLocaleProvider lang='en-GB'>
        <CalculatorSku configFn={configFn} cpId={cpId} />
      </CalculatorSkuLocaleProvider>
    );

    act(() => root.render(calculator('first')));
    expect(container.textContent).toContain('Loading…');

    await act(async () => rejectRequest(new Error('Service unavailable')));
    expect(container.textContent).toContain('Could not load the configuration: Service unavailable');

    await act(async () => root.render(calculator('second')));
    expect(container.textContent).toContain('No data to display');
  });

  it('у двух калькуляторов независимые хранилища для одной позиции', () => {
    const stores: CalculationStore[] = [];
    function Probe({ index }: { index: number }) {
      stores[index] = useCalculatorSkuContext().store;
      return null;
    }
    act(() =>
      root.render(
        <>
          <CalculatorSkuProvider>
            <Probe index={0} />
          </CalculatorSkuProvider>
          <CalculatorSkuProvider>
            <Probe index={1} />
          </CalculatorSkuProvider>
        </>,
      ),
    );

    stores[0].write('item', 'vm', {}, []);
    stores[0].writePrice('item', { month: 50 });
    expect(stores[0].readPrice('item')).toEqual({ month: 50 });
    expect(stores[1].readPrice('item')).toBeUndefined();
  });
});
