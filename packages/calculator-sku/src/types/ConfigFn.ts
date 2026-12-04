import { CalculatorResponse } from './Calculator';

export type ConfigFnProps = {
  /** Идентификатор калькулятора (`cpId`). */
  cpId: string;
  /** Группа документов каталога внутри продукта (Advanced, VMWare). */
  documentGroupIntName?: string;
};

/** Ответ configure API: ресурсы и правила. */
export type ConfigFnResponse = CalculatorResponse | undefined;

/**
 * Функция получения данных sku по идентификатору калькулятора.
 * Готовая реализация поверх BFF — `getConfigFn`.
 */
export type ConfigFn = (props: ConfigFnProps) => Promise<ConfigFnResponse>;
