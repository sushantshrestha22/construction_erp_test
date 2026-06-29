import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, from } from 'rxjs';
import { tap, switchMap } from 'rxjs/operators';
import { Reflector, ModuleRef } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from '@app/core/audit-logs/entities/audit-log.entity';
import { AuditLogService } from '@app/core/audit-logs/audit-logs.service';

// Decorator to mark routes for activity logging
export function LogAudit(description?: string): MethodDecorator {
  return (_target, _propertyKey, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata('logAudit', true, descriptor.value);
    if (description) {
      Reflect.defineMetadata(
        'activityDescription',
        description,
        descriptor.value,
      );
    }
    return descriptor;
  };
}

@Injectable()
export class AuditLoggerInterceptor implements NestInterceptor {
  private reflector: Reflector;

  // Map route segments to entity names (auto-loaded)
  private routeToEntityMap: Record<string, string | null> = {};

  // Normalize a route segment for lookup (hyphens/underscores, plural->singular)
  // private normalizeRouteSegment(segment: string): string {
  //   if (!segment) return segment;
  //   let s = segment.toLowerCase();
  //   s = s.replace(/-/g, '_');
  //   if (s.endsWith('s')) s = s.slice(0, -1);
  //   return s;
  // }

  // Resolve an incoming route segment to a registered entity name (if any)
  private resolveEntityTypeFromRoute(segment: string): string | null {
    if (!segment) return null;
    const lower = String(segment).toLowerCase();
    const underscored = lower.replace(/-/g, '_');
    const singular = underscored.endsWith('s')
      ? underscored.slice(0, -1)
      : underscored;
    const candidates = [
      lower,
      underscored,
      singular,
      singular.replace(/_/g, '-'),
    ];
    for (const c of candidates) {
      if (this.routeToEntityMap.hasOwnProperty(c))
        return this.routeToEntityMap[c];
    }
    return null;
  }
  constructor(
    private readonly moduleRef: ModuleRef,
    @InjectRepository(AuditLog)
    private readonly AuditLogRepository: Repository<AuditLog>,
  ) {}

