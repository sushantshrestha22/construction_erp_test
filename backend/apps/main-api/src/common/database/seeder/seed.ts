import { Status } from '@app/core/common/types/fieldsEnum.types';
import { RolesService } from '@app/core/role/role.service';
import { RolesSeeder } from '@app/core/role/seeder/roles.seeder';
import { CreateUserDto } from '@app/core/users/dto/create-user.dto';
import { User } from '@app/core/users/entities/user.entity';
import { UsersService } from '@app/core/users/users.service';
import { NestFactory } from '@nestjs/core';
import { AppModule } from 'apps/main-api/src/app.module';
import { DataSource } from 'typeorm';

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
