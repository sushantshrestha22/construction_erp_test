import { QueryDto } from '@app/core/common/dto/query.dto';
import { Status } from '@app/core/common/types/fieldsEnum.types';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional } from 'class-validator';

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
