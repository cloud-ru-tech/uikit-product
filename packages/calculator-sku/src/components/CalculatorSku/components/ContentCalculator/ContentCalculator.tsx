import { useContext } from 'react';

import { ContentContext } from '../../../../context';
import { useCalculatorLocale } from '../../../../locale';
import { CalculatorState, SelectedSku } from '../../../../types';
import { CalculatorBlockListGenerator } from '../../../CalculatorBlockListGenerator';

type ContentCalculatorProps = {
  /** Вызывается при изменении выбора и на старте со списком выбранных SKU. */
  onChange?(selected: SelectedSku[]): void;
  /** Сохранённая конфигурация: с неё начинаем вместо дефолтной. */
  initialState?: CalculatorState;
  /** Вызывается при изменении конфигурации — чтобы снять снимок. */
  onStateChange?(state: CalculatorState, selected: SelectedSku[]): void;
};

export function ContentCalculator({ onChange, initialState, onStateChange }: ContentCalculatorProps) {
  const { t } = useCalculatorLocale();
  const { resources, rules, loading, error } = useContext(ContentContext);

  if (loading) return <div>{t('loading')}</div>;
  if (error) return <div>{t('loadError', { message: error.message || error.name })}</div>;
  if (resources.length === 0) return <div>{t('empty')}</div>;

  return (
    <CalculatorBlockListGenerator
      resources={resources}
      rules={rules}
      onChange={onChange}
      initialState={initialState}
      onStateChange={onStateChange}
    />
  );
}
