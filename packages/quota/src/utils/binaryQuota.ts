export const BINARY_QUOTA_ALLOWED = 1;
export const BINARY_QUOTA_DENIED = 0;
export const BINARY_QUOTA_UNSET = -1;

export enum BinaryQuotaStatus {
  Allowed = 'allowed',
  Denied = 'denied',
  Unset = 'unset',
}

export function getBinaryQuotaStatus(limit: number): BinaryQuotaStatus {
  switch (limit) {
    case BINARY_QUOTA_ALLOWED:
      return BinaryQuotaStatus.Allowed;
    case BINARY_QUOTA_DENIED:
      return BinaryQuotaStatus.Denied;
    case BINARY_QUOTA_UNSET:
    default:
      return BinaryQuotaStatus.Unset;
  }
}
