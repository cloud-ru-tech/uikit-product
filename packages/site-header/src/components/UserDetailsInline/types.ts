import type { ReactNode } from 'react';

import type { BaseItemProps } from '@snack-uikit/list';

export type UserProfile = {
  /** Имя пользователя для строки профиля и аватара. */
  userName: string;
  /** Фамилия пользователя для строки профиля и аватара. */
  lastName: string;
  /** Обработчик выбора пункта «Выйти из аккаунта». */
  onClickExit(): void;
};

type MenuItems = {
  /** Пункты приложения в порядке отображения. У пользователя за ними следует выход из аккаунта. */
  items: BaseItemProps[];
};

export type UserDetailsProps = (MenuItems | (UserProfile & Partial<MenuItems>)) & {
  /** Содержимое вместо пустого списка пунктов. */
  emptyContent?: ReactNode;
  /** Подсказка под списком или его пустым состоянием. */
  footer?: ReactNode;
};
