import { createContext } from 'react';

import { Resource, Rule } from '../types';

export type ContentContextType = {
  /** Калькулятор, которому принадлежат текущие `resources`. */
  cpId: string | null;
  /** Ресурсы для отрисовки. */
  resources: Resource[];
  /** Правила связей между атрибутами ресурсов. */
  rules: Rule[];
  /** Идёт загрузка конфигурации. */
  loading: boolean;
  /** Ошибка загрузки. */
  error: Error | null;
};

export const ContentContext = createContext<ContentContextType>({
  cpId: null,
  resources: [],
  rules: [],
  loading: true,
  error: null,
});
