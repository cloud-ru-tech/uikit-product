import { CalculatorState, ResourceInstanceSelection, ResourceSelection } from '../types';

/** Старые снимки с одним выбором и счётчиком разворачиваются в одинаковые инстансы. */
export function getResourceInstances(selection: ResourceSelection): ResourceInstanceSelection[] {
  if (selection.instances) {
    const [first, ...rest] = selection.instances;
    return first
      ? [
          { ...first, selectedSkuId: selection.selectedSkuId, values: selection.values, quantity: selection.quantity },
          ...rest,
        ]
      : [];
  }
  const startId = selection.nextInstanceId ?? 0;
  return Array.from({ length: selection.instanceCount }, (_, index) => ({
    id: `${selection.resourceId}:${startId + index}`,
    selectedSkuId: selection.selectedSkuId,
    values: selection.values,
    quantity: selection.quantity,
  }));
}

/** При разворачивании старого снимка резервируем номера всех восстановленных инстансов. */
export function getNextInstanceId(selection: ResourceSelection, restoredCount = 0): number {
  if (!selection.instances) {
    // При смене лимитов резервируем и старые номера, и добавленные до нового минимума.
    return (selection.nextInstanceId ?? 0) + Math.max(selection.instanceCount, restoredCount);
  }
  if (selection.nextInstanceId !== undefined) return selection.nextInstanceId;

  // У снимка со списком, но без счётчика, номера могут иметь пропуски после удаления.
  const prefix = selection.resourceId + ':';
  return selection.instances.reduce((next, { id }) => {
    const number = id.startsWith(prefix) ? Number(id.slice(prefix.length)) : NaN;
    return Number.isSafeInteger(number) ? Math.max(next, number + 1) : next;
  }, selection.instances.length);
}

/** Сохраняет список и совместимые поля первого инстанса. */
export function withResourceInstances(
  selection: ResourceSelection,
  instances: ResourceInstanceSelection[],
  nextInstanceId = getNextInstanceId(selection),
): ResourceSelection {
  const first = instances[0];
  return {
    ...selection,
    selectedSkuId: first ? first.selectedSkuId : selection.selectedSkuId,
    values: first?.values ?? selection.values,
    quantity: first?.quantity ?? selection.quantity,
    instanceCount: instances.length,
    instances,
    nextInstanceId,
  };
}

/** Состояние для правил конкретного инстанса. Остальные ресурсы сохраняют все свои инстансы. */
export function getInstanceState(
  state: CalculatorState,
  resourceId: string,
  instance: ResourceInstanceSelection,
): CalculatorState {
  return {
    ...state,
    [resourceId]: {
      ...state[resourceId],
      selectedSkuId: instance.selectedSkuId,
      values: instance.values,
      quantity: instance.quantity,
      instanceCount: 1,
      instances: [instance],
    },
  };
}

/** Сравнение конфигураций без создания новых объектов для неизменившихся инстансов. */
export function instanceSelectionsEqual(a: ResourceInstanceSelection, b: ResourceInstanceSelection): boolean {
  return (
    a.id === b.id &&
    a.selectedSkuId === b.selectedSkuId &&
    a.quantity === b.quantity &&
    Object.keys(a.values).length === Object.keys(b.values).length &&
    Object.keys(a.values).every(key => a.values[key] === b.values[key])
  );
}
