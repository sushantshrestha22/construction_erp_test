import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { QueryDto } from '../../core/dto/query.dto';

export class RoleQueryDto extends QueryDto {
  @ApiPropertyOptional({ description: 'Filter by role name' })
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: 'Filter by active status' })
  @IsOptional()
  isActive?: boolean;
}
