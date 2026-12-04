import { Divider } from '@snack-uikit/divider';

import { useCalculatorSkuContext } from '../../../../context';
import { SelectedSku } from '../../../../types';
import { parseKeyToDataTest } from '../../../../utils';
import { ServiceFormBody } from '../ServiceFormBody';
import { ServiceFormHeader } from '../ServiceFormHeader';
import { Welcome } from '../Welcome';
import styles from './styles.module.scss';

type ServiceFormProps = {
  /** Вызывается при изменении выбора и на старте со списком выбранных SKU. */
  onChange?(selected: SelectedSku[]): void;
};

/** Левая колонка: шапка сервиса и его конфигуратор. */
export function ServiceForm({ onChange }: ServiceFormProps) {
  const { selectedItem, layoutType } = useCalculatorSkuContext();

  return (
    <div className={styles.service} data-layout-type={layoutType} data-test-id={parseKeyToDataTest('form')}>
      <ServiceFormHeader item={selectedItem ?? undefined} />

      <Divider />

      {selectedItem ? <ServiceFormBody item={selectedItem} onChange={onChange} /> : <Welcome />}
    </div>
  );
}
