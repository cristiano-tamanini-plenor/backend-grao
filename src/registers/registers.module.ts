import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegistersService } from './registers.service';
import { RegistersController } from './registers.controller';
import { Register } from './entities/register.entity';
import { Icon } from '../icons/entities/icon.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Register, Icon])],
  controllers: [RegistersController],
  providers: [RegistersService],
  exports: [RegistersService],
})
export class RegistersModule {}