  async onModuleInit() {
    try {
      this.reflector = this.moduleRef.get(Reflector, { strict: false });
    } catch (error) {
      console.error(
        'Failed to resolve Reflector in AuditLoggerInterceptor:',
        error,
      );
    }
    // Auto-load routeToEntityMap from TypeORM connection metadata
    try {
      const connection = this.AuditLogRepository.manager.connection;
      const entityMetas = connection.entityMetadatas;
      for (const meta of entityMetas) {
        // Use tableName or name as route key, entity name as value
        // e.g. 'users' => 'User', 'activity_logs' => 'AuditLog'
        const routeKey = meta.tableName || meta.name;
        // Build several route variants for robust matching (underscores/hyphens/plural)
        const variants = new Set<string>();
        const lower = String(routeKey).toLowerCase();
        variants.add(lower);
        variants.add(lower.replace(/_/g, '-'));
        const singular = lower.endsWith('s') ? lower.slice(0, -1) : lower;
        variants.add(singular);
        variants.add(singular.replace(/_/g, '-'));
        for (const v of variants) this.routeToEntityMap[v] = meta.name;
      }
      // Add any custom mappings if needed
      this.routeToEntityMap['auth'] = 'User';
    } catch (err) {
      console.error('Failed to auto-load routeToEntityMap:', err);
    }
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const handler = context.getHandler();
    const shouldLog = this.reflector.get<boolean>('logAudit', handler) || false;
    if (!shouldLog) return next.handle();

    const description =
      this.reflector.get<string>('activityDescription', handler) ||
      `${request.method} ${request.url}`;

    // Extract IP and user agent early from the request
    const ipAddress = this.extractIpAddress(request);
    const userAgent = request.headers?.['user-agent'] || 'Unknown';

    // Extract user early before async callback
    const user = request.user?.userId || null;

    // Parse entity type and ID from URL
    const urlParts = request.url.split('?')[0].split('/').filter(Boolean);
    let entityType: string | null = null;
    let entityId: string | undefined;
    if (urlParts.length > 0) {
      const idx = urlParts[0] === 'api' ? 1 : 0;
      const rawEntityType = urlParts[idx];
      const resolved = this.resolveEntityTypeFromRoute(rawEntityType);
      entityType = resolved || rawEntityType;
      entityId = urlParts[idx + 1];
    }

    // Get old values before handling the request
    let oldValuesPromise: Promise<Record<string, any> | null> =
      Promise.resolve(null);
    if (
      request.method !== 'GET' &&
      entityId &&
      entityType &&
      ['PUT', 'PATCH', 'DELETE'].includes(request.method)
    ) {
      oldValuesPromise = this.getEntitySnapshot(entityType, entityId);
    }

    return from(oldValuesPromise).pipe(
      switchMap((oldValues) => {
        const normalizedOld = this.normalizeEntityData(oldValues);
        return next.handle().pipe(
          tap(async (responseData) => {
            try {
              if (!entityType) return;
              // For POST, extract ID from response
              if (request.method === 'POST' && !entityId) {
                entityId =
                  responseData?.id ||
                  responseData?.data?.id ||
                  responseData?.result?.id ||
                  responseData?.entity?.id ||
                  responseData?.donor?.id;
              }
              if (
                !entityId &&
                ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)
              )
                return;

              const auditLogService =
                await this.moduleRef.resolve(AuditLogService);
              if (!auditLogService) return;

              let newValues: Record<string, any> | null = null;
              if (
                ['POST', 'PUT', 'PATCH'].includes(request.method) &&
                entityId
              ) {
                try {
                  const delay = request.method === 'POST' ? 200 : 50;
                  await new Promise((resolve) => setTimeout(resolve, delay));
                  const snapshot = await this.getEntitySnapshot(
                    entityType,
                    entityId,
                  );
                  newValues = snapshot === undefined ? null : snapshot;
                  if (!newValues && request.method === 'POST') {
                    newValues = responseData?.data || responseData || {};
                  }
                } catch {
                  if (request.method === 'POST') {
                    newValues = responseData?.data || responseData || {};
                  }
                }
              }
              if (request.method === 'DELETE') newValues = null;
              const normalizedNew = this.normalizeEntityData(newValues);
              await auditLogService.logAudit(
                request.method,
                entityType,
                entityId,
                normalizedOld,
                normalizedNew,
                description,
                ipAddress,
                userAgent,
                user,
              );
            } catch (err) {
              console.error('Error logging activity:', err);
            }
          }),
        );
      }),
    );
  }

  // Normalize entity data for logging
  private normalizeEntityData(data: any): Record<string, any> | undefined {
    if (!data) return undefined;
    try {
      const result = { ...data };
      if (typeof data.toJSON === 'function')
        Object.assign(result, data.toJSON());
      delete result.__entity;
      delete result.__has_relation_ids;
      delete result.__relations;
      for (const key in result) {
        const value = result[key];
        if (value === null || value === undefined) continue;
        if (typeof value === 'object' && value !== null) {
          if (value.id) {
            result[key] = { id: value.id };
            if (value.name) result[key].name = value.name;
          } else if (Array.isArray(value)) {
            result[key] = value.map((item) =>
              item && typeof item === 'object' && item.id
                ? { id: item.id }
                : item,
            );
          }
        }
      }
      return result;
    } catch (err) {
      console.error('Error normalizing entity data:', err);
      return data;
    }
  }

  // Extract client IP address from request
  private extractIpAddress(request: any): string {
    const headers = request.headers || {};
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
        request.ip ||
        (request.ips && request.ips[0]) ||
        request.socket?.remoteAddress ||
        request.connection?.remoteAddress ||
        undefined;
    }

    if (!ip) return '127.0.0.1';

    // Remove IPv6 prefix for mapped IPv4 addresses
    if (ip.startsWith('::ffff:')) ip = ip.replace('::ffff:', '');

    // Strip port if present
    ip = ip.replace(/^\[?(.*?)]?:\d+$/, '$1');

    return ip || '127.0.0.1';
  }

  // Fetch entity snapshot for logging
  async getEntitySnapshot(
    entityType: string,
    entityId: string,
  ): Promise<Record<string, any> | null> {
    if (!entityType || !entityId) return null;
    try {
      const actualEntity = this.routeToEntityMap[entityType] || entityType;
      if (actualEntity === null) return null;
      const connection = this.AuditLogRepository.manager.connection;
      try {
        connection.getMetadata(actualEntity);
      } catch {
        return null;
      }
      const repository = connection.getRepository(actualEntity);
      let entity = await repository.findOne({ where: { id: entityId } });
      if (!entity && !isNaN(Number(entityId))) {
        entity = await repository.findOne({ where: { id: Number(entityId) } });
      }
      return entity ? { ...entity } : null;
    } catch (err) {
      return null;
    }
  }
}
