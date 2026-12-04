import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { AvailabilityMode, CalculatorState, Resource, ResourceBlockModel, Rule, SelectedSku } from '../types';
import {
  addResourceInstance,
  applySelection,
  getBlockModel,
  getInitialState,
  getInstanceState,
  getQuantityDomains,
  getResourceInstances,
  getRuleConstraints,
  getSelectedSkus,
  getSelection,
  prepareResources,
  removeResourceInstance,
  restoreState,
  setResourceActive,
  setResourceInstanceCount,
  setResourceQuantity,
} from '../utils';

type UseCalculatorOptions = {
  /** Режим вычисления доступности значений. */
  mode?: AvailabilityMode;
  /** Правила связей: применяются после каждого изменения. */
  rules?: Rule[];
  /** Вызывается при изменении выбора и на старте со списком выбранных SKU. */
  onChange?(selected: SelectedSku[]): void;
  /** Сохранённое состояние прошлой сессии формы. */
  initialState?: CalculatorState;
  /** Вызывается при изменении состояния — чтобы снять снимок конфигурации. */
  onStateChange?(state: CalculatorState, selected: SelectedSku[]): void;
};

type UseCalculatorResult = {
  /** Модели блоков-ресурсов в порядке display_order. */
  blocks: ResourceBlockModel[];
  /** Сырое состояние выбора по ресурсам. */
  state: CalculatorState;
  /** Выбранные SKU — то же, что приходит в onChange. */
  selected: SelectedSku[];
  /** Изменить значение характеристики. */
  selectValue(resourceId: string, characteristicId: string, value: string, instanceId?: string): void;
  /** Включить/выключить ресурс. */
  setActive(resourceId: string, active: boolean): void;
  /** Переключить активность ресурса. */
  toggleActive(resourceId: string): void;
  /** Изменить количество ресурса. */
  setQuantity(resourceId: string, quantity: number, instanceId?: string): void;
  /** Добавить независимый инстанс ресурса. */
  addInstance(resourceId: string): void;
  /** Удалить инстанс ресурса. */
  removeInstance(resourceId: string, instanceId: string): void;
  /** Изменить число инстансов. */
  setInstanceCount(resourceId: string, instanceCount: number): void;
  /** Сбросить выбор к дефолту. */
  reset(): void;
};

/** Стабильная ссылка: иначе дефолт `[]` пересоздаётся на каждый рендер и сбрасывает мемоизацию. */
const EMPTY_RULES: Rule[] = [];

/**
 * Держит выбор по каждому ресурсу, считает модели для отрисовки и отдаёт
 * выбранные SKU через onChange.
 */
export function useCalculator(rawResources: Resource[], options: UseCalculatorOptions = {}): UseCalculatorResult {
  const { mode = 'hierarchical', rules = EMPTY_RULES, onChange, initialState, onStateChange } = options;

  /** Значения характеристик из правил и id по int_name — до любых расчётов по state. */
  const resources = useMemo(() => prepareResources(rawResources, rules), [rawResources, rules]);

  const [state, setState] = useState<CalculatorState>(() =>
    initialState ? restoreState(resources, initialState, rules) : getInitialState(resources, rules),
  );

  const quantityDomains = useMemo(() => getQuantityDomains(resources, rules), [resources, rules]);

  const blocks = useMemo<ResourceBlockModel[]>(
    () =>
      [...resources]
        .sort((a, b) => a.display_order - b.display_order)
        .map(resource => {
          const selection = getSelection(state, resource);
          const instances = getResourceInstances(selection).map(instance => {
            const context = getInstanceState(state, resource.id, instance);
            return {
              id: instance.id,
              block: getBlockModel(
                resource,
                getSelection(context, resource),
                mode,
                getRuleConstraints(resources, context, rules),
                quantityDomains[resource.id],
              ),
            };
          });
          const first = instances[0]?.block ?? getBlockModel(resource, selection, mode);
          return { ...first, instanceCount: selection.instanceCount, instances };
        }),
    [resources, state, mode, rules, quantityDomains],
  );

  const selected = useMemo<SelectedSku[]>(() => getSelectedSkus(resources, state, rules), [resources, state, rules]);

  // Родитель может пересоздать колбэки при обработке onChange. Через ref эффект вызывает
  // актуальные обработчики только при изменении данных или при первом рендере.
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onStateChangeRef = useRef(onStateChange);
  onStateChangeRef.current = onStateChange;

  useEffect(() => {
    onStateChangeRef.current?.(state, selected);
    onChangeRef.current?.(selected);
  }, [state, selected]);

  const selectValue = useCallback(
    (resourceId: string, characteristicId: string, value: string, instanceId?: string) => {
      setState(prev => applySelection(resources, prev, resourceId, characteristicId, value, rules, instanceId));
    },
    [resources, rules],
  );

  const setActive = useCallback(
    (resourceId: string, active: boolean) => {
      setState(prev => setResourceActive(resources, prev, resourceId, active, rules));
    },
    [resources, rules],
  );

  const toggleActive = useCallback(
    (resourceId: string) => {
      setState(prev => setResourceActive(resources, prev, resourceId, !(prev[resourceId]?.active ?? false), rules));
    },
    [resources, rules],
  );

  const setQuantity = useCallback(
    (resourceId: string, quantity: number, instanceId?: string) => {
      setState(prev => setResourceQuantity(resources, prev, resourceId, quantity, rules, instanceId));
    },
    [resources, rules],
  );

  const addInstance = useCallback(
    (resourceId: string) => setState(prev => addResourceInstance(resources, prev, resourceId, rules)),
    [resources, rules],
  );

  const removeInstance = useCallback(
    (resourceId: string, instanceId: string) =>
      setState(prev => removeResourceInstance(resources, prev, resourceId, instanceId, rules)),
    [resources, rules],
  );

  const setInstanceCount = useCallback(
    (resourceId: string, instanceCount: number) => {
      setState(prev => setResourceInstanceCount(resources, prev, resourceId, instanceCount, rules));
    },
    [resources, rules],
  );

  const reset = useCallback(() => {
    setState(getInitialState(resources, rules));
  }, [resources, rules]);

  return {
    blocks,
    state,
    selected,
    selectValue,
    setActive,
    toggleActive,
    setQuantity,
    setInstanceCount,
    addInstance,
    removeInstance,
    reset,
  };
}
