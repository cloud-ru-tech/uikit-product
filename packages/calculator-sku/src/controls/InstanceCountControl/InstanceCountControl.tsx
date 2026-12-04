import { useCalculatorLocale } from '../../locale';
import { Resource } from '../../types';
import { StepperScaleControl } from '../StepperScaleControl';
import { hasInstanceCountRange } from './utils';

type InstanceCountControlProps = {
  /** Ресурс, из которого берём границы числа инстансов. */
  resource: Resource;
  /** Текущее число инстансов. */
  value: number;
  /** Вызывается при изменении числа инстансов. */
  onChange(value: number): void;
};

/** Степпер числа инстансов со шкалой границ. Без диапазона контрол не рендерится. */
export function InstanceCountControl({ resource, value, onChange }: InstanceCountControlProps) {
  const { t } = useCalculatorLocale();
  if (!hasInstanceCountRange(resource)) {
    return null;
  }

  return (
    <StepperScaleControl
      label={t('instances')}
      min={resource.instance_count_min}
      max={resource.instance_count_max ?? resource.instance_count_min}
      value={value}
      onChange={onChange}
    />
  );
}
