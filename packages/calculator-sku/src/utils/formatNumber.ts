const numberFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });

/** Цена в человекочитаемом виде: `1 234,56`. */
export function formatNumber(value = 0) {
  return numberFormat.format(value);
}
