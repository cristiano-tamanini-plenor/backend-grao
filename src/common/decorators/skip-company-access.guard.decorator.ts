import { SetMetadata } from '@nestjs/common';

export const SKIP_COMPANY_ACCESS_GUARD_KEY = 'skipCompanyAccessGuard';

export const SkipCompanyAccessGuard = () =>
  SetMetadata(SKIP_COMPANY_ACCESS_GUARD_KEY, true);

