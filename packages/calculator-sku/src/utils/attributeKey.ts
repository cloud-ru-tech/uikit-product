/**
 * Ключи атрибутов ресурса для `RuleConstraintMap`.
 *
 * Правила ссылаются на атрибут по `int_name` (`resource_int_name` + `characteristic_int_name`
 * или `ATTRIBUTE_KIND_QUANTITY`), а state и модель отрисовки работают по `id`. `getRuleConstraints`
 * один раз переводит атрибут из правила в строковый ключ и кладёт под ним ограничение
 * (value / enum / range). Дальше ограничение достаётся по ключу без повторного поиска по `int_name`:
 *  - `applyRules` подгоняет значения state под ограничения;
 *  - `getBlockModel` помечает запрещённые опции `disabled`;
 *  - `getQuantityDomain` собирает значения quantity одного ресурса из conditions правил.
 * Несколько правил на один атрибут дают один ключ — их ограничения пересекаются в `mergeConstraints`.
 */

/**
 * Ключ характеристики ресурса: «resourceId:characteristicId».
 * `resourceId` нужен, потому что ограничение действует на характеристику конкретного ресурса.
 */
export function characteristicKey(resourceId: string, characteristicId: string): string {
  return `${resourceId}:${characteristicId}`;
}

/**
 * Ключ quantity ресурса: «resourceId:#quantity».
 * Quantity — атрибут ресурса, а не характеристика, `characteristicId` у него нет. Суффикс `#quantity`
 * отделяет его от ключей характеристик в той же карте: id характеристик — UUID, `#` в них не бывает.
 */
export function quantityKey(resourceId: string): string {
  return `${resourceId}:#quantity`;
}
