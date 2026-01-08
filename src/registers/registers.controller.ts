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
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { RegistersService } from './registers.service';
import { CreateCadastroDto } from './dto/create-cadastro.dto';
import { UpdateCadastroDto } from './dto/update-cadastro.dto';
import { AuthTokenGuard } from '../auth/guards/auth-token.guard';

@UseGuards(AuthTokenGuard)
@Controller('cadastros')
export class RegistersController {
  constructor(private readonly registersService: RegistersService) {}

  @Post()
  create(@Body() createCadastroDto: CreateCadastroDto) {
    return this.registersService.create(createCadastroDto);
  }

  @Get()
  findAll(
    @Query('orderBy') orderBy?: string,
    @Query('orderDirection') orderDirection?: 'ASC' | 'DESC',
  ) {
    return this.registersService.findAll(
      orderBy || 'id',
      orderDirection || 'ASC',
    );
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.registersService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCadastroDto: UpdateCadastroDto,
  ) {
    return this.registersService.update(id, updateCadastroDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.registersService.remove(id);
  }
}

