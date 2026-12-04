import cn from 'classnames';
import { PropsWithChildren } from 'react';

import styles from './styles.module.scss';

type ControlCellProps = PropsWithChildren<{
  /** Занимает всю ширину формы, а не одну колонку. */
  wide?: boolean;
  /** Контрол внутри не рендерится — ячейку прячем, чтобы не занимала место в сетке. */
  hidden?: boolean;
}>;

/** Ячейка сетки контролов ресурса. */
export function ControlCell({ wide, hidden, children }: ControlCellProps) {
  return <div className={cn(styles.control, { [styles.wide]: wide, [styles.hidden]: hidden })}>{children}</div>;
}
