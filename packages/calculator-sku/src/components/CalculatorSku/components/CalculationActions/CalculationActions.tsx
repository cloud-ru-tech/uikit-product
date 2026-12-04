import { DownloadSVG, HeadphonesSVG } from '@cloud-ru/uikit-product-icons';

import { useCalculatorSkuContext } from '../../../../context';
import { useCalculatorLocale } from '../../../../locale';
import { parseKeyToDataTest } from '../../../../utils';
import { CalculationActionButton } from '../CalculationActionButton';
import { CalculationShareAction } from '../CalculationShareAction';
import styles from './styles.module.scss';

/** Кнопки под общей стоимостью: поделиться, скачать, консультация. */
export function CalculationActions() {
  const { t } = useCalculatorLocale();
  const {
    cart,
    actions: { onShareClick, onDownloadFileClick, onRequestConsultationClick },
  } = useCalculatorSkuContext();

  if (![onShareClick, onDownloadFileClick, onRequestConsultationClick].some(Boolean)) {
    return null;
  }

  const disabled = cart.length === 0;

  return (
    <div className={styles.actions} data-test-id={parseKeyToDataTest('calculation', 'actions')}>
      {onShareClick && <CalculationShareAction cart={cart} disabled={disabled} onShareClick={onShareClick} />}

      {onDownloadFileClick && (
        <CalculationActionButton
          tip={t('download')}
          icon={<DownloadSVG />}
          testId='actions-download'
          disabled={disabled}
          onClick={() => onDownloadFileClick(cart)}
        />
      )}

      {onRequestConsultationClick && (
        <CalculationActionButton
          tip={t('consultation')}
          icon={<HeadphonesSVG />}
          testId='actions-consultation'
          disabled={disabled}
          onClick={() => onRequestConsultationClick(cart)}
        />
      )}
    </div>
  );
}
