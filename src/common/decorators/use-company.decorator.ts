import { SetMetadata } from '@nestjs/common';

export const USE_COMPANY_KEY = 'useCompany';

export const UseCompany = () => SetMetadata(USE_COMPANY_KEY, true);

