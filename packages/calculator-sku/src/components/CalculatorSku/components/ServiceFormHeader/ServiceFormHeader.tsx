import { useCalculatorSkuContext } from '../../../../context';
import { CartItem } from '../../../../types';
import { parseKeyToDataTest } from '../../../../utils';
import { ConnectButton } from '../ConnectButton';
import { ServiceFormHeaderCounter } from '../ServiceFormHeaderCounter';
import { ServiceFormHeaderPrice } from '../ServiceFormHeaderPrice';
import { ServiceFormHeaderTitle } from '../ServiceFormHeaderTitle';
import styles from './styles.module.scss';

type ServiceFormHeaderProps = {
  /** Открытая позиция расчёта. Без неё шапка рисуется заглушкой. */
  item?: CartItem;
};

/** Шапка формы: иконка и название сервиса, его цена, число копий и «Подключить». */
export function ServiceFormHeader({ item }: ServiceFormHeaderProps) {
  const { isMobile, layoutType } = useCalculatorSkuContext();

  return (
    <div className={styles.header} data-layout-type={layoutType} data-test-id={parseKeyToDataTest('form-header')}>
      <ServiceFormHeaderTitle item={item} />

      <div className={styles.right} data-layout-type={layoutType}>
        <ServiceFormHeaderPrice item={item} />
        <ServiceFormHeaderCounter item={item} />
        {!isMobile && <ConnectButton item={item} />}
      </div>

      {isMobile && <ConnectButton item={item} />}
    </div>
  );
}
