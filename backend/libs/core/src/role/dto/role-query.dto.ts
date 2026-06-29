import { QueryDto } from '@app/core/common/dto/query.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class RoleQueryDto extends QueryDto {
  @ApiPropertyOptional({ description: 'Filter by role name' })
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: 'Filter by active status' })
  @IsOptional()
  isActive?: boolean;
}
