import { ApiPropertyOptional } from '@nestjs/swagger';
import { PageOptionsDto } from './pageOptions.dto';
import { IsOptional } from 'class-validator';
import { Paginate } from '../types/fieldsEnum.types';

export class QueryDto extends PageOptionsDto {
  @ApiPropertyOptional({
    type: String,
    description: 'Search query',
    default: '',
  })
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({
    type: String,
    description: 'Pagination enable disable',
    enum: Paginate,
    default: Paginate.true,
  })
  @IsOptional()
  paginate?: Paginate;
}
