import { Alert } from '@snack-uikit/alert';

import { Characteristic } from '../../types';

type AlertControlProps = {
  /** Характеристика, текст которой показываем. */
  characteristic: Characteristic;
};

/** Информационный блок с текстом характеристики. */
export function AlertControl({ characteristic }: AlertControlProps) {
  return <Alert appearance='info' outline description={characteristic.description || characteristic.name} />;
}
