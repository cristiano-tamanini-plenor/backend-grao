import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ModulesService } from './modules.service';
import { ModulesController } from './modules.controller';
import { Module as ModuleEntity } from './entities/module.entity';
import { PlanModule } from '../plans/entities/plan-module.entity';
import { Icon } from '../icons/entities/icon.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ModuleEntity, PlanModule, Icon])],
  controllers: [ModulesController],
  providers: [ModulesService],
  exports: [ModulesService],
})
export class ModulesModule {}

