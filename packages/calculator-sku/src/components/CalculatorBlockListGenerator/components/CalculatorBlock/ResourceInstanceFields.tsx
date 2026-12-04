import { useCalculatorLayoutType } from '../../../../context';
import { QuantityControl } from '../../../../controls/QuantityControl';
import { useCalculator } from '../../../../hooks';
import { ResourceBlockModel } from '../../../../types';
import { CharacteristicItem } from '../CharacteristicItem';
import { ControlCell } from '../ControlCell';
import styles from './styles.module.scss';
import { hasQuantityControl } from './utils';

type ResourceInstanceFieldsProps = {
  block: ResourceBlockModel;
  actions: Pick<ReturnType<typeof useCalculator>, 'selectValue' | 'setQuantity'>;
  instanceId?: string;
};

/** Характеристики и количество одного инстанса. */
export function ResourceInstanceFields({ block, actions, instanceId }: ResourceInstanceFieldsProps) {
  const { resource } = block;
  const layoutType = useCalculatorLayoutType();

  return (
    <div className={styles.characteristics} data-layout-type={layoutType}>
      {block.characteristics.map(model => (
        <CharacteristicItem
          key={model.characteristic.id}
          {...model}
          onChange={value => actions.selectValue(resource.id, model.characteristic.id, value, instanceId)}
        />
      ))}

      <ControlCell hidden={!hasQuantityControl(block)}>
        <QuantityControl
          resource={resource}
          value={block.quantity}
          options={block.quantityOptions}
          range={block.quantityRange}
          onChange={value => actions.setQuantity(resource.id, value, instanceId)}
        />
      </ControlCell>
    </div>
  );
}
