import {
  AvailabilityMode,
  CharacteristicBlockModel,
  OptionModel,
  Resource,
  ResourceBlockModel,
  ResourceSelection,
  RuleConstraintMap,
} from '../types';
import { characteristicKey, quantityKey } from './attributeKey';
import { getAllValues } from './characteristicValues';
import { compareValues } from './compareValues';
import { getQuantityRange, hasQuantityRange } from './resourceBounds';
import { getAllowedQuantities, isAllowedByConstraint } from './rules';
import { getAvailableValues } from './selection';
import { buildValueLabelMap } from './skuValueMap';

/**
 * Опции количества для ресурса без диапазона: значения сработавших правил,
 * а без них — домен из conditions. Значений нет — контрол не показываем.
 */
function getQuantityOptions(
  resource: Resource,
  selection: ResourceSelection,
  constraints: RuleConstraintMap,
  quantityDomain: string[] | undefined,
): OptionModel[] | undefined {
  if (hasQuantityRange(resource)) return undefined;

  const current = String(selection.quantity);
  const allowed = getAllowedQuantities(quantityDomain, constraints[quantityKey(resource.id)]);
  if (allowed.length === 0) return undefined;

  return [...allowed].sort(compareValues).map(value => ({
    value,
    label: value,
    selected: value === current,
    available: true,
    disabled: false,
  }));
}

/** Модель одного блока-ресурса для отрисовки. */
export function getBlockModel(
  resource: Resource,
  selection: ResourceSelection,
  mode: AvailabilityMode = 'hierarchical',
  constraints: RuleConstraintMap = {},
  quantityDomain?: string[],
): ResourceBlockModel {
  const sorted = [...resource.characteristics].sort((a, b) => a.display_order - b.display_order);
  const valueLabels = buildValueLabelMap(resource);

  const characteristics: CharacteristicBlockModel[] = sorted.map(characteristic => {
    const labels = valueLabels[characteristic.id] ?? {};
    const all = getAllValues(resource, characteristic.id);
    const available = new Set(getAvailableValues(resource, selection.values, characteristic.id, mode));
    const current = selection.values[characteristic.id];
    const constraint = constraints[characteristicKey(resource.id, characteristic.id)];

    return {
      characteristic,
      options: all.map(value => {
        const isSelected = value === current;
        const disabled = !isAllowedByConstraint(value, constraint);

        return {
          value,
          label: labels[value] ?? value,
          selected: isSelected && !disabled,
          available: available.has(value),
          disabled,
        };
      }),
    };
  });

  return {
    resource,
    selectedSkuId: selection.selectedSkuId,
    active: selection.active,
    required: resource.required,
    quantity: selection.quantity,
    quantityOptions: getQuantityOptions(resource, selection, constraints, quantityDomain),
    quantityRange: getQuantityRange(resource, constraints[quantityKey(resource.id)]?.range),
    instanceCount: selection.instanceCount,
    characteristics,
  };
}
