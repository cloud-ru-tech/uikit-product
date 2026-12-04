import { ReactNode } from 'react';

import { Switch } from '@snack-uikit/toggles';
import { Typography } from '@snack-uikit/typography';

import { ToggleableResourceBlock } from '../ToggleableResourceBlock';
import styles from './styles.module.scss';

type ResourceBlockProps = {
  /** Заголовок блока — название ресурса. */
  title: string;
  /** Включён ли ресурс. */
  active: boolean;
  /** Обязательный ресурс — всегда активен. */
  required: boolean;
  /** Есть ли характеристики со значениями. */
  hasContent: boolean;
  /** Вызывается при включении/выключении ресурса. */
  onActiveChange(active: boolean): void;
  /** Контролы характеристик ресурса. */
  children: ReactNode;
};

/**
 * Обёртка ресурса:
 *  - required            → заголовок + контент;
 *  - optional со значениями → аккордеон со свитчем;
 *  - optional без значений  → карточка с заголовком и свитчем.
 */
export function ResourceBlock({ title, active, required, hasContent, onActiveChange, children }: ResourceBlockProps) {
  if (required) {
    return (
      <div className={styles.requiredBlock}>
        <Typography.SansTitleM className={styles.blockTitle}>{title}</Typography.SansTitleM>
        {children}
      </div>
    );
  }

  if (!hasContent) {
    return (
      <div className={styles.toggleCard}>
        <Typography.SansTitleM className={styles.blockTitle}>{title}</Typography.SansTitleM>
        <Switch size='m' showIcon={false} checked={active} onChange={onActiveChange} />
      </div>
    );
  }

  return (
    <ToggleableResourceBlock title={title} active={active} onActiveChange={onActiveChange}>
      {children}
    </ToggleableResourceBlock>
  );
}
