import { ObjectLiteral, SelectQueryBuilder } from 'typeorm';
import { QueryDto } from '../dto/query.dto';
import { PageOptionsDto } from '../dto/pageOptions.dto';
import { PageDto } from '../dto/page.dto';
import { PageMetaDto } from '../dto/pagemeta.dto';

export async function handlePaginatedResponse<T extends ObjectLiteral>(
  queryDto: QueryDto,
  queryBuilder: SelectQueryBuilder<T>,
  useRawQuery: boolean = false,
) {
  const paginate =
    typeof queryDto.paginate === 'string'
      ? queryDto.paginate !== 'false'
      : queryDto.paginate !== false;

  if (paginate) {
    queryBuilder.skip(queryDto.skip ?? 0);
    queryBuilder.take(queryDto.take ?? 10);
    return paginatedData(queryDto, queryBuilder, {}, useRawQuery);
  } else {
    // Return appropriate data based on query type
    return useRawQuery
      ? await queryBuilder.getRawMany()
      : await queryBuilder.getMany();
  }
}

async function paginatedData<T extends ObjectLiteral>(
  pageOptionsDto: PageOptionsDto,
  queryBuilder: SelectQueryBuilder<T>,
  additionalData: any = {},
  useRawQuery: boolean = false,
) {
  const itemCount = await queryBuilder.getCount();

  let entities: any[];

  if (useRawQuery) {
    // Use getRawMany for raw SQL queries with aliases
    entities = await queryBuilder.getRawMany();
  } else {
    // Use getRawAndEntities for entity queries with relations
    const result = await queryBuilder.getRawAndEntities();
    entities = result.entities;
  }

  const pageMetaDto = new PageMetaDto({ itemCount, pageOptionsDto });
  return new PageDto(entities, pageMetaDto, additionalData);
}
