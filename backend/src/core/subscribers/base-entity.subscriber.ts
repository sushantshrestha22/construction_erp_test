import { EntitySubscriberInterface, EventSubscriber, InsertEvent, UpdateEvent } from 'typeorm';
import { BaseEntity } from '../entities/base.entity';
import { CurrentUserService } from '../services/current-user.service';
import { Injectable } from '@nestjs/common';
import { AuditLogService } from '../../audit-logs/audit-logs.service';

// Create a global service locator to work around TypeORM DI limitations
export class ServiceLocator {
    private static auditLogService: AuditLogService;

    static setAuditLogService(service: AuditLogService) {
        ServiceLocator.auditLogService = service;
    }

    static getAuditLogService(): AuditLogService {
        return ServiceLocator.auditLogService;
    }
}

@Injectable() // Make sure NestJS recognizes this class
@EventSubscriber()
export class BaseEntitySubscriber implements EntitySubscriberInterface<BaseEntity> {
    constructor() { }

    listenTo() {
        return BaseEntity;
    }

    beforeInsert(event: InsertEvent<BaseEntity>) {
        try {
            // Use static method instead
            const userId = CurrentUserService.getCurrentUserId();
            if (userId) {
                event.entity.createdBy = userId;
            }
        } catch (error) {
            console.error('Error in beforeInsert:', error);
        }
    }

    async beforeUpdate(event: UpdateEvent<BaseEntity>): Promise<void> {
        try {
            // Set updatedBy field during update
            const userId = CurrentUserService.getCurrentUserId();
            if (userId && event.entity) {
                event.entity.updatedBy = userId;
            }

            // Store the original entity data before changes
            if (event.databaseEntity && event.entity) {
                // Deep clone the entity to preserve values
                event.metadata.connection.getMetadata(event.entity.constructor.name)
                    .propertiesMap.oldValues = this.cleanEntity(event.databaseEntity);
            }
        } catch (error) {
            console.error('Error in beforeUpdate:', error);
        }
    }

    async afterUpdate(event: UpdateEvent<BaseEntity>): Promise<void> {
        try {
            const activityLogService = ServiceLocator.getAuditLogService();

            if (activityLogService && event.entity && event.databaseEntity) {
                // Get old values (saved during beforeUpdate) and new values
                const oldValues = event.metadata.connection.getMetadata(event.entity.constructor.name)
                    .propertiesMap.oldValues || this.cleanEntity(event.databaseEntity);
                const newValues = this.cleanEntity(event.entity);

                await activityLogService.logUpdate(
                    event.metadata.tableName,
                    event.databaseEntity.id,
                    oldValues,
                    newValues,
                    `${event.metadata.tableName} updated`
                );
            }
        } catch (error) {
            console.error('Error in afterUpdate activity logging:', error);
        }
    }

    private cleanEntity(entity: any): any {
        if (!entity) return null;

        try {
            // Create a deep copy to avoid reference issues
            const cleanedEntity = JSON.parse(JSON.stringify(entity));
            return cleanedEntity;
        } catch (error) {
            console.error('Error cleaning entity:', error);
            return {};
        }
    }
}