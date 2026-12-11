import type { ReactNode } from 'react';

import styles from './styles.module.scss';

type HeroActionRowProps = {
  action?: ReactNode;
  children: ReactNode;
};

export function HeroActionRow({ action, children }: HeroActionRowProps) {
  if (!action) {
    return <>{children}</>;
  }

  return (
    <div className={styles.row}>
      <div className={styles.content}>{children}</div>
      {action}
    </div>
  );
}
