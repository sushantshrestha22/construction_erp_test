import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { RolesSeeder } from '../../role/seeder/roles.seeder';
import { UsersService } from '../../users/users.service';
import { RolesService } from '../../role/role.service';
import { CreateUserDto } from '../../users/dto/create-user.dto';
import { DataSource } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Status } from '../../core/types/fieldsEnum.types';

async function seedAdmin() {
  const app = await NestFactory.createApplicationContext(AppModule);
  try {
    const rolesSeeder = app.get(RolesSeeder);
    await rolesSeeder.seed();

    const usersService = app.get(UsersService);
    const roleService = app.get(RolesService);
    const dataSource = app.get(DataSource);
    const userRepository = dataSource.getRepository(User);

    const superAdminRole = await roleService.findOneByName('Super Admin');

    if (!superAdminRole) {
      console.log('Super Admin role not found. Please seed roles first.');
      return;
    }

    const existingAdmin = await userRepository.findOne({
      where: { email: 'admin@test.com' },
      relations: ['roles'],
    });

    if (existingAdmin) {
      const hasSuperAdminRole = existingAdmin.roles?.some(
        (role) => role.id === superAdminRole.id,
      );

      if (!hasSuperAdminRole) {
        await roleService.assignRoleToUser({
          userId: existingAdmin.id,
          roleIds: [superAdminRole.id],
        });
      }

      if (existingAdmin.status !== Status.ACTIVE) {
        await userRepository.update(existingAdmin.id, {
          status: Status.ACTIVE,
        });
      }

      console.log('Admin user already exists');
      return;
    }

    const dto: CreateUserDto = {
      email: 'admin@test.com',
      firstName: 'Admin',
      lastName: 'User',
      password: 'admin123',
      phoneNumber: '+123-123123123',
      roleIds: [superAdminRole.id],
    };

    const createdUser = await usersService.create(dto);

    await userRepository.update(createdUser.data.id, {
      status: Status.ACTIVE,
    });

    console.log('Admin user seeded successfully');
  } catch (error) {
    console.error(' Seeder error:', error);
    process.exitCode = 1;
  } finally {
    await app.close();
  }
}

seedAdmin();
