import { Fragment } from 'react';

import { Divider } from '@snack-uikit/divider';

import { useCalculator } from '../../hooks';
import { CalculatorState, Resource, Rule, SelectedSku } from '../../types';
import { CalculatorBlock } from './components/CalculatorBlock';
import styles from './styles.module.scss';
import { needsDivider } from './utils';

export type CalculatorBlockListGeneratorProps = {
  /** Ресурсы для отрисовки. */
  resources: Resource[];
  /** Правила связей между атрибутами ресурсов. */
  rules?: Rule[];
  /** Вызывается при изменении выбора и на старте со списком выбранных SKU. */
  onChange?(selected: SelectedSku[]): void;
  /** Сохранённая конфигурация: с неё начинаем вместо дефолтной. */
  initialState?: CalculatorState;
  /** Вызывается при изменении конфигурации — чтобы снять снимок. */
  onStateChange?(state: CalculatorState, selected: SelectedSku[]): void;
};

export function CalculatorBlockListGenerator({
  resources,
  rules,
  onChange,
  initialState,
  onStateChange,
}: CalculatorBlockListGeneratorProps) {
  const { blocks, ...actions } = useCalculator(resources, {
    rules,
    onChange,
    initialState,
    onStateChange,
  });

  return (
    <div className={styles.resourceList}>
      {blocks.map((block, index) => (
        <Fragment key={block.resource.id}>
          {needsDivider(blocks, index) && <Divider />}

          <CalculatorBlock block={block} actions={actions} />
        </Fragment>
      ))}
    </div>
  );
}
