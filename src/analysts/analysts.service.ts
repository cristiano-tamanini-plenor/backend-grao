import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { CreateAnalystDto } from "./dto/create-analyst.dto";
import { UpdateAnalystDto } from "./dto/update-analyst.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { Analyst } from "./entities/analyst.entity";
import { User } from "../users/entities/user.entity";
import { Repository } from "typeorm";
import { CostCenterService } from "../@marvee/cost_center/cost-center.service";
import { CustomersService } from "../customers/customers.service";
import { CustomersService as MarveeCustomersService } from "../@marvee/customers/customers.service";

@Injectable()
export class AnalystsService {
  constructor(
    @InjectRepository(Analyst)
    private readonly analystRepository: Repository<Analyst>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly costCenterService: CostCenterService,
    private readonly customersService: CustomersService,
    private readonly marveeCustomersService: MarveeCustomersService
  ) {}

  async create(createAnalystDto: CreateAnalystDto) {
    try {
      // Verificar se o usuário existe (se user_id foi fornecido)
      if (createAnalystDto.user_id) {
        const user = await this.userRepository.findOne({
          where: { id: createAnalystDto.user_id },
        });

        if (!user) {
          throw new NotFoundException(
            `Usuário com ID ${createAnalystDto.user_id} não encontrado`
          );
        }
      }

      // Criar o novo analista
      const analyst = this.analystRepository.create(createAnalystDto);
      const savedAnalyst = await this.analystRepository.save(analyst);

      // Buscar o analista criado com join do usuário para retornar o avatar
      const analystWithUser = await this.analystRepository.findOne({
        where: { id: savedAnalyst.id },
        relations: ["user"],
        select: {
          id: true,
          status: true,
          role: true,
          sector: true,
          start_date: true,
          end_date: true,
          description: true,
          user_id: true,
          marvee_cost_center_id: true,
          createdAt: true,
          updatedAt: true,
          user: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      });

      return {
        ...analystWithUser,
        avatar: analystWithUser?.user?.avatar || null,
      };
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new BadRequestException(`Erro ao criar analista: ${error.message}`);
    }
  }

  async findAll(companyId?: number) {
    const analysts = await this.analystRepository.find({
      relations: ["user"],
      select: {
        id: true,
        status: true,
        role: true,
        sector: true,
        start_date: true,
        end_date: true,
        description: true,
        user_id: true,
        marvee_cost_center_id: true,
        createdAt: true,
        updatedAt: true,
        user: {
          id: true,
          name: true,
          email: true,
          avatar: true,
        },
      },
    });

    // Se companyId foi fornecido, buscar dados dos centros de custo
    if (companyId) {
      const analystsWithCostCenter = await Promise.all(
        analysts.map(async (analyst) => {
          const result: any = {
            ...analyst,
            name: analyst.user?.name || null,
            email: analyst.user?.email || null,
            avatar: analyst.user?.avatar || null,
          };

          if (analyst.marvee_cost_center_id) {
            try {
              const costCenter = await this.costCenterService.findOne(
                companyId,
                String(analyst.marvee_cost_center_id)
              );
              result.cost_center = costCenter;
            } catch (error) {
              // Se não conseguir buscar o centro de custo, retorna o analista sem ele
              result.cost_center = null;
            }
          } else {
            result.cost_center = null;
          }

          return result;
        })
      );

      return analystsWithCostCenter;
    }

    // Retornar com dados do usuário (name, email e avatar)
    return analysts.map((analyst) => ({
      ...analyst,
      name: analyst.user?.name || null,
      email: analyst.user?.email || null,
      avatar: analyst.user?.avatar || null,
    }));
  }

  async findOne(id: number, companyId?: number) {
    try {
      const analyst = await this.analystRepository.findOne({
        where: { id },
        relations: ["user"],
        select: {
          id: true,
          status: true,
          role: true,
          sector: true,
          start_date: true,
          end_date: true,
          description: true,
          user_id: true,
          marvee_cost_center_id: true,
          createdAt: true,
          updatedAt: true,
          user: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      });

      if (!analyst) {
        throw new NotFoundException(`Analista com ID ${id} não encontrado`);
      }

      const result: any = {
        ...analyst,
        avatar: analyst.user?.avatar || null,
      };

      // Se companyId foi fornecido e o analista tem marvee_cost_center_id, buscar dados do centro de custo
      if (companyId && analyst.marvee_cost_center_id) {
        try {
          const costCenter = await this.costCenterService.findOne(
            companyId,
            String(analyst.marvee_cost_center_id)
          );
          result.cost_center = costCenter;
        } catch (error) {
          // Se não conseguir buscar o centro de custo, retorna o analista sem ele
          result.cost_center = null;
        }
      } else {
        result.cost_center = null;
      }

      return result;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao buscar analista: ${error.message}`
      );
    }
  }

  async update(id: number, updateAnalystDto: UpdateAnalystDto) {
    try {
      // Verificar se o analista existe
      const existingAnalyst = await this.analystRepository.findOne({
        where: { id },
      });

      if (!existingAnalyst) {
        throw new NotFoundException(`Analista com ID ${id} não encontrado`);
      }

      // Verificar se o usuário existe (se user_id está sendo atualizado)
      if (updateAnalystDto.user_id) {
        const user = await this.userRepository.findOne({
          where: { id: updateAnalystDto.user_id },
        });

        if (!user) {
          throw new NotFoundException(
            `Usuário com ID ${updateAnalystDto.user_id} não encontrado`
          );
        }
      }

      // Atualizar o analista
      await this.analystRepository.update(id, updateAnalystDto);

      // Buscar o analista atualizado com join do usuário
      const updatedAnalyst = await this.analystRepository.findOne({
        where: { id },
        relations: ["user"],
        select: {
          id: true,
          status: true,
          role: true,
          sector: true,
          start_date: true,
          end_date: true,
          description: true,
          user_id: true,
          marvee_cost_center_id: true,
          createdAt: true,
          updatedAt: true,
          user: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      });

      return {
        success: true,
        message: "Analista atualizado com sucesso",
        data: {
          ...updatedAnalyst,
          avatar: updatedAnalyst?.user?.avatar || null,
        },
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao atualizar analista: ${error.message}`
      );
    }
  }

  async remove(id: number) {
    try {
      // Verificar se o analista existe
      const analyst = await this.analystRepository.findOne({
        where: { id },
      });

      if (!analyst) {
        throw new NotFoundException(`Analista com ID ${id} não encontrado`);
      }

      // Remover o analista do banco
      await this.analystRepository.delete(id);

      return {
        success: true,
        message: "Analista removido com sucesso",
        data: {
          id: analyst.id,
        },
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao remover analista: ${error.message}`
      );
    }
  }

  async listClientes(
    companyId: number,
    filters?: {
      search?: string;
      sort?: string;
      page?: number;
      pageSize?: number;
    }
  ) {
    try {
      // Buscar clientes da API da Marvee
      const marveeCustomers = await this.marveeCustomersService.findAll(
        companyId,
        filters || {}
      );

      // Buscar clientes já cadastrados localmente
      const localCustomers = await this.customersService.findAll();

      // Criar um Set com os marvee_id dos clientes já cadastrados
      const registeredMarveeIds = new Set<number>();
      localCustomers.forEach((customer) => {
        if (customer.marvee_id) {
          registeredMarveeIds.add(customer.marvee_id);
        }
      });

      // Filtrar a lista da Marvee removendo os que já estão cadastrados
      // Assumindo que a resposta da Marvee pode ser um array ou um objeto com propriedade data
      let marveeCustomersArray: any[] = [];
      if (Array.isArray(marveeCustomers)) {
        marveeCustomersArray = marveeCustomers;
      } else if (marveeCustomers?.data && Array.isArray(marveeCustomers.data)) {
        marveeCustomersArray = marveeCustomers.data;
      } else {
        marveeCustomersArray = [];
      }

      // Filtrar removendo os clientes que já estão cadastrados
      const availableCustomers = marveeCustomersArray.filter((customer) => {
        // Assumindo que o cliente da Marvee tem um campo 'id' que corresponde ao marvee_id
        const customerId = customer.id || customer.marvee_id;
        return customerId && !registeredMarveeIds.has(Number(customerId));
      });

      // Retornar no mesmo formato que veio da API (se tinha estrutura de paginação, manter)
      if (Array.isArray(marveeCustomers)) {
        return availableCustomers;
      } else if (marveeCustomers?.data) {
        return {
          ...marveeCustomers,
          data: availableCustomers,
        };
      }

      return availableCustomers;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao listar clientes: ${error.message}`
      );
    }
  }
}
