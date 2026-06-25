import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsDateString,
  IsUUID,
  IsEnum,
} from 'class-validator';
import { QueryDto } from '../../core/dto/query.dto';
import { HttpRequestMethods } from '../../core/types/fieldsEnum.types';


export class AuditLogQueryDto extends QueryDto {
  @ApiPropertyOptional({ description: 'Filter logs by user ID' })
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiPropertyOptional({
    description: 'Filter logs by action type (e.g., GET, POST, DELETE)',
    enum: HttpRequestMethods,
  })
  @IsOptional()
  @IsEnum(HttpRequestMethods)
  action?: HttpRequestMethods;

  @ApiPropertyOptional({ description: 'Filter logs by entity type' })
  @IsOptional()
  @IsString()
  entityType?: string;

  @ApiPropertyOptional({ description: 'Filter logs from this date' })
  @IsOptional()
  @IsDateString()
  fromDate?: string;

  @ApiPropertyOptional({ description: 'Filter logs until this date' })
  @IsOptional()
  @IsDateString()
  toDate?: string;
}
