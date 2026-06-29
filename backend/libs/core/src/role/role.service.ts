import {
  Injectable,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryRunner, DataSource } from 'typeorm';
import { Role } from './entities/role.entity';
import { User } from '../users/entities/user.entity';
import { AssignRoleDto, CreateRoleDto, UpdateRoleDto } from './dto/role.dto';
import { RoleQueryDto } from './dto/role-query.dto';
import { RoleResponseDto } from './dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { handlePaginatedResponse } from '../common/utils/paginatedData';

@Injectable()
export class RolesService {
  private readonly logger = new Logger(RolesService.name);

  constructor(
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Create a new role with transaction support
   */
  async createRole(
    createRoleDto: CreateRoleDto,
  ): Promise<{ message: string; data: Role }> {
    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const existingRole = await this.roleRepository.findOne({
        where: { name: createRoleDto.name },
      });

      if (existingRole) {
        throw new BadRequestException('Role with this name already exists');
      }

      const role = this.roleRepository.create(createRoleDto);
      const saved = await queryRunner.manager.save(role);

      await queryRunner.commitTransaction();
      return { message: 'Role created successfully', data: saved };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      if (error instanceof BadRequestException) {
        throw error;
      }
      this.logger.error(
        `Failed to create role: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        `Failed to create role: ${(error as Error)?.message || 'Unknown error'}`,
      );
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Retrieve all roles with error handling
   */
  async findAll(queryDto: RoleQueryDto) {
    try {
      const queryBuilder = this.roleRepository.createQueryBuilder('role');
      queryBuilder.leftJoinAndSelect('role.users', 'user');
      if (queryDto.name) {
        queryBuilder.andWhere('role.name ILIKE :name', {
          name: `%${queryDto.name}%`,
        });
      }
      if (queryDto.isActive !== undefined) {
        queryBuilder.andWhere('role.isActive = :isActive', {
          isActive: queryDto.isActive,
        });
      }
      if (queryDto.search) {
        queryBuilder.andWhere(
          '(role.name ILIKE :search OR role.description ILIKE :search)',
          { search: `%${queryDto.search}%` },
        );
      }
      queryBuilder.orderBy('role.createdAt', queryDto.order || 'DESC');
      const result: any = await handlePaginatedResponse(queryDto, queryBuilder);

      return {
        ...result,
        data: plainToInstance(RoleResponseDto, result.data, {
          excludeExtraneousValues: true,
          enableImplicitConversion: true,
        }),
      };
    } catch (error) {
      this.logger.error(
        `Failed to retrieve roles: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        `Failed to retrieve roles: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }

  /**
   * Retrieve a specific role by ID
   */
  async findOne(id: string) {
    {
      if (!id || typeof id !== 'string') {
        throw new BadRequestException('Invalid ID provided');
      }

      try {
        const role = await this.roleRepository.findOne({
          where: { id },
          relations: ['users'],
        });
        if (!role) {
          throw new NotFoundException(`Role with ID ${id} not found`);
        }

        return {
          message: 'Role retrieved successfully',
          data: plainToInstance(RoleResponseDto, role, {
            excludeExtraneousValues: true,
            enableImplicitConversion: true,
          }),
        };
      } catch (error) {
        if (
          error instanceof NotFoundException ||
          error instanceof BadRequestException
        ) {
          throw error;
        }
        this.logger.error(
          `Failed to retrieve role: ${(error as Error)?.message}`,
          (error as Error)?.stack,
        );
        throw new InternalServerErrorException(
          `Failed to retrieve role: ${(error as Error)?.message || 'Unknown error'}`,
        );
      }
    }
  }

  /**
   * Update an existing role with transaction support
   */
  async updateRole(
    id: string,
    updateRoleDto: UpdateRoleDto,
  ): Promise<{ message: string; data: Role }> {
    if (!id || typeof id !== 'string') {
      throw new BadRequestException('Invalid ID provided');
    }

    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const role = await queryRunner.manager.findOne(Role, {
        where: { id },
      });

      Object.assign(role, updateRoleDto);
      const saved = await queryRunner.manager.save(role);

      await queryRunner.commitTransaction();
      return { message: 'Role updated successfully', data: saved };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      this.logger.error(
        `Failed to update role: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        `Failed to update role: ${(error as Error)?.message || 'Unknown error'}`,
      );
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Delete a role with transaction support
   */
  async deleteRole(id: string): Promise<{ message: string; id: string }> {
    if (!id || typeof id !== 'string') {
      throw new BadRequestException('Invalid ID provided');
    }

    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const role = await this.findOne(id);
      await queryRunner.manager.remove(role);

      await queryRunner.commitTransaction();
      return { message: 'Role deleted successfully', id };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      this.logger.error(
        `Failed to delete role: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        `Failed to delete role: ${(error as Error)?.message || 'Unknown error'}`,
      );
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Assign roles to a user with transaction support
   */
  async assignRoleToUser(
    assignRoleDto: AssignRoleDto,
  ): Promise<{ message: string; data: User }> {
    const { userId, roleIds } = assignRoleDto;

    if (!userId || typeof userId !== 'string') {
      throw new BadRequestException('Invalid user ID provided');
    }

    const queryRunner: QueryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const user = await this.userRepository.findOne({
        where: { id: userId },
        relations: ['roles'],
      });

      if (!user) {
        throw new NotFoundException(`User with ID ${userId} not found`);
      }

      const roles = await this.roleRepository.find({
        where: roleIds.map((id) => ({ id })),
      });

      if (roles.length !== roleIds.length) {
        throw new BadRequestException('One or more role IDs are invalid');
      }

      user.roles = roles;
      const saved = await queryRunner.manager.save(user);

      await queryRunner.commitTransaction();
      return { message: 'Roles assigned successfully', data: saved };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      this.logger.error(
        `Failed to assign roles to user: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        `Failed to assign roles to user: ${(error as Error)?.message || 'Unknown error'}`,
      );
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Get permissions for a user based on their roles
   */
  async getUserPermissions(userId: string): Promise<string[]> {
    if (!userId || typeof userId !== 'string') {
      throw new BadRequestException('Invalid user ID provided');
    }

    try {
      const user = await this.userRepository.findOne({
        where: { id: userId },
        relations: ['roles'],
      });

      if (!user) {
        return [];
      }

      return user.roles
        .filter((role) => role.isActive)
        .flatMap((role) => role.permissions || []);
    } catch (error) {
      this.logger.error(
        `Failed to get user permissions: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        `Failed to get user permissions: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }

  /**
   * Check if a user has a specific permission
   */
  async findOneByName(name: string): Promise<Role> {
    if (!name || typeof name !== 'string') {
      throw new BadRequestException('Invalid role name provided');
    }

    try {
      const role = await this.roleRepository.findOne({
        where: { name },
        relations: ['users'],
      });

      return role;
    } catch (error) {
      this.logger.error(
        `Failed to find role by name: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        `Failed to find role by name: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }
}
