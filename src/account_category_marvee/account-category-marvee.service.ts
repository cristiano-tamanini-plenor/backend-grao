import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccountCategoryMarvee } from './entities/account-category-marvee.entity';
import { CreateAccountCategoryMarveeDto } from './dto/create-account-category-marvee.dto';
import { UpdateAccountCategoryMarveeDto } from './dto/update-account-category-marvee.dto';
import { AccountCategory } from '../account_categories/entities/account-category.entity';

@Injectable()
export class AccountCategoryMarveeService {
  constructor(
    @InjectRepository(AccountCategoryMarvee)
    private readonly accountCategoryMarveeRepository: Repository<AccountCategoryMarvee>,
    @InjectRepository(AccountCategory)
    private readonly accountCategoriesRepository: Repository<AccountCategory>
  ) {}

  async create(
    companyId: number,
    createDto: CreateAccountCategoryMarveeDto
  ): Promise<AccountCategoryMarvee> {
    try {
      // Validar se a categoria de conta existe e pertence à empresa
      const accountCategory = await this.accountCategoriesRepository.findOne({
        where: {
          id: createDto.account_category_id,
          company_id: companyId,
        },
      });

      if (!accountCategory) {
        throw new NotFoundException(
          `Categoria de conta com ID ${createDto.account_category_id} não encontrada para a empresa ${companyId}`
        );
      }

      // Verificar se já existe essa associação exata
      const existing = await this.accountCategoryMarveeRepository.findOne({
        where: {
          account_category_id: createDto.account_category_id,
          marvee_category_id: createDto.marvee_category_id,
        },
      });

      if (existing) {
        throw new ConflictException(
          'Esta associação entre categoria de conta e categoria da Marvee já existe'
        );
      }

      // Verificar se a categoria Marvee já está associada a outra categoria de conta na mesma empresa
      const existingMarveeLink = await this.accountCategoryMarveeRepository
        .createQueryBuilder('link')
        .innerJoin('link.accountCategory', 'accountCategory')
        .where('link.marvee_category_id = :marveeCategoryId', {
          marveeCategoryId: createDto.marvee_category_id,
        })
        .andWhere('accountCategory.company_id = :companyId', { companyId })
        .getOne();

      if (existingMarveeLink) {
        throw new ConflictException(
          `A categoria Marvee ${createDto.marvee_category_id} já está associada à categoria de conta ${existingMarveeLink.account_category_id}. Uma categoria Marvee só pode ser associada a uma categoria de conta por empresa.`
        );
      }

      const link = this.accountCategoryMarveeRepository.create(createDto);
      return await this.accountCategoryMarveeRepository.save(link);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao criar associação: ${error.message}`
      );
    }
  }

  async findAll(
    companyId: number,
    accountCategoryId?: number
  ): Promise<AccountCategoryMarvee[]> {
    try {
      const queryBuilder = this.accountCategoryMarveeRepository
        .createQueryBuilder('link')
        .innerJoin('link.accountCategory', 'accountCategory')
        .where('accountCategory.company_id = :companyId', { companyId })
        .select([
          'link.id',
          'link.createdAt',
          'link.updatedAt',
          'link.account_category_id',
          'link.marvee_category_id',
        ]);

      if (accountCategoryId) {
        queryBuilder.andWhere('link.account_category_id = :accountCategoryId', {
          accountCategoryId,
        });
      }

      return await queryBuilder.getMany();
    } catch (error) {
      throw new BadRequestException(
        `Erro ao listar associações: ${error.message}`
      );
    }
  }

  async findOne(
    companyId: number,
    id: number
  ): Promise<AccountCategoryMarvee> {
    try {
      const link = await this.accountCategoryMarveeRepository
        .createQueryBuilder('link')
        .innerJoin('link.accountCategory', 'accountCategory')
        .where('link.id = :id', { id })
        .andWhere('accountCategory.company_id = :companyId', { companyId })
        .getOne();

      if (!link) {
        throw new NotFoundException(
          `Associação com ID ${id} não encontrada para a empresa ${companyId}`
        );
      }

      return link;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao buscar associação: ${error.message}`
      );
    }
  }

  async update(
    companyId: number,
    id: number,
    updateDto: UpdateAccountCategoryMarveeDto
  ): Promise<AccountCategoryMarvee> {
    try {
      const existingLink = await this.findOne(companyId, id);

      // Se está atualizando account_category_id, validar se pertence à empresa
      if (updateDto.account_category_id !== undefined) {
        const accountCategory = await this.accountCategoriesRepository.findOne({
          where: {
            id: updateDto.account_category_id,
            company_id: companyId,
          },
        });

        if (!accountCategory) {
          throw new NotFoundException(
            `Categoria de conta com ID ${updateDto.account_category_id} não encontrada para a empresa ${companyId}`
          );
        }
      }

      // Se está atualizando marvee_category_id, verificar se já está associada a outra categoria na mesma empresa
      if (updateDto.marvee_category_id !== undefined) {
        const existingMarveeLink = await this.accountCategoryMarveeRepository
          .createQueryBuilder('link')
          .innerJoin('link.accountCategory', 'accountCategory')
          .where('link.marvee_category_id = :marveeCategoryId', {
            marveeCategoryId: updateDto.marvee_category_id,
          })
          .andWhere('accountCategory.company_id = :companyId', { companyId })
          .andWhere('link.id != :currentId', { currentId: id })
          .getOne();

        if (existingMarveeLink) {
          throw new ConflictException(
            `A categoria Marvee ${updateDto.marvee_category_id} já está associada à categoria de conta ${existingMarveeLink.account_category_id}. Uma categoria Marvee só pode ser associada a uma categoria de conta por empresa.`
          );
        }
      }

      // Se está atualizando ambos os campos, verificar se já existe outra associação igual
      if (
        updateDto.account_category_id !== undefined &&
        updateDto.marvee_category_id !== undefined
      ) {
        const duplicate = await this.accountCategoryMarveeRepository.findOne({
          where: {
            account_category_id: updateDto.account_category_id,
            marvee_category_id: updateDto.marvee_category_id,
          },
        });

        if (duplicate && duplicate.id !== id) {
          throw new ConflictException(
            'Esta associação entre categoria de conta e categoria da Marvee já existe'
          );
        }
      }

      await this.accountCategoryMarveeRepository.update(id, updateDto);

      return await this.findOne(companyId, id);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao atualizar associação: ${error.message}`
      );
    }
  }

  async remove(companyId: number, id: number): Promise<void> {
    try {
      const link = await this.findOne(companyId, id);
      await this.accountCategoryMarveeRepository.remove(link);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao excluir associação: ${error.message}`
      );
    }
  }
}

