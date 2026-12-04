import { PlusSVG, TrashSVG } from '@cloud-ru/uikit-product-icons';
import { ButtonFunction } from '@snack-uikit/button';
import { Typography } from '@snack-uikit/typography';

import { useCalculator } from '../../../../hooks';
import { useCalculatorLocale } from '../../../../locale';
import { ResourceBlockModel } from '../../../../types';
import { hasInstanceList, parseKeyToDataTest } from '../../../../utils';
import { ResourceBlock } from '../ResourceBlock';
import { ResourceInstanceFields } from './ResourceInstanceFields';
import styles from './styles.module.scss';
import { hasBlockContent } from './utils';

type CalculatorBlockProps = {
  /** Модель блока-ресурса. */
  block: ResourceBlockModel;
  /** Действия калькулятора над выбором. */
  actions: Pick<
    ReturnType<typeof useCalculator>,
    'selectValue' | 'setActive' | 'setQuantity' | 'addInstance' | 'removeInstance'
  >;
};

/** Ресурс с отдельными конфигурациями в пределах instance_count_min..instance_count_max. */
export function CalculatorBlock({ block, actions }: CalculatorBlockProps) {
  const { t } = useCalculatorLocale();
  const { resource } = block;
  const instances = block.instances ?? [{ id: resource.id, block }];
  const max = resource.instance_count_max ?? resource.instance_count_min;
  const addLabel =
    resource.int_name === 'storage' || resource.name.toLowerCase() === 'диск' ? t('addDisk') : t('addMore');

  return (
    <ResourceBlock
      title={resource.name}
      active={block.active}
      required={block.required}
      hasContent={hasBlockContent(block)}
      onActiveChange={active => actions.setActive(resource.id, active)}
    >
      {hasInstanceList(resource) ? (
        <div className={styles.instances} data-resource-id={resource.id}>
          {instances.map((instance, index) => (
            <section
              key={instance.id}
              className={styles.instance}
              aria-label={`${resource.name} ${index + 1}`}
              data-instance-id={instance.id}
              data-test-id={parseKeyToDataTest('resource-instance')}
            >
              <div className={styles.instanceHeader}>
                <Typography.SansTitleS>
                  {resource.name} {index + 1}
                </Typography.SansTitleS>
                <ButtonFunction
                  icon={<TrashSVG />}
                  size='s'
                  aria-label={t('removeInstance', { name: resource.name, number: index + 1 })}
                  disabled={instances.length <= resource.instance_count_min}
                  onClick={() => actions.removeInstance(resource.id, instance.id)}
                  data-test-id={parseKeyToDataTest('remove-resource-instance')}
                />
              </div>
              <ResourceInstanceFields block={instance.block} actions={actions} instanceId={instance.id} />
            </section>
          ))}
          <div className={styles.instanceActions}>
            <ButtonFunction
              icon={<PlusSVG />}
              iconPosition='before'
              appearance='primary'
              size='m'
              label={addLabel}
              disabled={instances.length >= max}
              onClick={() => actions.addInstance(resource.id)}
              data-test-id={parseKeyToDataTest('add-resource-instance')}
            />
            <Typography.SansBodyS className={styles.instanceCount}>
              {t('instanceCount', { count: instances.length, max })}
            </Typography.SansBodyS>
          </div>
        </div>
      ) : (
        <ResourceInstanceFields block={instances[0]?.block ?? block} actions={actions} instanceId={instances[0]?.id} />
      )}
    </ResourceBlock>
  );
}
