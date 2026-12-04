import { useCalculatorSkuContext } from '../../../../context';
import { CalculatorState, CartItem, SelectedSku } from '../../../../types';
import { configurationKey } from '../../../../utils/configurationKey';
import { ContentCalculator } from '../ContentCalculator';
import styles from './styles.module.scss';

type ServiceFormBodyProps = {
  /** Открытая позиция расчёта. */
  item: CartItem;
  /** Вызывается при изменении выбора и на старте со списком выбранных SKU. */
  onChange?(selected: SelectedSku[]): void;
};

/** Конфигуратор открытой позиции: восстанавливает её снимок и сохраняет изменения. */
export function ServiceFormBody({ item, onChange }: ServiceFormBodyProps) {
  const { setSelected, store, layoutType } = useCalculatorSkuContext();

  const handleChange = (selected: SelectedSku[]) => {
    setSelected(selected);
    onChange?.(selected);
  };

  const handleStateChange = (state: CalculatorState, selected: SelectedSku[]) => {
    store.write(item.id, item.intName, state, selected, item.documentGroupIntName);
  };

  return (
    <div className={styles.body} data-layout-type={layoutType}>
      <ContentCalculator
        key={JSON.stringify([item.id, configurationKey(item.intName, item.documentGroupIntName)])}
        initialState={store.read(item.id, item.intName, item.documentGroupIntName)?.state}
        onChange={handleChange}
        onStateChange={handleStateChange}
      />
    </div>
  );
}
