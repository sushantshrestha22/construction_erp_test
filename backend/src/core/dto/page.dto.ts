import { ApiProperty } from '@nestjs/swagger';
import { PageMetaDto } from './pagemeta.dto';

export class PageDto<T> {
  @ApiProperty({ isArray: true })
  readonly data: T[];

  @ApiProperty()
  readonly meta: PageMetaDto;

  @ApiProperty()
  readonly additionalData: any;

  constructor(data: T[], meta: PageMetaDto, additionalData: any = {}) {
    this.data = data;
    this.meta = meta;
    this.additionalData = additionalData;
  }
}
