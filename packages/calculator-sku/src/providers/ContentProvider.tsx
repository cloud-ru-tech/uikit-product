import { PropsWithChildren, useEffect, useMemo, useRef, useState } from 'react';

import { ContentContext, ContentContextType } from '../context/ContentContext';
import { CalculatorResponse, ConfigFn, Resource, Rule } from '../types';
import { configurationKey } from '../utils/configurationKey';

type ContentProviderProps = PropsWithChildren<{
  /** Функция получения данных sku. */
  configFn: ConfigFn;
  /** Идентификатор калькулятора. */
  cpId: string;
  /** Группа документов каталога внутри продукта. */
  documentGroupIntName?: string;
}>;

type LoadedConfig = {
  key: string;
  resources: Resource[];
  rules: Rule[];
};

const EMPTY_RESOURCES: Resource[] = [];
const EMPTY_RULES: Rule[] = [];

/** Контекст, пока конфигурация для текущего `cpId` не загружена. */
const LOADING_CONTENT: ContentContextType = {
  cpId: null,
  resources: EMPTY_RESOURCES,
  rules: EMPTY_RULES,
  loading: true,
  error: null,
};

function toLoadedConfig(key: string, response?: CalculatorResponse): LoadedConfig {
  return {
    key,
    resources: response?.resources ?? EMPTY_RESOURCES,
    rules: response?.rules ?? EMPTY_RULES,
  };
}

function toError(e: unknown): Error {
  return e instanceof Error ? e : new Error(String(e));
}

export function ContentProvider({ children, configFn, cpId, documentGroupIntName }: ContentProviderProps) {
  const [loaded, setLoaded] = useState<LoadedConfig | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const cacheRef = useRef(new Map<string, LoadedConfig>());
  const key = configurationKey(cpId, documentGroupIntName);

  useEffect(() => {
    const cached = cacheRef.current.get(key);

    setError(null);

    if (cached) {
      setLoaded(cached);

      return;
    }

    let cancelled = false;

    configFn({ cpId, documentGroupIntName })
      .then(response => {
        if (cancelled) return;

        const next = toLoadedConfig(key, response);
        cacheRef.current.set(key, next);
        setLoaded(next);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setLoaded(toLoadedConfig(key));
        setError(toError(e));
      });

    return () => {
      cancelled = true;
    };
  }, [configFn, cpId, documentGroupIntName, key]);

  const value = useMemo<ContentContextType>(() => {
    if (loaded?.key !== key) return LOADING_CONTENT;

    return { cpId, resources: loaded.resources, rules: loaded.rules, loading: false, error };
  }, [cpId, error, loaded, key]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}
