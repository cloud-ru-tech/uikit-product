import { useEffect, useState } from 'react';

import { FieldDecorator, FieldStepper } from '@snack-uikit/fields';
import { Typography } from '@snack-uikit/typography';

import styles from './styles.module.scss';
import { formatBound } from './utils';

type StepperScaleControlProps = {
  /** Подпись поля. */
  label: string;
  /** Нижняя граница. */
  min: number;
  /** Верхняя граница. */
  max: number;
  /** Текущее значение. */
  value: number;
  /** Вызывается при изменении значения. */
  onChange(value: number): void;
};

/** Степпер со шкалой границ min / max под полем. */
export function StepperScaleControl({ label, min, max, value, onChange }: StepperScaleControlProps) {
  const [innerValue, setInnerValue] = useState(value);

  useEffect(() => {
    setInnerValue(value);
  }, [value]);

  const handleValueChange = (nextValue: number) => {
    const boundedValue = Math.min(Math.max(nextValue, min), max);

    setInnerValue(boundedValue);
    onChange(boundedValue);
  };

  return (
    <FieldDecorator label={label} size='m'>
      <div className={styles.stepperField}>
        <FieldStepper
          size='m'
          min={min}
          max={max}
          step={1}
          value={innerValue}
          onChange={nextValue => {
            if (Math.abs(nextValue - innerValue) === 1) {
              handleValueChange(nextValue);
              return;
            }

            setInnerValue(nextValue);
          }}
          onBlur={() => handleValueChange(innerValue)}
          allowMoreThanLimits={false}
        />
        <div className={styles.stepperScale}>
          <Typography.SansBodyS>{formatBound(min)}</Typography.SansBodyS>
          <Typography.SansBodyS>{formatBound(max)}</Typography.SansBodyS>
        </div>
      </div>
    </FieldDecorator>
  );
}
