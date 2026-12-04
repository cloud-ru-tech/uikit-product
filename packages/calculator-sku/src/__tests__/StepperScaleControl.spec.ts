import { createElement, useState } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { StepperScaleControl } from '../controls/StepperScaleControl';

describe('StepperScaleControl: ввод количества', () => {
  let container: HTMLDivElement;
  let root: Root;
  let committedValue: number;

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
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  function getElement<T extends HTMLElement>(selector: string) {
    const element = container.querySelector<T>(selector);
    if (!element) throw new Error(`Не найден элемент ${selector}`);
    return element;
  }

  function render(initialValue = 10, min = 10, max = 64000) {
    function ControlledStepper() {
      const [value, setValue] = useState(initialValue);
      committedValue = value;

      return createElement(StepperScaleControl, {
        label: 'Количество',
        min,
        max,
        value,
        onChange: nextValue => setValue(Math.min(Math.max(nextValue, min), max)),
      });
    }

    act(() => root.render(createElement(ControlledStepper)));
    const input = getElement<HTMLInputElement>('input');
    act(() => input.focus());
    return input;
  }

  function type(input: HTMLInputElement, value: string) {
    act(() => {
      const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      if (!setValue) throw new Error('Не найден setter значения input');
      setValue.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  it('заменяет 10 на 25 без возврата к минимуму при очистке и вводе первой цифры', () => {
    const input = render();

    type(input, '');
    expect(committedValue).toBe(10);

    type(input, '2');
    expect(input.value).toBe('2');
    expect(committedValue).toBe(10);

    type(input, `${input.value}5`);
    expect(input.value).toBe('25');

    act(() => input.blur());
    expect(input.value).toBe('25');
    expect(committedValue).toBe(25);
  });

  it('применяет вставленное значение при потере фокуса', () => {
    const input = render();

    type(input, '25');
    expect(input.value).toBe('25');
    expect(committedValue).toBe(10);

    act(() => input.blur());
    expect(committedValue).toBe(25);
  });

  it.each([
    ['', 10],
    ['2', 10],
    ['70000', 64000],
    ['64000', 64000],
  ])('ограничивает ввод "%s" значением %i при потере фокуса', (typedValue, expectedValue) => {
    const input = render();

    type(input, typedValue);
    act(() => input.blur());

    expect(input.value).toBe(String(expectedValue));
    expect(committedValue).toBe(expectedValue);
  });

  it('кнопки + и − сразу применяют значение', () => {
    const input = render(25);

    act(() => getElement<HTMLButtonElement>('[data-test-id="field-stepper__plus-button"]').click());
    expect(input.value).toBe('26');
    expect(committedValue).toBe(26);

    act(() => getElement<HTMLButtonElement>('[data-test-id="field-stepper__minus-button"]').click());
    expect(input.value).toBe('25');
    expect(committedValue).toBe(25);
  });

  it.each([
    [10, 'minus'],
    [64000, 'plus'],
  ])('не позволяет кнопкой выйти за границу %i', (initialValue, button) => {
    const input = render(initialValue);
    const control = getElement<HTMLButtonElement>(`[data-test-id="field-stepper__${button}-button"]`);

    act(() => control.click());

    expect(input.value).toBe(String(initialValue));
    expect(committedValue).toBe(initialValue);
  });

  it('учитывает нулевую нижнюю границу', () => {
    const input = render(10, 0);

    type(input, '0');
    act(() => input.blur());

    expect(input.value).toBe('0');
    expect(committedValue).toBe(0);
  });
});
