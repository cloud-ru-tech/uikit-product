import cn from 'classnames';

import { Avatar } from '@snack-uikit/avatar';
import { Typography } from '@snack-uikit/typography';

import styles from './styles.module.scss';

type UserInfoProps = {
  userName: string;
  lastName: string;
  className?: string;
  menuRow?: boolean;
};

export function UserInfo({ userName, lastName, className, menuRow }: UserInfoProps) {
  const fullName = `${userName} ${lastName}`;

  return (
    <div className={cn(styles.root, className, menuRow && styles.menuRow)}>
      <Avatar name={fullName} size='xs' showTwoSymbols appearance='green' />
      <Typography tag='div' size='s' purpose='body' family='sans' className={styles.text}>
        {fullName}
      </Typography>
    </div>
  );
}
