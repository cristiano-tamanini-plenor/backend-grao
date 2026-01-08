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
  Query,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { IconsService } from './icons.service';
import { CreateIconDto } from './dto/create-icon.dto';
import { UpdateIconDto } from './dto/update-icon.dto';
import { FilterIconsDto } from './dto/filter-icons.dto';
import { AuthTokenGuard } from '../auth/guards/auth-token.guard';

@UseGuards(AuthTokenGuard)
@Controller('icons')
export class IconsController {
  constructor(private readonly iconsService: IconsService) {}

  @Post()
  create(@Body() createIconDto: CreateIconDto) {
    return this.iconsService.create(createIconDto);
  }

  @Post('upload')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'file', maxCount: 1 },
      { name: 'file_dark', maxCount: 1 },
    ]),
  )
  createWithFile(
    @Body() createIconDto: CreateIconDto,
    @UploadedFiles()
    files: {
      file?: Express.Multer.File[];
      file_dark?: Express.Multer.File[];
    },
  ) {
    return this.iconsService.createWithFile(
      createIconDto,
      files?.file?.[0],
      files?.file_dark?.[0],
    );
  }

  @Get()
  findAll(@Query() filters: FilterIconsDto) {
    return this.iconsService.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.iconsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateIconDto: UpdateIconDto,
  ) {
    return this.iconsService.update(id, updateIconDto);
  }

  @Patch(':id/upload')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'file', maxCount: 1 },
      { name: 'file_dark', maxCount: 1 },
    ]),
  )
  updateWithFile(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateIconDto: UpdateIconDto,
    @UploadedFiles()
    files: {
      file?: Express.Multer.File[];
      file_dark?: Express.Multer.File[];
    },
  ) {
    return this.iconsService.updateWithFile(
      id,
      updateIconDto,
      files?.file?.[0],
      files?.file_dark?.[0],
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.iconsService.remove(id);
  }
}

