import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional } from 'class-validator';
import { QueryDto } from '../../core/dto/query.dto';
import { Status } from '../../core/types/fieldsEnum.types';

export class UserQueryDto extends QueryDto {
  @IsEmail()
  @ApiPropertyOptional({ description: 'Filter by user email' })
  @IsOptional()
  email?: string;

  @ApiPropertyOptional({ description: 'Filter by city ID' })
  @IsOptional()
  cityId?: number;

  @ApiPropertyOptional({ description: 'Filter by state ID' })
  @IsOptional()
  stateId?: number;

  @ApiPropertyOptional({ description: 'Filter by status', enum: Status })
  @IsOptional()
  @IsEnum(Status)
  status?: Status;
}
