import { CalculatorResponse, ConfigFn, Rule } from '../types';
import { DEFAULT_BACKEND_HOST, DEFAULT_HEADERS, PRODUCT_CONFIGURATIONS_PATH } from './constants';
import { assertSuccess, ResponseEnvelope, unwrapEnvelope } from './request';

/** Приводит правила к внутренней модели: бэк отдаёт `values_setup`, движок ждёт `value_setup`. */
function normalizeRules(rules: unknown): Rule[] {
  if (!Array.isArray(rules)) return [];

  return rules.map(rule => ({
    conditions: rule?.conditions ?? [],
    actions: (rule?.actions ?? []).map((action: Record<string, unknown>) => ({
      resource_attribute: action.resource_attribute,
      value_setup: action.value_setup ?? action.values_setup,
    })),
  })) as Rule[];
}

type GetConfigFnParams = {
  /** Базовый адрес BFF (без хвостового слэша). Пустая строка — запрос на текущий origin. */
  backendHost?: string;
  /** Дополнительные/переопределяющие заголовки запроса. */
  headers?: HeadersInit;
};

/** Конфигурация из ответа — в конверте или без него. */
function normalizeResponse(raw: unknown): CalculatorResponse | undefined {
  const payload = unwrapEnvelope<CalculatorResponse>(raw);

  if (!payload) return undefined;

  return {
    resources: payload.resources ?? [],
    rules: normalizeRules((payload as { rules?: unknown }).rules),
  };
}

/**
 * Реализация `ConfigFn` поверх BFF calculator-gateway. Запрос без авторизации:
 * токен для offering-configurator подставляет BFF.
 *
 *   <CalculatorSku cpId='eiv' configFn={getConfigFn()} />
 *   <CalculatorSku cpId='eiv' configFn={getConfigFn({ backendHost: '' })} />
 *
 * @function helper
 */
export function getConfigFn(params: GetConfigFnParams = {}): ConfigFn {
  const { backendHost = DEFAULT_BACKEND_HOST, headers } = params;

  return async function configFn({ cpId, documentGroupIntName }) {
    if (!cpId) return undefined;

    const query = documentGroupIntName ? `?${new URLSearchParams({ documentGroupIntName }).toString()}` : '';
    const url = `${backendHost}${PRODUCT_CONFIGURATIONS_PATH}/${encodeURIComponent(cpId)}${query}`;

    const res = await fetch(url, {
      method: 'GET',
      headers: { ...DEFAULT_HEADERS, ...headers },
    });

    if (!res.ok) throw new Error(`getConfigFn: request failed with status ${res.status}`);

    const raw = (await res.json()) as ResponseEnvelope<CalculatorResponse>;

    assertSuccess(raw, 'getConfigFn');

    return normalizeResponse(raw);
  };
}
