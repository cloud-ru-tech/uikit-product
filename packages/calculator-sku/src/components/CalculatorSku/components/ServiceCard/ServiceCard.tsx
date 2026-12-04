import { Tag } from '@snack-uikit/tag';
import { Typography } from '@snack-uikit/typography';

import { useCalculatorLocale } from '../../../../locale';
import { ServiceMenuItem } from '../../../../types';
import { parseKeyToDataTest } from '../../../../utils';
import { ServiceIcon } from '../ServiceIcon';
import styles from './styles.module.scss';

type ServiceCardProps = {
  /** Сервис из меню. */
  service: ServiceMenuItem;
};

/** Содержимое карточки сервиса в меню. */
export function ServiceCard({ service }: ServiceCardProps) {
  const { t } = useCalculatorLocale();
  return (
    <div className={styles.cardHeader}>
      <ServiceIcon icon={service.icon} size='s' />

      <div className={styles.cardContent}>
        <Typography.SansTitleS className={styles.cardTitle} data-test-id={parseKeyToDataTest('catalog', 'card-title')}>
          {service.title}
        </Typography.SansTitleS>

        {service.description && (
          <Typography.SansBodyM
            className={styles.cardDescription}
            data-test-id={parseKeyToDataTest('catalog', 'card-description')}
          >
            {service.description}
          </Typography.SansBodyM>
        )}

        {service.freeTier && (
          <div className={styles.cardTag} data-test-id={parseKeyToDataTest('catalog', 'card-tag')}>
            <Tag label={t('freeConfiguration')} appearance='green' />
          </div>
        )}
      </div>
    </div>
  );
}
