# Calculator Sku

## Installation
`pnpm add @cloud-ru/uikit-product-calculator-sku`

[Changelog](./CHANGELOG.md)

calculator sku

## Интеграция с BFF

Между фронтом и offering-configurator стоит BFF `calculator-gateway`. Он ходит в конфигуратор
своим сервисным токеном, а наружу отдаёт ответ **один в один**. Фронт запрашивает ручку
**без авторизации**.

### Ручка конфигурации

```
GET https://api.dev.site.sbercloud.dev/calculatorgateway/v1/product-configurations/{cpId}
```

| | |
|---|---|
| Метод | `GET` |
| Авторизация | не нужна |
| Path-параметр | `cpId` — идентификатор калькулятора |
| Query-параметр | `documentGroupIntName` — необязательная группа документов каталога |
| Swagger | [swagger/index.html](https://api.dev.site.sbercloud.dev/calculatorgateway/v1/swagger/index.html) |

Для каждой позиции расчёта `cpId` берётся из её `intName`, группа документов — из
`documentGroupIntName`. Для Advanced и VMWare группа выбирает услугу внутри продукта.
Например:

```text
GET /calculatorgateway/v1/product-configurations/advanced?documentGroupIntName=elastic_cloud_server
```

Без группы запрос остаётся прежним. BFF передаёт её в offering-configurator как
`catalog_document_group_int_name`; фронт отправляет только `documentGroupIntName`.

В стори `Single Service` над калькулятором есть поля `cpId` и `documentGroupIntName`.
Оба применяются по кнопке или Enter; пустая группа убирает query-параметр.
В стори `Advanced` захардкожен каталог из 45 услуг с `intName: 'advanced'` и разными группами.
Конфигурации и цены в ней загружаются с BFF.

### Формат ответа

Ответ приходит в конверте, полезная нагрузка — в `data`:

```json
{
  "success": true,
  "lang": "ru",
  "resultCode": "001",
  "data": {
    "resources": [ /* ресурсы, характеристики, sku_list */ ],
    "rules": [ /* правила связей между атрибутами */ ]
  }
}
```

Конверт разворачивает `getConfigFn`. Он же:

- считает ошибкой `success: false` (бэк отдаёт его и с кодом 200);
- нормализует `action.values_setup` → `action.value_setup`, которое ждёт движок.

На неизвестном `cpId` бэк отвечает по-разному: `200` с пустым `data.resources` либо `500`
с `{"success": false, "resultCode": "01001"}`. Первый случай доедет до «Нет данных для
отображения», второй — до текста ошибки.

### Ручка цены

```
POST https://api.dev.site.sbercloud.dev/calculatorgateway/v1/price-calculator/sku-list
```

| | |
|---|---|
| Метод | `POST` |
| Авторизация | не нужна |
| Тело | `product_instance_id` + `sku_list` |

```json
{
  "product_instance_id": "7c173f4f-064f-40c1-8199-efc7809ae451",
  "sku_list": [{ "resource_spec_code": "eiv.public_ip#rent", "quantity": 1 }]
}
```

`product_instance_id` — это `product_id` ресурса из конфигурации.

В элементе `sku_list` SKU идентифицируется **ровно одним полем**: в proto `resource_spec_code`
и `sku_code` лежат в одном `oneof sku_identifier`, и на двух полях сразу бэк отвечает
`400` с `sku_identifier is already set`. Договорились идентифицировать по `resource_spec_code` —
он приходит на каждом SKU в `sku_list` конфигурации и доезжает до `onChange` в
`SelectedSku.resourceSpecCode`.

`instance_count_min/max/default` задают число независимо настраиваемых инстансов ресурса.
Например, для дисков с диапазоном `1..8` показывается список с кнопкой «Добавить диск»:
у каждого диска свои характеристики и `quantity`. Удаление и добавление ограничены этим диапазоном.

`onChange` возвращает отдельный `SelectedSku` для каждого инстанса: `resourceId` у них общий,
а `instanceId` различается. `instanceCount` каждой позиции равен `1`.
В запросе цены количества одинаковых `resource_spec_code` суммируются с учётом множителей правил
(`quantityMultiplier`) и числа копий сервиса `cart[].quantity` (в `priceFn` приходит как `quantity`).
Например, диски SSD на 10 и 20 для двух копий сервиса дают одну строку SKU с `quantity: 60`.
Цена в ответе — сразу за все копии. Старый `SelectedSku` со счётчиком > 1 по-прежнему поддерживается `getPriceFn`.

Снимки хранят конфигурации в `ResourceSelection.instances`; прежние поля выбора отражают первый инстанс.
Старые снимки без списка разворачиваются в одинаковые независимые инстансы по сохранённому `instanceCount`.

Ноль берётся у ресурса без диапазона количества (`quantity_max` не задан): контрола в форме
у него нет, и `quantity` остаётся равным `quantity_min` — для `vm`, `public_ip`,
`virtual_machine_with_gpu` и `cdns_zone` это ноль. Такой ноль заменяем на `1`: пропущенное
поле или `0` бэк трактует как нулевую цену (proto3). Например, пять инстансов ресурса
с `quantity_min: 0` без контрола количества дают `"quantity": 5`.

Ответ — тот же конверт, цены по периодам в `data`:

```json
{
  "success": true,
  "data": { "hour_price": 0.21, "day_price": 4.98, "month_price": 149.33, "one_time_price": 0 }
}
```

Конверт разворачивает `getPriceFn`, отдавая `Price` (`{ month, day, hour }`).
Пустой `sku_list` бэк считает ошибкой (`02001`), поэтому без активных SKU запрос не уходит —
возвращаются нули.

### CORS: как запускать стори локально

У ручки **вайтлист origin'ов**, в него входят только боевые адреса сайта:

| Origin | `Access-Control-Allow-Origin` |
|---|---|
| `https://dev.site.sbercloud.dev` | есть |
| `https://localhost:6006` (Storybook) | нет |
| `https://cloud-ru-tech.github.io` (собранный Storybook) | нет |

Поэтому из Storybook живые стори не отрисуются, пока не отключить проверку CORS в браузере —
например, профилем Chrome с `--disable-web-security`. На разрешённом origin всё работает как есть.

Ручка не отвечает на preflight (`OPTIONS` → `405`), поэтому запрос должен быть «простым»:
в заголовках допустимы только CORS-safelisted, `Content-Type: application/json` на GET ломает
запрос до отправки. Отсюда единственный `Accept` в `DEFAULT_HEADERS`.

### Использование

```tsx
// адрес BFF по умолчанию
<CalculatorSku cpId='eiv' configFn={getConfigFn()} />

// запрос на текущий origin — если фронт и BFF за общим прокси
<CalculatorSku cpId='eiv' configFn={getConfigFn({ backendHost: '' })} />

// услуга внутри Advanced
<CalculatorSku cpId='advanced' documentGroupIntName='elastic_cloud_server' configFn={getConfigFn()} />
```

Компонент вызывает `configFn` и рисует то, что она вернёт. За ценой ходит приложение —
готовая реализация запроса лежит в `getPriceFn` с теми же параметрами.

## Раскладка

Слева — конфигуратор открытого сервиса: шапка с иконкой, названием, ценой,
числом копий и кнопкой «Подключить», под ней форма по данным `configFn`
и правовая сноска. Справа — расчёт: кнопка «Добавить сервис», корзина уже
добавленных позиций, общая стоимость с переключателем периода и кнопки действий.

Пока в расчёте ничего не выбрано, на месте формы — заглушка: шапка с неактивными
контролами, короткое описание и четыре шага, что делать дальше. Фоновую картинку
для неё можно передать пропом `bgImage`. Для фона и иконок сервисов подходят
HTTPS-ссылки, пути вида `/images/cloud.svg` и растровые изображения в формате
`data:image/png;base64,…` (также JPEG, WebP, GIF и AVIF).

По умолчанию калькулятор показывает русские тексты. Чтобы переключить его на
английский, задайте `lang="en-GB"` в `CalculatorSkuLocaleProvider` из `@cloud-ru/uikit-product-calculator-sku`.
Отдельные подписи можно изменить через `overrideLocales` в разделе `CalculatorSku`,
а правовую сноску целиком — через проп `disclaimer`.

## Цены и корзина

Калькулятор за ценами не ходит. На каждое изменение конфигурации срабатывает
`onChange`, приложение отправляет запрос (`getPriceFn` или свой) и возвращает
результат пропами:

- `price` — цена открытой конфигурации, показывается в шапке формы;
- `cart[].price` — цены позиций расчёта за все копии;
- `totalPrice` — общая стоимость; без неё считается как сумма `cart[].price`.

Степпер копий в шапке `onChange` не вызывает — он сообщает `actions.onQuantityChange`.
На него цену тоже нужно перезапросить: `priceFn({ selected, quantity })`.

`cart` и `selectedId` — тоже пропы: калькулятор не хранит корзину, а сообщает
о намерениях через `actions` (`onServiceAdd`, `onSelect`, `onDelete`,
`onQuantityChange`). Без `cart` компонент работает как одиночный конфигуратор
одного `cpId`.

```tsx
<CalculatorSku
  configFn={getConfigFn()}
  services={services}
  icons={{ EvolutionComputeSVG }}
  cart={cart}
  selectedId={selectedId}
  price={price}
  actions={{
    onServiceAdd: service => addToCart(service),
    onSelect: setSelectedId,
    onDelete: removeFromCart,
    onQuantityChange: (id, quantity) => priceFn({ selected, quantity }).then(setPrice),
  }}
  onChange={selected => priceFn({ selected, quantity }).then(setPrice)}
/>
```

`priceFn` создаётся один раз рядом с `configFn`:

```tsx
const priceFn = getPriceFn();
```

## Состояние конфигураций

Форма позиции живёт ровно столько, сколько позиция открыта: переключились на
другой сервис — она размонтировалась вместе со своим состоянием. Чтобы
настроенное не терялось, снимки складываются в хранилище
([`src/store`](./src/store)) и восстанавливаются при возврате:

- ключ — `cart[].id`, а не `intName`, поэтому две копии одного сервиса
  настраиваются независимо;
- снимок помечен `intName` и `documentGroupIntName`: если позиция сменила сервис или группу, он не подойдёт
  и форма откроется с дефолтом;
- `restoreState` подгоняет снимок под актуальные ресурсы — значения исчезнувших
  характеристик отбрасываются, количества зажимаются в текущие границы,
  а выбор, который больше не собирается в SKU, откатывается к дефолту;
- цены лежат там же: пока переоткрытая позиция ждёт пересчёта от хоста,
  общая стоимость берётся из снимка и не проседает до нуля.

Хранилище не реактивное — снимок читают один раз при монтировании формы.
Подписка на каждое изменение заставляла бы дерево перерисовываться на каждый
клик по характеристике.

Конфигурации от `configFn` тоже кешируются на время сессии, по одному разу
на пару `cpId` + `documentGroupIntName` — иначе каждый возврат к позиции моргал бы загрузкой.

## Меню «Добавить сервис»

Список сервисов приходит пропом `services` — своего запроса за каталогом
компонент не делает:

```ts
type ServiceMenuItem = {
  intName: string;      // он же cpId конфигурации сервиса
  documentGroupIntName?: string; // группа документов внутри продукта
  title: string;
  icon?: string;        // имя иконки или ссылка на изображение
  description?: string;
  freeTier?: boolean;   // добавляется в расчёт только один раз
};
```

При добавлении услуги передавайте её `documentGroupIntName` в `CartItem` вместе с `intName`.
Эта пара различает услуги одного продукта в меню, запросах и сохранённых конфигурациях.

Иконки бэкенд присылает именами, поэтому набор компонентов передаётся пропом
`icons`: тянуть сюда весь `@cloud-ru/uikit-product-icons` пришлось бы целиком.
Ключ ищется как есть и с суффиксом `SVG`, так что подходят оба варианта —
`{ EvolutionCompute: EvolutionComputeSVG }` и `{ EvolutionComputeSVG }`.
Если `icon` начинается с `http`, `data:` или `/`, он рисуется картинкой.
Не найденное имя заменяется иконкой-заглушкой.

[//]: DOCUMENTATION_SECTION_START
[//]: THIS_SECTION_IS_AUTOGENERATED_PLEASE_DONT_EDIT_IT
## CalculatorBlockListGenerator
### Props
| name | type | default value | description |
|------|------|---------------|-------------|
| resources* | `Resource[]` | - | Ресурсы для отрисовки. |
| rules | `AttributeConstraintRule[]` | - | Правила связей между атрибутами ресурсов. |
| onChange | `(selected: SelectedSku[]) => void` | - | Вызывается при изменении выбора и на старте со списком выбранных SKU. |
| initialState | `CalculatorState` | - | Сохранённая конфигурация: с неё начинаем вместо дефолтной. |
| onStateChange | `(state: CalculatorState, selected: SelectedSku[]) => void` | - | Вызывается при изменении конфигурации — чтобы снять снимок. |
## CalculatorSku
### Props
| name | type | default value | description |
|------|------|---------------|-------------|
| configFn* | `ConfigFn` | - | Функция получения данных sku. |
| cpId | `string` | - | Идентификатор конфигурации по умолчанию (`cpId`). Используется, когда `cart` не передан. |
| documentGroupIntName | `string` | - | Группа документов каталога для `cpId`. Используется, когда `cart` не передан. |
| services | `ServiceMenuItem[]` | - | Сервисы для меню «Добавить сервис». |
| cart | `CartItem[]` | - | Позиции расчёта — сервисы с уже выбранными SKU. |
| selectedId | `string` | - | id открытой позиции расчёта. По умолчанию — первая позиция. |
| price | `Partial<Record<PricePeriod, number>>` | - | Цена открытой конфигурации. Приходит от бэкенда в ответ на `onChange`. |
| totalPrice | `Partial<Record<PricePeriod, number>>` | - | Общая стоимость расчёта. По умолчанию — сумма цен позиций. |
| pricePeriod | enum PricePeriod: `"month"`, `"day"`, `"hour"` | - | Период тарификации. Без пропа переключается компонентом. |
| icons | `ServiceIconMap` | - | Карта иконок сервисов: имя из данных → компонент. |
| layoutType | enum LayoutType: `"mobile"`, `"tablet"`, `"desktop"`, `"desktopSmall"` | 'desktop' | Тип устройства. |
| disclaimer | `ReactNode` | - | Текст сноски под формой. |
| bgImage | `string` | - | Картинка на фоне заглушки пустого расчёта. |
| footerPrice | `ReactNode` | - | Node под блоком общей стоимости. |
| actions | `CalculatorSkuActions` | - | Колбеки на действия внутри калькулятора. |
| onChange | `(selected: SelectedSku[]) => void` | - | Вызывается при изменении выбора и на старте со списком выбранных SKU. |
## getConfigFn
`helper` 

Реализация `ConfigFn` поверх BFF calculator-gateway. Запрос без авторизации:
токен для offering-configurator подставляет BFF.

  <CalculatorSku cpId='eiv' configFn={getConfigFn()} />
  <CalculatorSku cpId='eiv' configFn={getConfigFn({ backendHost: '' })} />
## getPriceFn
`helper` 

Реализация `PriceFn` поверх BFF calculator-gateway. Запрос без авторизации:
токен для product-gateway подставляет BFF. Цена приходит сразу за все копии.

  const priceFn = getPriceFn();
  const price = await priceFn({ selected, quantity: cartItem.quantity });
## createCalculationStore
### Props
| name | type | default value | description |
|------|------|---------------|-------------|
## withStoredPrices
Цены позиций: присланная хостом приоритетнее снимка.
### Props
| name | type | default value | description |
|------|------|---------------|-------------|
## getStoredTotalPrice
Общая стоимость расчёта с учётом цен из снимков.
### Props
| name | type | default value | description |
|------|------|---------------|-------------|
## PRICE_PERIOD
Период тарификации, в котором показываем цену.
### Props
| name | type | default value | description |
|------|------|---------------|-------------|


[//]: DOCUMENTATION_SECTION_END
