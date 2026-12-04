import { useCalculatorSkuContext } from '../../../../context';
import { SelectedSku } from '../../../../types';
import { parseKeyToDataTest } from '../../../../utils';
import { Calculation } from '../Calculation';
import { Disclaimer } from '../Disclaimer';
import { ServiceCatalog } from '../ServiceCatalog';
import { ServiceForm } from '../ServiceForm';
import styles from './styles.module.scss';

type CalculatorSkuLayoutProps = {
  /** Вызывается при изменении выбора и на старте со списком выбранных SKU. */
  onChange?(selected: SelectedSku[]): void;
};

/** Раскладка: слева конфигуратор сервиса, справа расчёт. */
export function CalculatorSkuLayout({ onChange }: CalculatorSkuLayoutProps) {
  const { layoutType } = useCalculatorSkuContext();

  return (
    <div className={styles.calculator} data-layout-type={layoutType} data-test-id={parseKeyToDataTest('root')}>
      <div className={styles.form}>
        <ServiceForm onChange={onChange} />

        <Disclaimer />
      </div>

      <Calculation className={styles.calculation} />

      <ServiceCatalog />
    </div>
  );
}
