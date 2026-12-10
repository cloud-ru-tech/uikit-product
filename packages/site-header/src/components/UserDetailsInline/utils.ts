import type { UserDetailsProps, UserProfile } from './types';

export function getUserProfile(props: UserDetailsProps): UserProfile | undefined {
  if (
    'onClickExit' in props &&
    typeof props.onClickExit === 'function' &&
    typeof props.userName === 'string' &&
    typeof props.lastName === 'string'
  ) {
    return props;
  }
}
