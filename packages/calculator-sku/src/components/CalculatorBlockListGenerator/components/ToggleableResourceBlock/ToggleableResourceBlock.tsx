import { ReactNode, useEffect, useRef, useState } from 'react';

import { MobileAccordionPrimary } from '@cloud-ru/uikit-product-mobile-accordion';
import { Divider } from '@snack-uikit/divider';
import { Switch } from '@snack-uikit/toggles';

import { BLOCK_ID } from './constants';
import styles from './styles.module.scss';

type ToggleableResourceBlockProps = {
  /** Заголовок блока — название ресурса. */
  title: string;
  /** Включён ли ресурс. */
  active: boolean;
  /** Вызывается при включении/выключении ресурса. */
  onActiveChange(active: boolean): void;
  /** Контролы характеристик ресурса. */
  children: ReactNode;
};

/** Необязательный ресурс со значениями: аккордеон со свитчем, при включении раскрывается. */
export function ToggleableResourceBlock({ title, active, onActiveChange, children }: ToggleableResourceBlockProps) {
  const [expanded, setExpanded] = useState<string | undefined>(() => (active ? BLOCK_ID : undefined));
  const previousActive = useRef(active);

  useEffect(() => {
    if (!previousActive.current && active) {
      setExpanded(BLOCK_ID);
    }
    previousActive.current = active;
  }, [active]);

  return (
    <MobileAccordionPrimary selectionMode='single' expanded={expanded} onExpandedChange={setExpanded}>
      <MobileAccordionPrimary.CollapseBlock
        outline
        id={BLOCK_ID}
        header={<MobileAccordionPrimary.CollapseBlockHeader title={title} />}
        actions={
          <Switch
            size='m'
            showIcon={false}
            checked={active}
            onChange={checked => {
              onActiveChange(checked);
              if (checked) {
                setExpanded(BLOCK_ID);
              }
            }}
          />
        }
      >
        <div className={styles.collapseContent}>
          <Divider />
          {children}
        </div>
      </MobileAccordionPrimary.CollapseBlock>
    </MobileAccordionPrimary>
  );
}
