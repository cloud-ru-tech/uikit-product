/** Подпись границы шкалы: разряды через неразрывный пробел (4 096). */
export function formatBound(value: number): string {
  return value.toLocaleString('ru-RU');
}
