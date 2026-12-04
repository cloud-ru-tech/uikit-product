import { CalculatorState, Price, SelectedSku } from '../types';

/** Снимок конфигурации одной позиции расчёта. */
export type CalculationEntry = {
  /** Внутреннее имя сервиса на момент снимка. */
  intName: string;
  /** Группа документов каталога на момент снимка. */
  documentGroupIntName?: string;
  /** Состояние выбора по ресурсам. */
  state: CalculatorState;
  /** Выбранные SKU на момент снимка. */
  selected: SelectedSku[];
  /** Последняя известная цена позиции. */
  price?: Price;
};

/** Снимки конфигураций по id позиций расчёта. */
export type CalculationSnapshots = Record<string, CalculationEntry>;
