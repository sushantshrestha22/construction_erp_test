import { QueryDto } from '@app/core/common/dto/query.dto';
import { HttpRequestMethods } from '@app/core/common/types/fieldsEnum.types';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsDateString,
  IsUUID,
  IsEnum,
} from 'class-validator';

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
