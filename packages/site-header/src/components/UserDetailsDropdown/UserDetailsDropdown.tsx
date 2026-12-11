import { useState } from 'react';

import { UserSVG } from '@cloud-ru/uikit-product-icons';
import { Avatar } from '@snack-uikit/avatar';
import { ButtonSimple } from '@snack-uikit/button';
import { Counter } from '@snack-uikit/counter';
import { Dropdown } from '@snack-uikit/dropdown';

import { UserDetailsInline } from '../UserDetailsInline';
import { EMPTY_ITEMS } from '../UserDetailsInline/constants';
import type { UserDetailsProps } from '../UserDetailsInline/types';
import { getUserProfile } from '../UserDetailsInline/utils';
import styles from './styles.module.scss';

export type UserDetailsDropdownProps = UserDetailsProps & {
  /** Число на кнопке профиля. При нуле счётчик скрыт. */
  counter?: number;
  /** Получает true при открытии меню и false при закрытии. */
  onClickDropdownContent?(open: boolean): void;
};

export function UserDetailsDropdown(props: UserDetailsDropdownProps) {
  const { items, emptyContent, counter = 0, onClickDropdownContent } = props;
  const profile = getUserProfile(props);

  const [open, setOpen] = useState(false);

  const hasMenuContent = Boolean(items?.length || emptyContent);

  if (!profile && !hasMenuContent) {
    return null;
  }

  function handleOpenChange(value: boolean) {
    setOpen(value);
    onClickDropdownContent?.(value);
  }

  return (
    <Dropdown
      className={hasMenuContent && profile ? styles.profilePopup : undefined}
      offset={hasMenuContent && profile ? 4 : 8}
      placement='bottom-end'
      open={open}
      onOpenChange={handleOpenChange}
      content={
        <div className={styles.wrapper} data-menu={hasMenuContent || undefined}>
          <UserDetailsInline
            {...props}
            className={hasMenuContent ? undefined : styles.container}
            withDivider
            items={
              items?.map(item => ({
                ...item,
                onClick(event) {
                  handleOpenChange(false);
                  item.onClick?.(event);
                },
              })) ?? EMPTY_ITEMS
            }
          />
        </div>
      }
    >
      <ButtonSimple
        size='s'
        appearance='neutral'
        aria-label='Меню пользователя'
        aria-expanded={open}
        icon={
          <span className={styles.triggerIcon} data-guest={!profile || undefined}>
            {profile ? (
              <Avatar name={`${profile.userName} ${profile.lastName}`} size='s' showTwoSymbols appearance='green' />
            ) : (
              <UserSVG size={24} />
            )}
            {counter > 0 && <Counter className={styles.counter} value={counter} appearance='neutral' size='s' />}
          </span>
        }
      />
    </Dropdown>
  );
}
