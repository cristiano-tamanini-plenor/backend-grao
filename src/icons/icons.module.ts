import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IconsService } from './icons.service';
import { IconsController } from './icons.controller';
import { Icon } from './entities/icon.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Icon])],
  controllers: [IconsController],
  providers: [IconsService],
  exports: [IconsService],
})
export class IconsModule {}

