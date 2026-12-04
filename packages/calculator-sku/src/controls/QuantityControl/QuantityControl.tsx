import { useCalculatorLocale } from '../../locale';
import { Characteristic, OptionModel, Resource, ValueSetupRange } from '../../types';
import { CharacteristicControl } from '../CharacteristicControl';
import { StepperScaleControl } from '../StepperScaleControl';

type QuantityControlProps = {
  /** Ресурс, к которому относится количество. */
  resource: Resource;
  /** Текущее количество. */
  value: number;
  /** Значения количества из правил. Если заданы — выбираем из них, а не степпером. */
  options?: OptionModel[];
  /** Границы степпера: диапазон ресурса с учётом правил. Не задан — степпера нет. */
  range?: ValueSetupRange;
  /** Вызывается при изменении количества. */
  onChange(value: number): void;
};

/** Количество как числовая характеристика — чтобы подобрать контрол по числу значений. */
function toQuantityCharacteristic(resource: Resource, name: string): Characteristic {
  return {
    id: `${resource.id}-quantity`,
    name,
    description: '',
    display_order: 0,
    required: true,
    value_kind: 'VALUE_KIND_INT',
    int_name: 'quantity',
  };
}

/**
 * Количество — атрибут ресурса, а не характеристики, поэтому рендерится отдельным контролом:
 *  - значения из правил → слайдер / чипы по этим значениям;
 *  - диапазон quantity_min..quantity_max (суженный range из правил) → степпер со шкалой границ.
 */
export function QuantityControl({ resource, value, options, range, onChange }: QuantityControlProps) {
  const { t } = useCalculatorLocale();
  if (options) {
    if (options.length === 0) return null;

    return (
      <CharacteristicControl
        characteristic={toQuantityCharacteristic(resource, t('quantity'))}
        options={options}
        onChange={next => onChange(Number(next))}
      />
    );
  }

  if (!range) {
    return null;
  }

  return (
    <StepperScaleControl label={t('quantity')} min={range.min} max={range.max} value={value} onChange={onChange} />
  );
}
