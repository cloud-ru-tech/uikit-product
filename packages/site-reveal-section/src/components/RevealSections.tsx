'use client';

import { Children, Fragment, isValidElement, PropsWithChildren, ReactNode } from 'react';

import { RevealAnimationOptions, RevealSectionProps } from '../types';
import { RevealSection } from './RevealSection';

/** Настройки группы секций с общей конфигурацией анимации и выборочным пропуском элементов. */
export type RevealSectionsProps = PropsWithChildren<
  RevealAnimationOptions &
    Pick<RevealSectionProps, 'className' | 'style'> & {
      /**
       * Показывает первый элемент без анимации и дополнительной обёртки после обработки children через Children.toArray.
       * @default true
       */
      skipFirst?: boolean;
      /**
       * Показывает элемент без анимации и дополнительной обёртки, если функция возвращает true.
       * Получает дочерний элемент и его индекс с 0 после обработки children через Children.toArray.
       * null, undefined и логические значения не учитываются в индексах; содержимое фрагментов не раскрывается.
       */
      shouldSkip?: (child: ReactNode, index: number) => boolean;
    }
>;

/** Анимирует каждый дочерний элемент отдельно, без общего DOM-контейнера. */
export function RevealSections({ children, skipFirst = true, shouldSkip, ...revealProps }: RevealSectionsProps) {
  return (
    <>
      {Children.toArray(children).map((child, index) => {
        const key = isValidElement(child) ? child.key : index;

        if ((skipFirst && index === 0) || shouldSkip?.(child, index)) {
          return <Fragment key={key}>{child}</Fragment>;
        }

        return (
          <RevealSection key={key} {...revealProps}>
            {child}
          </RevealSection>
        );
      })}
    </>
  );
}
