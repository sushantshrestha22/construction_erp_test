import { Entity, Column, ManyToMany } from 'typeorm';
import { BaseEntity } from '../../core/entities/base.entity';
import { User } from '../../users/entities/user.entity';

@Entity('roles')
export class Role extends BaseEntity {
  @Column({ unique: true })
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column('json', { nullable: true })
  permissions: string[]; // Array of permission strings like 'users:create', 'users:read'

  @Column({ default: true })
  isActive: boolean;

  @ManyToMany(() => User, (user) => user.roles)
  users: User[];
}
