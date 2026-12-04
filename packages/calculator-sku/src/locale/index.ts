import { createLocaleContext } from '@snack-uikit/locale';

import { en_GB } from './en_GB';
import { ru_RU } from './ru_RU';

const { LocaleProvider: CalculatorSkuLocaleProvider, useLocale } = createLocaleContext({
  defaultLanguage: 'ru-RU',
  extendedDictionary: {
    'ru-RU': { CalculatorSku: ru_RU },
    'en-GB': { CalculatorSku: en_GB },
  },
});

export { CalculatorSkuLocaleProvider };

export function useCalculatorLocale() {
  return useLocale('CalculatorSku');
}
