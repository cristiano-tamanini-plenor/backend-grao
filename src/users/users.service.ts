import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { User, UserType } from "./entities/user.entity";
import { Repository } from "typeorm";
import { HashingService } from "src/auth/hashing/hashing.service";
import { TokenPayloadDto } from "src/auth/dto/token-payload.dto";
import { Analyst } from "../analysts/entities/analyst.entity";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Analyst)
    private readonly analystRepository: Repository<Analyst>,
    private readonly hashingService: HashingService // Assuming HashingService is provided globally
  ) {}

  async create(createUserDto: CreateUserDto) {
    try {
      const passwordHash = await this.hashingService.hash(
        createUserDto.password
      );

      const user = this.userRepository.create({
        ...createUserDto,
        password: passwordHash, // Store the hashed password
      });
      const userCreate = await this.userRepository.save(user);

      return {
        id: userCreate.id,
        name: userCreate.name,
        email: userCreate.email,
        type_user: userCreate.type_user,
        avatar: userCreate.avatar,
      };
    } catch (error) {
      throw new Error(`Error creating user: ${error.message}`);
    }
  }

  async findAll() {
    return await this.userRepository.find();
  }

  async findOne(id: number) {
    return await this.userRepository.findOne({
      where: { id },
    });
  }

  async update(
    id: number,
    updateUserDto: UpdateUserDto,
    tokenPayload: TokenPayloadDto
  ) {
    const isDeveloper = tokenPayload.type_user === UserType.DEVELOPER;
    const isOwnUser = id === tokenPayload.userId;

    if (!isDeveloper && !isOwnUser) {
      throw new ForbiddenException(
        "Você não tem permissão para atualizar este usuário"
      );
    }

    // Verificar se o usuário existe
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException("Usuário não encontrado");
    }

    // Preparar dados para atualização
    const dataUser: Partial<User> = {};

    // Atualizar campos se fornecidos
    if (updateUserDto?.name !== undefined) {
      dataUser.name = updateUserDto.name;
    }

    if (updateUserDto?.email !== undefined) {
      // Verificar se o email já existe em outro usuário
      const existingUser = await this.userRepository.findOne({
        where: { email: updateUserDto.email },
      });

      if (existingUser && existingUser.id !== id) {
        throw new ForbiddenException(
          "Este email já está sendo usado por outro usuário"
        );
      }

      dataUser.email = updateUserDto.email;
    }

    if (updateUserDto?.type_user !== undefined) {
      // Apenas DEVELOPER pode alterar o type_user
      if (!isDeveloper) {
        throw new ForbiddenException(
          "Apenas desenvolvedores podem alterar o tipo de usuário"
        );
      }
      dataUser.type_user = updateUserDto.type_user;
    }

    if (updateUserDto?.avatar !== undefined) {
      dataUser.avatar = updateUserDto.avatar;
    }

    if (updateUserDto?.status !== undefined) {
      // Apenas DEVELOPER pode alterar o status
      if (!isDeveloper) {
        throw new ForbiddenException(
          "Apenas desenvolvedores podem alterar o status do usuário"
        );
      }
      dataUser.status = updateUserDto.status;
    }

    // Se houver senha, fazer hash
    if (updateUserDto?.password) {
      const passwordHash = await this.hashingService.hash(
        updateUserDto.password
      );
      dataUser.password = passwordHash;
    }

    // Verificar se há campos para atualizar
    if (Object.keys(dataUser).length === 0) {
      throw new NotFoundException("Nenhum campo para atualizar");
    }

    // Atualizar o usuário
    await this.userRepository.update(id, dataUser);

    // Retornar o usuário atualizado
    return this.userRepository.findOne({ where: { id } });
  }

  async remove(id: number) {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new Error(`User with id ${id} not found`);
    }
    return await this.userRepository.delete(id);
  }

  async valideteUser(
    tokenPayload: TokenPayloadDto
  ): Promise<Partial<User> & { analyst_id?: number; cost_center_id?: number }> {
    const user = await this.userRepository.findOne({
      where: { id: tokenPayload.userId },
    });

    // Buscar analyst associado ao usuário
    const analyst = await this.analystRepository.findOne({
      where: { user_id: user.id },
      select: {
        id: true,
        marvee_cost_center_id: true,
      },
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      type_user: user.type_user,
      avatar: user.avatar,
      analyst_id: analyst?.id || null,
      cost_center_id: analyst?.marvee_cost_center_id || null,
    };
  }
}
