import { createElement, useContext } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ContentContext } from '../context/ContentContext';
import { ContentProvider } from '../providers/ContentProvider';
import { CalculatorResponse, ConfigFn } from '../types';

function Content() {
  const { loading, resources } = useContext(ContentContext);
  return createElement('div', null, loading ? 'loading' : resources.map(resource => resource.id).join(','));
}

/** Достаточная для контекста конфигурация: сами ресурсы здесь не рендерятся. */
function config(id: string): CalculatorResponse {
  return { resources: [{ id } as CalculatorResponse['resources'][number]], rules: [] };
}

describe('ContentProvider: группы документов', () => {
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

  async function render(configFn: ConfigFn, documentGroupIntName?: string) {
    await act(async () => {
      root.render(
        createElement(ContentProvider, { configFn, cpId: 'advanced', documentGroupIntName }, createElement(Content)),
      );
    });
  }

  it('раздельно кеширует группы одного продукта и конфигурацию без группы', async () => {
    const configFn = vi.fn<ConfigFn>(async ({ documentGroupIntName }) => config(documentGroupIntName ?? 'all'));

    await render(configFn, 'elastic_cloud_server');
    expect(container.textContent).toBe('elastic_cloud_server');
    expect(configFn).toHaveBeenLastCalledWith({ cpId: 'advanced', documentGroupIntName: 'elastic_cloud_server' });

    await render(configFn, 'ims');
    expect(container.textContent).toBe('ims');

    await render(configFn);
    expect(container.textContent).toBe('all');

    await render(configFn, 'elastic_cloud_server');
    expect(container.textContent).toBe('elastic_cloud_server');
    expect(configFn).toHaveBeenCalledTimes(3);
  });

  it('не показывает прошлую группу во время загрузки и игнорирует её поздний ответ', async () => {
    let resolveFirst!: (value: CalculatorResponse) => void;
    let resolveSecond!: (value: CalculatorResponse) => void;
    const configFn = vi
      .fn<ConfigFn>()
      .mockImplementationOnce(() => new Promise(resolve => (resolveFirst = resolve)))
      .mockImplementationOnce(() => new Promise(resolve => (resolveSecond = resolve)));

    await render(configFn, 'elastic_cloud_server');
    await render(configFn, 'ims');
    expect(container.textContent).toBe('loading');

    await act(async () => resolveSecond(config('ims')));
    expect(container.textContent).toBe('ims');

    await act(async () => resolveFirst(config('elastic_cloud_server')));
    expect(container.textContent).toBe('ims');
  });
});
