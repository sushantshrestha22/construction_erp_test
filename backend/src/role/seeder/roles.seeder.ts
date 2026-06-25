import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../entities/role.entity';

@Injectable()
export class RolesSeeder {
    constructor(
        @InjectRepository(Role)
        private roleRepository: Repository<Role>,
    ) { }

    async seed() {
        const roles = [
            {
                name: 'Super Admin',
                description: 'Full system access - can do everything',
                permissions: ['*:*'], // Wildcard for everything
                isActive: true
            },
            {
                name: 'Admin',
                description: 'Administrative access to most features',
                permissions: [
                    'users:*',      // All user operations
                    'roles:*',      // All role operations
                    'posts:*',      // All post operations
                    'categories:*', // All category operations
                    'settings:*',   // All settings operations
                    'analytics:read',
                    'system:read',
                    'rbac:*'        // RBAC management
                ],
                isActive: true
            },
            {
                name: 'Manager',
                description: 'Management level access with limited admin features',
                permissions: [
                    'users:read',
                    'users:write', // changed from users:update to users:write for CRUD scheme
                    'posts:*',
                    'categories:*',
                    'analytics:read',
                    'reports:*',
                    'rbac:read'
                ],
                isActive: true
            },
            {
                name: 'Editor',
                description: 'Content management and editing capabilities',
                permissions: [
                    'posts:create',
                    'posts:read',
                    'posts:update',
                    'posts:delete',
                    'categories:read',
                    'categories:create',
                    'media:*',
                    'tags:*'
                ],
                isActive: true
            },
            {
                name: 'User',
                description: 'Basic user with standard permissions',
                permissions: [
                    'posts:read',
                    'profile:read',
                    'profile:update',
                    'comments:create',
                    'comments:read'
                ],
                isActive: true
            }
        ];

        for (const roleData of roles) {
            const existingRole = await this.roleRepository.findOne({
                where: { name: roleData.name }
            });

            if (!existingRole) {
                const role = this.roleRepository.create(roleData);
                await this.roleRepository.save(role);
                console.log(`Seeded role: ${roleData.name}`);
            }
        }
    }
}