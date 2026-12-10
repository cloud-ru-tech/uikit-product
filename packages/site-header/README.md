# Siteheader

## Installation
`npm i @cloud-ru/uikit-product-site-header`

[Changelog](./CHANGELOG.md)

SiteHeader

## Управляемая видимость

По умолчанию `SiteHeaderBasic` сам скрывается при прокрутке вниз и появляется при прокрутке вверх.
Передайте `visible`, чтобы управлять видимостью извне — например, скрывать хедер при переходах по якорям
и согласовывать его положение с навигацией страницы. При заданном `visible` внутренняя реакция на прокрутку отключается.

```tsx
<SiteHeaderBasic {...props} visible={showHeader} />
```

## Пункты меню профиля

Передайте массив `items` в `UserDetailsDropdown` или `UserDetailsInline`. Каждый пункт
имеет тип `BaseItemProps` из `@snack-uikit/list`. Порядок пунктов задаёт массив.
Выпадающее меню закрывается при выборе пункта. Пропс `counter` у `UserDetailsDropdown`
задаёт число на кнопке профиля независимо от содержимого списка.

```tsx
const items = [
  { id: 'history', content: { option: 'История заявок' }, onClick: openHistory },
  { id: 'bookmarks', content: { option: 'Закладки' }, onClick: openBookmarks },
];

<UserDetailsDropdown items={items} counter={count} userName={firstName} lastName={lastName} onClickExit={logout} />
<UserDetailsInline items={items} />
```
