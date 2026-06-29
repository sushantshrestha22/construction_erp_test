import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CurrentUserService } from '@app/core/common/services/current-user.service';
import { User } from '../../users/entities/user.entity';

export const PERMISSIONS_KEY = 'permissions';
export const Permissions = (...permissions: string[]) =>
    (target: any, _propertyKey?: string | symbol, descriptor?: PropertyDescriptor) => {
        if (descriptor) {
            Reflect.defineMetadata(PERMISSIONS_KEY, permissions, descriptor.value);
        } else {
            Reflect.defineMetadata(PERMISSIONS_KEY, permissions, target);
        }
    };

@Injectable()
export class PermissionsGuard implements CanActivate {
    constructor(
        private reflector: Reflector,
        @InjectRepository(User)
        private userRepository: Repository<User>,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
            PERMISSIONS_KEY,
            [context.getHandler(), context.getClass()],
        );

        if (!requiredPermissions) {
            return true;
        }

        const userId = CurrentUserService.getCurrentUserId();
        if (!userId) {
            return false;
        }

        const user = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['roles'],
        });

        if (!user) {
            return false;
        }

        const userPermissions = user.roles
            .filter(role => role.isActive)
            .flatMap(role => role.permissions || []);

        return requiredPermissions.some(permission =>
            userPermissions.includes(permission) || userPermissions.includes('*')
        );
    }
}