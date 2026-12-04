import cn from 'classnames';

import { MobileModalCustom } from '@cloud-ru/uikit-product-mobile-modal';
import { Card } from '@snack-uikit/card';
import { ModalCustom } from '@snack-uikit/modal';
import { Tooltip } from '@snack-uikit/tooltip';

import { useCalculatorSkuContext } from '../../../../context';
import { useCalculatorLocale } from '../../../../locale';
import { ServiceMenuItem } from '../../../../types';
import { parseKeyToDataTest } from '../../../../utils';
import { configurationKey } from '../../../../utils/configurationKey';
import { ServiceCard } from '../ServiceCard';
import styles from './styles.module.scss';

/** Меню «Добавить сервис»: плитка сервисов, пришедших пропом `services`. */
export function ServiceCatalog() {
  const { t } = useCalculatorLocale();
  const {
    services,
    cart,
    isMobile,
    layoutType,
    catalogOpen,
    setCatalogOpen,
    actions: { onServiceAdd },
  } = useCalculatorSkuContext();

  const AdaptiveModal = isMobile ? MobileModalCustom : ModalCustom;

  const handleServiceClick = (service: ServiceMenuItem) => {
    onServiceAdd?.(service);
    setCatalogOpen(false);
  };

  const isAdded = (service: ServiceMenuItem) =>
    Boolean(service.freeTier) &&
    cart.some(
      ({ intName, documentGroupIntName }) =>
        configurationKey(intName, documentGroupIntName) ===
        configurationKey(service.intName, service.documentGroupIntName),
    );

  return (
    <AdaptiveModal
      open={catalogOpen}
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      size='l'
      onClose={() => setCatalogOpen(false)}
      className={cn({ [styles.modal]: !isMobile })}
      data-test-id={parseKeyToDataTest('catalog')}
    >
      <AdaptiveModal.Header title={t('catalog')} />

      <AdaptiveModal.Body
        content={
          <div className={styles.content} data-layout-type={layoutType}>
            {services.length === 0 && <div className={styles.empty}>{t('emptyCatalog')}</div>}

            {services.map(service => {
              const added = isAdded(service);

              return (
                <Tooltip
                  key={configurationKey(service.intName, service.documentGroupIntName)}
                  open={added ? undefined : false}
                  tip={t('freeTierTip')}
                >
                  <Card
                    className={styles.card}
                    size={isMobile ? 's' : 'm'}
                    outline
                    disabled={added}
                    onClick={added ? undefined : () => handleServiceClick(service)}
                    promoBadge={added ? { text: t('added'), appearance: 'green' } : undefined}
                    header={<ServiceCard service={service} />}
                    data-test-id={parseKeyToDataTest('catalog', 'card')}
                  />
                </Tooltip>
              );
            })}
          </div>
        }
      />
    </AdaptiveModal>
  );
}
