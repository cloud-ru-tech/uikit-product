/** Конверт ответа calculator-gateway: данные лежат в `data`. */
export type ResponseEnvelope<T> = {
  success?: boolean;
  lang?: string;
  resultCode?: string;
  data?: T;
};

function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null;
}

/** Падает, если бэк ответил `success: false`. */
export function assertSuccess(raw: ResponseEnvelope<unknown> | null, label: string): void {
  if (raw?.success === false) {
    throw new Error(`${label}: request failed with resultCode ${raw.resultCode ?? 'unknown'}`);
  }
}

/** Запрос JSON с проверкой HTTP-статуса и `success` в конверте. */
export async function requestJson<T>(url: string, init: RequestInit, label: string): Promise<ResponseEnvelope<T>> {
  const res = await fetch(url, init);

  if (!res.ok) throw new Error(`${label}: request failed with status ${res.status}`);

  const raw = (await res.json()) as ResponseEnvelope<T>;
  assertSuccess(raw, label);

  return raw;
}

/** Разворачивает конверт `{ success, resultCode, data }`. Ответ без обёртки тоже принимаем. */
export function unwrapEnvelope<T extends object>(raw: unknown): Partial<T> | undefined {
  if (!isObject(raw)) return undefined;

  const payload = 'data' in raw ? (raw as ResponseEnvelope<T>).data : raw;

  return isObject(payload) ? (payload as Partial<T>) : undefined;
}
