import {
  AttributeConstraintRule,
  CalculatorState,
  Resource,
  ResourceInstanceSelection,
  ResourceSelection,
  SelectedSku,
  SkuValueMap,
} from '../types';
import { getAllValues } from './characteristicValues';
import { getInstanceState, getNextInstanceId, getResourceInstances, withResourceInstances } from './instances';
import { clampInstanceCount, clampQuantity } from './resourceBounds';
import { applyRules, getQuantityMultipliers } from './rules';
import { findSku, getDefaultSelection, getSelection, selectionsEqual, selectValue } from './selection';

type SelectionUpdater = (resource: Resource, current: ResourceSelection) => ResourceSelection;

/** Новые инстансы получают дефолтную конфигурацию и уникальные в снимке ключи. */
function resizeInstances(resource: Resource, current: ResourceSelection, count: number): ResourceSelection {
  const instances = getResourceInstances(current).slice(0, count);
  const defaults = getDefaultSelection(resource);
  let nextId = getNextInstanceId(current);
  const ids = new Set(instances.map(instance => instance.id));

  while (instances.length < count) {
    let id: string;
    do {
      id = `${resource.id}:${nextId++}`;
    } while (ids.has(id));
    ids.add(id);
    instances.push({ id, selectedSkuId: defaults.selectedSkuId, values: defaults.values, quantity: defaults.quantity });
  }

  return withResourceInstances(current, instances, nextId);
}

/** Начальное состояние: дефолтный выбор по каждому ресурсу плюс правила. */
export function getInitialState(resources: Resource[], rules: AttributeConstraintRule[] = []): CalculatorState {
  const state: CalculatorState = Object.fromEntries(
    resources.map(resource => [resource.id, getDefaultSelection(resource)]),
  );
  return applyRules(resources, state, rules);
}

/**
 * Меняет выбор одного ресурса и применяет правила.
 * Неизвестный ресурс или выбор без изменений — тот же state.
 */
function updateSelection(
  resources: Resource[],
  state: CalculatorState,
  resourceId: string,
  rules: AttributeConstraintRule[],
  update: SelectionUpdater,
): CalculatorState {
  const resource = resources.find(r => r.id === resourceId);
  if (!resource) return state;

  const current = getSelection(state, resource);
  const next = update(resource, current);
  if (selectionsEqual(current, next)) return state;

  return applyRules(resources, { ...state, [resourceId]: next }, rules);
}

/** Изменение только указанного инстанса; без id — первого, как в прежнем API. */
function updateInstance(
  resources: Resource[],
  state: CalculatorState,
  resourceId: string,
  instanceId: string | undefined,
  rules: AttributeConstraintRule[],
  update: SelectionUpdater,
): CalculatorState {
  return updateSelection(resources, state, resourceId, rules, (resource, current) => {
    const instances = getResourceInstances(current);
    const targetId = instanceId ?? instances[0]?.id;
    const next = instances.map(instance => {
      if (instance.id !== targetId) return instance;
      const local = getInstanceState({ [resourceId]: current }, resourceId, instance)[resourceId];
      const updated = update(resource, local);
      return {
        id: instance.id,
        selectedSkuId: updated.selectedSkuId,
        values: updated.values,
        quantity: updated.quantity,
      };
    });
    return withResourceInstances(current, next);
  });
}

/** Применяет изменение к нужному ресурсу, возвращает новое состояние. */
export function applySelection(
  resources: Resource[],
  state: CalculatorState,
  resourceId: string,
  characteristicId: string,
  value: string,
  rules: AttributeConstraintRule[] = [],
  instanceId?: string,
): CalculatorState {
  return updateInstance(resources, state, resourceId, instanceId, rules, (resource, current) =>
    selectValue(resource, current, characteristicId, value),
  );
}

/** Переключает активность ресурса, сохраняя выбранные значения. */
export function setResourceActive(
  resources: Resource[],
  state: CalculatorState,
  resourceId: string,
  active: boolean,
  rules: AttributeConstraintRule[] = [],
): CalculatorState {
  return updateSelection(resources, state, resourceId, rules, (resource, current) => {
    const next = { ...current, active: resource.required || active };
    return next.active && current.instanceCount === 0
      ? resizeInstances(resource, next, clampInstanceCount(resource, 1))
      : next;
  });
}

/** Меняет количество ресурса в пределах quantity_min..quantity_max. */
export function setResourceQuantity(
  resources: Resource[],
  state: CalculatorState,
  resourceId: string,
  quantity: number,
  rules: AttributeConstraintRule[] = [],
  instanceId?: string,
): CalculatorState {
  return updateInstance(resources, state, resourceId, instanceId, rules, (resource, current) => ({
    ...current,
    quantity: clampQuantity(resource, quantity),
  }));
}

/** Совместимый API: меняет длину списка независимых инстансов. */
export function setResourceInstanceCount(
  resources: Resource[],
  state: CalculatorState,
  resourceId: string,
  instanceCount: number,
  rules: AttributeConstraintRule[] = [],
): CalculatorState {
  return updateSelection(resources, state, resourceId, rules, (resource, current) =>
    resizeInstances(resource, current, clampInstanceCount(resource, instanceCount)),
  );
}

