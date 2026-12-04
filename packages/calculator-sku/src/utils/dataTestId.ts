/** Префикс всех `data-test-id` калькулятора. */
export const CALCULATOR_SKU_DATA_TEST_ID = 'calculator-sku';

/** `data-test-id` вида `calculator-sku-price-summary-footer`. */
export function parseKeyToDataTest(component: string, value?: string) {
  if (!value) {
    return `${CALCULATOR_SKU_DATA_TEST_ID}-${component}`;
  }

  const parsed = value
    .replace(/\./g, '-')
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase();

  return `${CALCULATOR_SKU_DATA_TEST_ID}-${component}-${parsed}`;
}
