import { Card } from '@snack-uikit/card';
import { useToggleGroup } from '@snack-uikit/toggles';

import { OptionModel } from '../../types';
import styles from './styles.module.scss';

type CarouselCardOptionProps = {
  /** Значение характеристики. */
  option: OptionModel;
};

/** Карточка значения в карусели. */
export function CarouselCardOption({ option }: CarouselCardOptionProps) {
  const { isChecked, handleClick } = useToggleGroup({ value: option.value });

  return (
    <Card outline checked={isChecked} disabled={option.disabled} size='s' className={styles.card} onClick={handleClick}>
      <Card.Header title={option.label} description={option.description} truncate={{ title: 10, description: 20 }} />
    </Card>
  );
}
