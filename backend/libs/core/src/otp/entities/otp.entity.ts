import { BaseEntity } from '@app/core/common/entities/base.entity';
import { Entity, Column } from 'typeorm';

@Entity()
export class Otp extends BaseEntity {
  @Column()
  email: string;

  @Column({ type: 'varchar', length: 6 })
  code: string;

  @Column({ name: 'expires_at', type: 'timestamp' })
  expiresAt: Date;

  @Column({ name: 'is_used', default: false })
  isUsed: boolean;
}
