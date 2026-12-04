import cn from 'classnames';

import { Typography } from '@snack-uikit/typography';

import { useCalculatorSkuContext } from '../../../../context';
import { useCalculatorLocale } from '../../../../locale';
import { parseKeyToDataTest } from '../../../../utils';
import styles from './styles.module.scss';

type DisclaimerProps = {
  className?: string;
};

/** Правовая сноска под формой. Заменяется пропом `disclaimer`. */
export function Disclaimer({ className }: DisclaimerProps) {
  const { t } = useCalculatorLocale();
  const { isMobile, disclaimer } = useCalculatorSkuContext();

  const size = isMobile ? 's' : 'm';

  return (
    <div className={cn(styles.disclaimer, className)} data-test-id={parseKeyToDataTest('disclaimer')}>
      {disclaimer ?? (
        <>
          <Typography family='sans' purpose='body' size={size}>
            {t('disclaimerData')}
          </Typography>

          <Typography family='sans' purpose='body' size={size}>
            {t('disclaimerEstimate')}
          </Typography>
        </>
      )}
    </div>
  );
}
