import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { PlansService } from './plans.service';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { AddModuleToPlanDto } from './dto/add-module-to-plan.dto';
import { CreatePlanGroupDto } from './dto/create-plan-group.dto';
import { AddItemToPlanModuleDto } from './dto/add-item-to-plan-module.dto';
import { AuthTokenGuard } from '../auth/guards/auth-token.guard';

@UseGuards(AuthTokenGuard)
@Controller('plans')
export class PlansController {
  constructor(private readonly plansService: PlansService) {}

  // ========== PLAN CRUD ==========

  @Post()
  create(@Body() createPlanDto: CreatePlanDto) {
    return this.plansService.create(createPlanDto);
  }

  @Get()
  findAll() {
    return this.plansService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.plansService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updatePlanDto: UpdatePlanDto,
  ) {
    return this.plansService.update(id, updatePlanDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.plansService.remove(id);
  }

  // ========== PLAN MODULES ==========

  @Get(':planId/modules')
  findPlanModules(@Param('planId', ParseIntPipe) planId: number) {
    return this.plansService.findPlanModules(planId);
  }

  @Post(':planId/modules')
  addModuleToPlan(
    @Param('planId', ParseIntPipe) planId: number,
    @Body() addModuleDto: AddModuleToPlanDto,
  ) {
    return this.plansService.addModuleToPlan(planId, addModuleDto);
  }

  @Delete(':planId/modules/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeModuleFromPlan(
    @Param('planId', ParseIntPipe) planId: number,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    await this.plansService.removeModuleFromPlan(planId, id);
  }

  // ========== PLAN GROUPS ==========

  @Get('modules/:planModuleId/groups')
  findPlanGroups(@Param('planModuleId', ParseIntPipe) planModuleId: number) {
    return this.plansService.findPlanGroups(planModuleId);
  }

  @Post('modules/:planModuleId/groups')
  createPlanGroup(
    @Param('planModuleId', ParseIntPipe) planModuleId: number,
    @Body() createGroupDto: CreatePlanGroupDto,
  ) {
    return this.plansService.createPlanGroup(planModuleId, createGroupDto);
  }

  @Delete('modules/:planModuleId/groups/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removePlanGroup(
    @Param('planModuleId', ParseIntPipe) planModuleId: number,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    await this.plansService.removePlanGroup(planModuleId, id);
  }

  // ========== PLAN ITEMS ==========

  @Get('modules/:planModuleId/items')
  findPlanItems(@Param('planModuleId', ParseIntPipe) planModuleId: number) {
    return this.plansService.findPlanItems(planModuleId);
  }

  @Post('modules/:planModuleId/items')
  addItemToPlanModule(
    @Param('planModuleId', ParseIntPipe) planModuleId: number,
    @Body() addItemDto: AddItemToPlanModuleDto,
  ) {
    return this.plansService.addItemToPlanModule(planModuleId, addItemDto);
  }

  @Delete('modules/:planModuleId/items/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removePlanItem(
    @Param('planModuleId', ParseIntPipe) planModuleId: number,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    await this.plansService.removePlanItem(planModuleId, id);
  }
}

