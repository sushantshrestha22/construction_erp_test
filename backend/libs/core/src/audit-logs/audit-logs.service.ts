import {
  Injectable,
  Scope,
  Inject,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { REQUEST } from '@nestjs/core';
import { Brackets } from 'typeorm';
import { AuditLog } from './entities/audit-log.entity';
import type { Request } from 'express';
import { AuditLogQueryDto } from './dto/audit-log-query.dto';
import { ActivityType } from '../common/types/fieldsEnum.types';
import { handlePaginatedResponse } from '../common/utils/paginatedData';

@Injectable({ scope: Scope.REQUEST })
export class AuditLogService {
  private readonly logger = new Logger(AuditLogService.name);

  constructor(
    @InjectRepository(AuditLog)
    private readonly _repository: Repository<AuditLog>,
    @Inject(REQUEST) private readonly request: Request,
  ) {}

  private getIp(): string {
    const req = this.request as Request | undefined;
    if (!req) return '127.0.0.1';

    // Common header keys that may contain client IP
    const headers = req.headers || {};
    const headerIp =
      headers['x-forwarded-for'] ||
      headers['x-real-ip'] ||
      headers['x-client-ip'] ||
      headers['forwarded'];

    let ip: string | undefined;
    if (headerIp) {
      ip = Array.isArray(headerIp)
        ? headerIp[0]
        : String(headerIp).split(',')[0].trim();
    }

    if (!ip) {
      ip =
        (req.ip as string) ||
        (req.ips && req.ips[0]) ||
        (req.socket && (req.socket as any).remoteAddress) ||
        (req.connection && (req.connection as any).remoteAddress) ||
        undefined;
    }

    if (!ip) return '127.0.0.1';

    // Remove IPv6 prefix for mapped IPv4 addresses
    if (ip.startsWith('::ffff:')) ip = ip.replace('::ffff:', '');

    // Strip port if present like '[::1]:1234' or '127.0.0.1:1234'
    ip = ip.replace(/^\[?(.*?)]?:\d+$/, '$1');

    return ip || '127.0.0.1';
  }

  private getUserAgent(): string {
    const req = this.request;
    if (!req) return 'Unknown';
    return (
      (Array.isArray(req.headers['user-agent'])
        ? req.headers['user-agent'].join(', ')
        : req.headers['user-agent']) || 'Unknown'
    );
  }

  // private fillRequestData(log: AuditLog) {
  //     log.ipAddress = log.ipAddress || this.getIp();
  //     log.userAgent = log.userAgent || this.getUserAgent();
  // }

  async logAudit(
    action: string,
    entityType?: string,
    entityId?: string,
    oldValues?: Record<string, any>,
    newValues?: Record<string, any>,
    description?: string,
    ipAddress?: string,
    userAgent?: string,
    user?: any,
  ): Promise<AuditLog | null> {
    try {
      const log = new AuditLog();
      // Use passed user or fall back to request user
      const resolvedUser = user ?? (this.request as any)?.user ?? null;
      log.user = resolvedUser;
      log.action = action ?? '';
      log.entityType = entityType ?? '';
      log.entityId = entityId ?? '';
      log.oldValues = oldValues ?? {};
      log.newValues = newValues ?? {};
      log.description = description ?? '';
      // Use passed values or fall back to request extraction
      log.ipAddress = ipAddress || this.getIp();
      log.userAgent = userAgent || this.getUserAgent();
      return await this._repository.save(log);
    } catch (e) {
      this.logger.error(
        `Error in logAudit: ${(e as Error)?.message}`,
        (e as Error)?.stack,
      );
      return null;
    }
  }

  async logCreate(
    entityType: string,
    entityId: string,
    newValues: Record<string, any>,
    description?: string,
  ) {
    return this.logAudit(
      ActivityType.CREATE,
      entityType,
      entityId,
      {},
      newValues,
      description,
    );
  }

  async logUpdate(
    entityType: string,
    entityId: string,
    oldValues: Record<string, any>,
    newValues: Record<string, any>,
    description?: string,
  ) {
    return this.logAudit(
      ActivityType.UPDATE,
      entityType,
      entityId,
      oldValues ?? {},
      newValues ?? {},
      description,
    );
  }

  async logDelete(
    entityType: string,
    entityId: string,
    oldValues: Record<string, any>,
    description?: string,
  ) {
    return this.logAudit(
      ActivityType.DELETE,
      entityType,
      entityId,
      oldValues ?? {},
      {},
      description,
    );
  }

  async logCustom(
    action: string,
    description: string,
    entityType?: string,
    entityId?: string,
  ) {
    return this.logAudit(action, entityType, entityId, {}, {}, description);
  }

  async getEntityOldValues(
    entityType: string,
    entityId: string,
  ): Promise<Record<string, any> | null> {
    if (!entityType || !entityId) return null;
    try {
      const connection = this._repository.manager.connection;
      try {
        connection.getMetadata(entityType);
      } catch {
        return null;
      }
      const repo = connection.getRepository(entityType);
      let entity = await repo.findOne({ where: { id: entityId } });
      if (!entity && !isNaN(Number(entityId))) {
        entity = await repo.findOne({ where: { id: Number(entityId) } });
      }
      return entity ? { ...entity } : null;
    } catch (e) {
      return null;
    }
  }

  async findAll(queryDto: AuditLogQueryDto) {
    try {
      const queryBuilder = this._repository
        .createQueryBuilder('log')
        .leftJoinAndSelect('log.user', 'user')
        .select([
          'log',
          'user.id',
          'user.email',
          'user.firstName',
          'user.lastName',
        ])
        .orderBy('log.createdAt', queryDto.order || 'DESC');

      queryBuilder.andWhere(
        new Brackets((qb) => {
          if (queryDto.userId) {
            qb.andWhere('log.userId = :userId', { userId: queryDto.userId });
          }

          if (queryDto.action) {
            qb.andWhere('log.action = :action', { action: queryDto.action });
          }

          if (queryDto.entityType) {
            qb.andWhere('log.entityType = :entityType', {
              entityType: queryDto.entityType,
            });
          }

          if (queryDto.fromDate) {
            qb.andWhere('log.createdAt >= :fromDate', {
              fromDate: new Date(queryDto.fromDate),
            });
          }

          if (queryDto.toDate) {
            qb.andWhere('log.createdAt <= :toDate', {
              toDate: new Date(queryDto.toDate),
            });
          }

          if (queryDto.search) {
            qb.andWhere(
              '(log.description LIKE :search OR log.entityId LIKE :search)',
              { search: `%${queryDto.search}%` },
            );
          }
        }),
      );

      return await handlePaginatedResponse(queryDto, queryBuilder);
    } catch (e) {
      this.logger.error(
        `Error in findAll: ${(e as Error)?.message}`,
        (e as Error)?.stack,
      );
      throw new InternalServerErrorException(
        'Failed to retrieve activity logs',
      );
    }
  }
}
