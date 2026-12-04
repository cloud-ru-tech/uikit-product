import { PlusSVG } from '@cloud-ru/uikit-product-icons';
import { ButtonFilled } from '@snack-uikit/button';
import { Typography } from '@snack-uikit/typography';

import { useCalculatorSkuContext } from '../../../../context';
import { useCalculatorLocale } from '../../../../locale';
import { parseKeyToDataTest } from '../../../../utils';
import { isImageUrl } from '../../../../utils/imageUrl';
import { WELCOME_STEP_KEYS } from './constants';
import styles from './styles.module.scss';

/** Заглушка формы, пока в расчёте ничего не выбрано. */
export function Welcome() {
  const { t } = useCalculatorLocale();
  const {
    isMobile,
    layoutType,
    bgImage,
    setCatalogOpen,
    actions: { onCatalogOpen },
  } = useCalculatorSkuContext();

  const handleCatalogOpen = () => {
    onCatalogOpen?.();
    setCatalogOpen(true);
  };

  return (
    <div className={styles.welcome} data-layout-type={layoutType} data-test-id={parseKeyToDataTest('welcome')}>
      <div className={styles.welcomeHeadings}>
        <Typography.SansBodyM className={styles.caption} data-test-id={parseKeyToDataTest('welcome', 'desc')}>
          {t('welcomeDescription')}
        </Typography.SansBodyM>

        {isMobile && (
          <ButtonFilled
            appearance='primary'
            size='m'
            icon={<PlusSVG />}
            label={t('addService')}
            onClick={handleCatalogOpen}
            data-test-id={parseKeyToDataTest('welcome', 'button')}
          />
        )}
      </div>

      <div className={styles.welcomeSteps} data-test-id={parseKeyToDataTest('welcome', 'steps')}>
        {WELCOME_STEP_KEYS.map((step, index) => (
          <div key={step} className={styles.welcomeStep} data-test-id={parseKeyToDataTest('welcome', 'step')}>
            <div className={styles.welcomeStepNumber}>
              <Typography.SansLabelL>{index + 1}</Typography.SansLabelL>
            </div>

            <Typography.SansTitleS>{t(step)}</Typography.SansTitleS>
          </div>
        ))}
      </div>

      {isImageUrl(bgImage) && (
        <img
          className={styles.welcomeImage}
          src={bgImage}
          alt=''
          data-layout-type={layoutType}
          data-test-id={parseKeyToDataTest('welcome', 'image')}
        />
      )}
    </div>
  );
}
