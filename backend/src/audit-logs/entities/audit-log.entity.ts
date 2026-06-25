import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Column, Entity, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../core/entities/base.entity';
import { User } from '../../users/entities/user.entity';

@Entity('audit_logs')
export class AuditLog extends BaseEntity {

    @ApiProperty({ description: 'User who performed the action' })
    @ManyToOne(() => User, { nullable: true })
    user: User;

    @ApiProperty({ description: 'Action performed (HTTP method or custom action)' })
    @Column()
    action: string;

    @ApiPropertyOptional({  description: 'ID of the affected entity' })
    @Column({ name: 'entity_id', nullable: true })
    entityId: string;

    @ApiPropertyOptional({ description: 'Type of entity that was affected' })
    @Column({ name: 'entity_type', nullable: true })
    entityType: string;

    @ApiPropertyOptional({  description: 'Previous values before change', type: 'object', additionalProperties: true })
    @Column({ name: 'old_values', type: 'json', nullable: true })
    oldValues: Record<string, any>;

    @ApiPropertyOptional({  description: 'New values after change', type: 'object', additionalProperties: true })
    @Column({name: 'new_values', type: 'json', nullable: true })
    newValues: Record<string, any>;

    @ApiPropertyOptional({  description: 'IP address of the user' })
    @Column({ name: 'ip_address', nullable: true })
    ipAddress: string;

    @ApiPropertyOptional({ description: 'Browser/device information' })
    @Column({  name: 'user_agent', nullable: true })
    userAgent: string;

    @ApiPropertyOptional({ description: 'Human-readable description of the activity' })
    @Column({ nullable: true })
    description: string;
}