/** Добавляет один инстанс, пока не достигнут instance_count_max. */
export function addResourceInstance(
  resources: Resource[],
  state: CalculatorState,
  resourceId: string,
  rules: AttributeConstraintRule[] = [],
): CalculatorState {
  return updateSelection(resources, state, resourceId, rules, (resource, current) => {
    const max = resource.instance_count_max ?? Math.max(resource.instance_count_min, 1);
    return current.instanceCount >= max ? current : resizeInstances(resource, current, current.instanceCount + 1);
  });
}

/** Удаляет выбранный инстанс, сохраняя минимум и ключи остальных. */
export function removeResourceInstance(
  resources: Resource[],
  state: CalculatorState,
  resourceId: string,
  instanceId: string,
  rules: AttributeConstraintRule[] = [],
): CalculatorState {
  return updateSelection(resources, state, resourceId, rules, (resource, current) => {
    if (current.instanceCount <= resource.instance_count_min) return current;
    return withResourceInstances(
      current,
      getResourceInstances(current).filter(instance => instance.id !== instanceId),
    );
  });
}

/** Собирает выбранные SKU по всем ресурсам. `rules` нужны для множителей quantity (`multiply`). */
export function getSelectedSkus(
  resources: Resource[],
  state: CalculatorState,
  rules: AttributeConstraintRule[] = [],
): SelectedSku[] {
  return resources.flatMap(resource => {
    const selection = getSelection(state, resource);
    return getResourceInstances(selection).map(instance => {
      const context = getInstanceState(state, resource.id, instance);
      const multipliers = getQuantityMultipliers(resources, context, rules);
      const sku = resource.sku_list.find(item => item.id === instance.selectedSkuId);
      return {
        resourceId: resource.id,
        instanceId: instance.id,
        resourceIntName: resource.int_name,
        productId: resource.product_id,
        active: selection.active,
        skuId: instance.selectedSkuId,
        resourceSpecCode: sku?.resource_spec_code,
        values: instance.values,
        quantity: instance.quantity,
        quantityMultiplier: multipliers[resource.id] ?? 1,
        instanceCount: 1,
      };
    });
  });
}

/** Сохранённые значения, если они всё ещё есть у характеристики (в SKU или правилах), иначе дефолтные. */
function restoreValues(resource: Resource, saved: SkuValueMap, defaults: SkuValueMap): SkuValueMap {
  return Object.fromEntries(
    resource.characteristics
      .map(({ id }) => {
        const value = saved[id];
        return [id, value !== undefined && getAllValues(resource, id).includes(value) ? value : defaults[id]] as const;
      })
      .filter(([, value]) => value !== undefined),
  );
}

/**
 * Подгоняет сохранённый выбор под актуальный ресурс. Был SKU, а теперь значения
 * в SKU не собираются — берём дефолт. Выбор без SKU (значения из правил) восстанавливаем как есть.
 */
function restoreSingleSelection(resource: Resource, saved: ResourceSelection): ResourceSelection {
  const defaultSelection = getDefaultSelection(resource);
  const values = restoreValues(resource, saved.values, defaultSelection.values);
  const sku = findSku(resource, values);

  if (!sku && saved.selectedSkuId !== null) {
    return { ...defaultSelection, active: resource.required || saved.active };
  }

  return {
    resourceId: resource.id,
    selectedSkuId: sku ? sku.id : null,
    values,
    active: resource.required || saved.active,
    quantity: clampQuantity(resource, saved.quantity),
    instanceCount: clampInstanceCount(resource, saved.instanceCount),
  };
}

/** Восстанавливает каждый инстанс отдельно; старый счётчик разворачивает в одинаковые конфигурации. */
function restoreSelection(resource: Resource, saved: ResourceSelection): ResourceSelection {
  const count = clampInstanceCount(resource, saved.instances?.length ?? saved.instanceCount);
  const previous = getResourceInstances({ ...saved, instanceCount: count }).slice(0, count);
  const instances: ResourceInstanceSelection[] = previous.map(instance => {
    const restored = restoreSingleSelection(resource, {
      ...saved,
      ...instance,
      instanceCount: 1,
      instances: undefined,
    });
    return {
      id: instance.id,
      selectedSkuId: restored.selectedSkuId,
      values: restored.values,
      quantity: restored.quantity,
    };
  });
  const base = restoreSingleSelection(resource, saved);
  const restored = withResourceInstances(base, instances, getNextInstanceId(saved, count));
  return resizeInstances(resource, restored, count);
}

/** Состояние из снимка: ресурсы без снимка берут дефолт, снимки исчезнувших отбрасываются. */
export function restoreState(
  resources: Resource[],
  saved: CalculatorState,
  rules: AttributeConstraintRule[] = [],
): CalculatorState {
  const state: CalculatorState = Object.fromEntries(
    resources.map(resource => {
      const savedSelection = saved[resource.id];
      return [resource.id, savedSelection ? restoreSelection(resource, savedSelection) : getDefaultSelection(resource)];
    }),
  );
  return applyRules(resources, state, rules);
}
