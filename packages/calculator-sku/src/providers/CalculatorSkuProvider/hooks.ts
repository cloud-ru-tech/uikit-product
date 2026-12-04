import { useCallback, useRef, useState } from 'react';

import { PRICE_PERIOD } from '../../constants';
import { CalculationStore, createCalculationStore } from '../../store';
import { PricePeriod } from '../../types';

/** Стор снимков живёт столько же, сколько провайдер. */
export function useCalculationStore(): CalculationStore {
  const storeRef = useRef<CalculationStore>();
  storeRef.current ??= createCalculationStore();
  return storeRef.current;
}

/** Период тарификации: управляемый пропом или внутренним стейтом. */
export function usePricePeriod(
  pricePeriodProp: PricePeriod | undefined,
  onPricePeriodChange?: (next: PricePeriod) => void,
) {
  const [pricePeriodState, setPricePeriodState] = useState<PricePeriod>(PRICE_PERIOD.Month);

  const setPricePeriod = useCallback(
    (next: PricePeriod) => {
      setPricePeriodState(next);
      onPricePeriodChange?.(next);
    },
    [onPricePeriodChange],
  );

  return [pricePeriodProp ?? pricePeriodState, setPricePeriod] as const;
}
