/** Идентификатор конфигурации: продукт и необязательная группа документов. */
export function configurationKey(cpId: string, documentGroupIntName?: string): string {
  return JSON.stringify([cpId, documentGroupIntName || null]);
}
