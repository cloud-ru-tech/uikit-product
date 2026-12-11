import cn from 'classnames';

import { ExitSVG } from '@cloud-ru/uikit-product-icons';
import { ButtonFunction } from '@snack-uikit/button';
import { Divider } from '@snack-uikit/divider';
import { BaseItemProps, ItemProps, List } from '@snack-uikit/list';

import { UserInfo } from '../../helperComponents/UserInfo';
import { EMPTY_ITEMS } from './constants';
import styles from './styles.module.scss';
import type { UserDetailsProps } from './types';
import { getUserProfile } from './utils';

export type UserDetailsInlineProps = UserDetailsProps & {
  /** CSS-класс контейнера меню. */
  className?: string;
  /** Показать разделитель перед выходом из аккаунта. */
  withDivider?: boolean;
};

function getExitItem(onClick: () => void, withDivider?: boolean): ItemProps {
  const exitItem: BaseItemProps = {
    beforeContent: <ExitSVG size={24} />,
    content: { option: 'Выйти из аккаунта', className: styles.accountLabel },
    onClick,
  };

  return withDivider ? { type: 'group', divider: true, items: [exitItem] } : exitItem;
}

export function UserDetailsInline(props: UserDetailsInlineProps) {
  const { items = EMPTY_ITEMS, emptyContent, footer, withDivider, className } = props;
  const profile = getUserProfile(props);

  if (items.length > 0 || emptyContent) {
    const exitItem = profile && getExitItem(profile.onClickExit, withDivider);
    const menuItems = exitItem ? [...items, exitItem] : items;

    return (
      <div className={cn(styles.profileMenu, className)}>
        {profile && <UserInfo userName={profile.userName} lastName={profile.lastName} menuRow />}
        {!items.length && emptyContent}
        {menuItems.length > 0 && <List size='s' items={menuItems} />}
        {footer}
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <div className={cn(styles.userAuthContent, className)}>
      <UserInfo userName={profile.userName} lastName={profile.lastName} />
      {withDivider && <Divider />}
      <ButtonFunction
        label='Выйти из аккаунта'
        size='xs'
        appearance='neutral'
        icon={<ExitSVG size={24} />}
        iconPosition='before'
        onClick={profile.onClickExit}
      />
    </div>
  );
}
