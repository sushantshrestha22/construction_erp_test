import { PrimaryGeneratedColumn, UpdateDateColumn, CreateDateColumn, Column } from 'typeorm';

export abstract class BaseEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @CreateDateColumn({name:'created_at'})
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', nullable: true })
    updatedAt: Date;

    // @DeleteDateColumn({ nullable: true })
    // deletedAt: Date;

    @Column({ name:'created_by', nullable: true })
    createdBy: string;

    @Column({ name:'updated_by', nullable: true })
    updatedBy: string;
}