import { useState } from 'react';

import { ChevronDownSVG, ChevronUpSVG } from '@cloud-ru/uikit-product-icons';
import { AdaptiveDroplist } from '@cloud-ru/uikit-product-mobile-dropdown';
import { ButtonFunction } from '@snack-uikit/button';

import { PRICE_PERIOD } from '../../../../constants';
import { useCalculatorSkuContext } from '../../../../context';
import { useCalculatorLocale } from '../../../../locale';
import { PricePeriod } from '../../../../types';
import { parseKeyToDataTest } from '../../../../utils';

/** Переключатель периода тарификации рядом с общей стоимостью. */
export function PricePeriodSelect() {
  const { t } = useCalculatorLocale();
  const { layoutType, pricePeriod, setPricePeriod } = useCalculatorSkuContext();
  const [open, setOpen] = useState(false);

  return (
    <AdaptiveDroplist
      layoutType={layoutType}
      size='m'
      open={open}
      onOpenChange={setOpen}
      items={Object.values(PRICE_PERIOD).map(id => ({ id, content: { option: t(`periodOption.${id}` as const) } }))}
      selection={{
        mode: 'single',
        value: pricePeriod,
        onChange: (value?: string) => {
          if (value) setPricePeriod(value as PricePeriod);
          setOpen(false);
        },
      }}
      data-test-id={parseKeyToDataTest('calculation', 'price-period')}
    >
      <ButtonFunction
        size='m'
        label={t(`period.${pricePeriod}` as const)}
        icon={open ? <ChevronUpSVG /> : <ChevronDownSVG />}
        iconPosition='after'
      />
    </AdaptiveDroplist>
  );
}
