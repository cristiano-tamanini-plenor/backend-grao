import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlansService } from './plans.service';
import { PlansController } from './plans.controller';
import { Plan } from './entities/plan.entity';
import { PlanModule } from './entities/plan-module.entity';
import { PlanGroup } from './entities/plan-group.entity';
import { PlanItem } from './entities/plan-item.entity';
import { Register } from '../registers/entities/register.entity';
import { Company } from '../companies/entities/company.entity';
import { Module as ModuleEntity } from '../modules/entities/module.entity';
import { Icon } from '../icons/entities/icon.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Plan,
      PlanModule,
      PlanGroup,
      PlanItem,
      Register,
      Company,
      ModuleEntity,
      Icon,
    ]),
  ],
  controllers: [PlansController],
  providers: [PlansService],
  exports: [PlansService],
})
export class PlansModule {}

