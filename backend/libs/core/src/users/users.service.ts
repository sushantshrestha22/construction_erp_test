import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { Role } from '../role/entities/role.entity';
import {
  CreateOtpUserDto,
  CreateUserDto,
  ResendOtpDto,
  SetPasswordDto,
} from './dto/create-user.dto';
import { UserResponseDto } from './dto/response.dto';
import { plainToInstance } from 'class-transformer';
import { handlePaginatedResponse } from '../common/utils/paginatedData';
import { UserQueryDto } from './dto/user-query.dto';
import { OtpService } from '../otp/otp.service';
import { Status } from '../common/types/fieldsEnum.types';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    private readonly otpService: OtpService,
    private readonly dataSource: DataSource,
  ) {}

  async create(
    createUserDto: CreateUserDto,
  ): Promise<{ message: string; data: UserResponseDto }> {
    try {
      const {
        firstName,
        middleName,
        lastName,
        email,
        password,
        phoneNumber,
        roleIds,
      } = createUserDto;

      await this.validateEmailAndPhone(email, phoneNumber);

      let roles: Role[] = [];

      if (roleIds?.length) {
        roles = await this.roleRepository.find({
          where: roleIds.map((id) => ({ id })),
        });
      } else {
        const defaultRole = await this.roleRepository.findOne({
          where: { name: 'User' },
        });

        if (!defaultRole) {
          throw new NotFoundException('Default USER role not found');
        }

        roles = [defaultRole];
      }

      const user = this.userRepository.create({
        firstName,
        middleName,
        lastName,
        email,
        password,
        phoneNumber,
        status: Status.INACTIVE,
        roles,
      });

      const savedUser = await this.userRepository.save(user);

      return {
        message: 'User created successfully',
        data: plainToInstance(UserResponseDto, savedUser, {
          excludeExtraneousValues: true,
        }),
      };
    } catch (error) {
      this.logger.error(
        `Failed to create user: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        `Failed to create user: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }

  async createUserWithOtp(
    createUserDto: CreateOtpUserDto,
  ): Promise<{ message: string; data: UserResponseDto }> {
    try {
      const { firstName, middleName, lastName, email, phoneNumber } =
        createUserDto;

      await this.validateEmailAndPhone(email, phoneNumber);

      let roles: Role[] = [];

      const defaultRole = await this.roleRepository.findOne({
        where: { name: 'User' },
      });

      if (!defaultRole) {
        throw new NotFoundException('Default USER role not found');
      }

      roles = [defaultRole];

      const user = this.userRepository.create({
        firstName,
        middleName,
        lastName,
        email,
        phoneNumber,
        status: Status.INACTIVE,
        roles,
      });

      const savedUser = await this.userRepository.save(user);

      await this.otpService.generateOtp({ email });

      return {
        message: 'User created successfully',
        data: plainToInstance(UserResponseDto, savedUser, {
          excludeExtraneousValues: true,
        }),
      };
    } catch (error) {
      this.logger.error(
        `Failed to create user: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        `Failed to create user: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }

  async setPassword(
    setPasswordDto: SetPasswordDto,
  ): Promise<{ message: string }> {
    try {
      const { email, password, otpCode } = setPasswordDto;
      await this.otpService.verifyOtp({ email, code: otpCode });
      const user = await this.userRepository.findOne({
        where: { email },
      });
      if (!user) {
        throw new NotFoundException('User not found');
      }
      user.password = password;
      user.status = Status.ACTIVE;
      await this.userRepository.save(user);
      return { message: 'Password set successfully' };
    } catch (error) {
      this.logger.error(
        `Failed to set password: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        `Failed to set password: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }

  async ResendOtp(resendOtpDto: ResendOtpDto): Promise<{ message: string }> {
    try {
      const user = await this.userRepository.findOne({
        where: { email: resendOtpDto.email },
      });
      if (!user) {
        throw new NotFoundException('User not found');
      }
      await this.otpService.generateOtp({ email: resendOtpDto.email });
      return { message: 'OTP resent successfully' };
    } catch (error) {
      this.logger.error(
        `Failed to resend OTP: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        `Failed to resend OTP: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }

  async findAll(queryDto: UserQueryDto) {
    try {
      const queryBuilder = this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.roles', 'roles')
        .where('user.email LIKE :search', {
          search: `%${queryDto.search || ''}%`,
        });

      if (queryDto.email) {
        queryBuilder.andWhere('user.email = :email', { email: queryDto.email });
      }
      if (queryDto.status) {
        queryBuilder.andWhere('user.status = :status', {
          status: queryDto.status,
        });
      }

      queryBuilder.orderBy('user.createdAt', queryDto.order || 'DESC');

      const result: any = await handlePaginatedResponse(queryDto, queryBuilder);
      return {
        ...result,
        data: plainToInstance(UserResponseDto, result.data, {
          excludeExtraneousValues: true,
        }),
      };
    } catch (error) {
      this.logger.error(
        `Failed to find all users: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        `Failed to find all users: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }

  async findOne(id: string) {
    try {
      const queryBuilder = this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.roles', 'roles')
        .where('user.id = :id', { id });
      const user = await queryBuilder.getOne();

      if (!user) {
        throw new NotFoundException('User not found');
      }

      return plainToInstance(UserResponseDto, user, {
        excludeExtraneousValues: true,
      });
    } catch (error) {
      this.logger.error(
        `Failed to find user: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      throw new InternalServerErrorException(
        `Failed to find user: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }

  async update(id: string, updateDto: Partial<CreateUserDto>) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const user = await queryRunner.manager.findOne(User, {
        where: { id },
        relations: ['roles'],
      });
      if (!user) {
        throw new NotFoundException('User not found');
      }
      if (updateDto.email && updateDto.email !== user.email) {
        await this.validateEmailAndPhone(updateDto.email, user.phoneNumber);
      }
      if (updateDto.phoneNumber && updateDto.phoneNumber !== user.phoneNumber) {
        await this.validateEmailAndPhone(user.email, updateDto.phoneNumber);
      }
      if (updateDto.roleIds) {
        const roles = await this.roleRepository.find({
          where: updateDto.roleIds.map((id) => ({ id })),
        });
        user.roles = roles;
      }
      Object.assign(user, updateDto);
      const saved = await queryRunner.manager.save(user);
      await queryRunner.commitTransaction();
      return { message: 'User updated successfully', data: saved };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error(
        `Failed to update user: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        `Failed to update user: ${(error as Error)?.message || 'Unknown error'}`,
      );
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const user = await queryRunner.manager.findOne(User, {
        where: { id },
        relations: ['roles'],
      });
      if (!user) {
        throw new NotFoundException('User not found');
      }
      await queryRunner.manager.remove(user);
      await queryRunner.commitTransaction();
      return { message: 'User deleted successfully' };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error(
        `Failed to delete user: ${(error as Error)?.message}`,
        (error as Error)?.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        `Failed to delete user: ${(error as Error)?.message || 'Unknown error'}`,
      );
    } finally {
      await queryRunner.release();
    }
  }

  private async validateEmailAndPhone(email: string, phoneNumber: string) {
    const existingUser = await this.userRepository.findOne({
      where: { email },
    });

    if (existingUser) {
      throw new BadRequestException('Email already exists');
    }

    const existingPhone = await this.userRepository.findOne({
      where: { phoneNumber },
    });

    if (existingPhone) {
      throw new BadRequestException('Phone number already exists');
    }
  }
}
