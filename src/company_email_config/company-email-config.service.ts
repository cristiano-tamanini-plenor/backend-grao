import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CompanyEmailConfig } from './entities/company-email-config.entity';
import { Company } from '../companies/entities/company.entity';
import { CreateEmailConfigDto } from './dto/create-email-config.dto';
import { UpdateEmailConfigDto } from './dto/update-email-config.dto';

@Injectable()
export class CompanyEmailConfigService {
  constructor(
    @InjectRepository(CompanyEmailConfig)
    private readonly emailConfigRepository: Repository<CompanyEmailConfig>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
  ) {}

  async create(companyId: number, createEmailConfigDto: CreateEmailConfigDto) {
    // Verificar se a empresa existe
    const company = await this.companyRepository.findOne({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException('Empresa não encontrada');
    }

    // Verificar se já existe configuração para esta empresa
    const existingConfig = await this.emailConfigRepository.findOne({
      where: { company_id: companyId },
    });

    if (existingConfig) {
      throw new BadRequestException(
        'Já existe uma configuração de email para esta empresa',
      );
    }

    const emailConfig = this.emailConfigRepository.create({
      ...createEmailConfigDto,
      company_id: companyId,
    });

    return await this.emailConfigRepository.save(emailConfig);
  }

  async findOne(companyId: number) {
    const config = await this.emailConfigRepository.findOne({
      where: { company_id: companyId },
      relations: ['company'],
    });

    if (!config) {
      throw new NotFoundException(
        'Configuração de email não encontrada para esta empresa',
      );
    }

    return config;
  }

  async update(
    companyId: number,
    updateEmailConfigDto: UpdateEmailConfigDto,
  ) {
    const config = await this.emailConfigRepository.findOne({
      where: { company_id: companyId },
    });

    if (!config) {
      throw new NotFoundException(
        'Configuração de email não encontrada para esta empresa',
      );
    }

    Object.assign(config, updateEmailConfigDto);
    return await this.emailConfigRepository.save(config);
  }

  async remove(companyId: number) {
    const config = await this.emailConfigRepository.findOne({
      where: { company_id: companyId },
    });

    if (!config) {
      throw new NotFoundException(
        'Configuração de email não encontrada para esta empresa',
      );
    }

    await this.emailConfigRepository.remove(config);
    return {
      success: true,
      message: 'Configuração de email removida com sucesso',
    };
  }
}

