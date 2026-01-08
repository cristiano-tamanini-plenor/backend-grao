import { PartialType } from '@nestjs/mapped-types';
import { CreateAccountCategoryMarveeDto } from './create-account-category-marvee.dto';

export class UpdateAccountCategoryMarveeDto extends PartialType(CreateAccountCategoryMarveeDto) {}

