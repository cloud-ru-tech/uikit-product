/** Значение как число. Пустая строка и не-числа — undefined. */
function parseNumeric(value: string): number | undefined {
  const numeric = Number(value);
  return value.trim() !== '' && !Number.isNaN(numeric) ? numeric : undefined;
}

function compareNumericValues(a: string, b: string): number | undefined {
  const na = parseNumeric(a);
  const nb = parseNumeric(b);
  if (na !== undefined && nb !== undefined) return na - nb;
  if (na !== undefined) return -1;
  if (nb !== undefined) return 1;
  return undefined;
}

/** Порядок технических значений при подборе SKU. */
export function compareValues(a: string, b: string): number {
  return compareNumericValues(a, b) ?? a.localeCompare(b);
}

const labelCollator = new Intl.Collator('ru', { numeric: true, sensitivity: 'base' });

/** Числовые подписи могут содержать десятичную запятую. В названиях сравниваем группы цифр. */
export function compareOptionLabels(a: string, b: string): number {
  return compareNumericValues(a.replace(',', '.'), b.replace(',', '.')) ?? labelCollator.compare(a, b);
}
