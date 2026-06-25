import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import 'dotenv/config';
import { DataSource, DataSourceOptions } from 'typeorm';
import { join } from 'path';

const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  entities: [join(__dirname, '../**/*.entity.{ts,js}')],
  migrations: [join(__dirname, '../database/migrations/*.{ts,js}')],
  synchronize: process.env.DB_SYNCHRONIZE === 'true',
  logging: process.env.NODE_ENV !== 'production',
};

// Required by TypeORM CLI for running migrations via -d src/database/db.config.ts
const appDataSource = new DataSource(dataSourceOptions);

export default appDataSource;

export const databaseConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: configService.get('DB_HOST'),
  port: Number(configService.get('DB_PORT') ?? 5432),
  username: configService.get('DB_USERNAME'),
  password: configService.get('DB_PASSWORD'),
  database: configService.get('DB_NAME'),
  // SSL: automatically handled per environment
  ssl:
    configService.get('DB_SSL') === 'true'
      ? { rejectUnauthorized: false }
      : false,
  entities: [join(__dirname, '../**/*.entity.{ts,js}')],
  // synchronize: ONLY in local dev, NEVER in prod
  synchronize: configService.get('DB_SYNCHRONIZE') === 'true',
  // migrations: run automatically in prod
  migrations: [join(__dirname, '../database/migrations/*.{ts,js}')],
  migrationsRun: configService.get('NODE_ENV') === 'production',
  logging: configService.get('NODE_ENV') !== 'production',
});
