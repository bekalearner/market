import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GetFilterFacetsHandler } from '../../../application/catalog/handlers/attribute-group.handlers';
import { FilterListResponse } from '../../dto/responses';

@ApiTags('Filters')
@Controller('categories')
export class FiltersController {
  constructor(private readonly getFilterFacets: GetFilterFacetsHandler) {}

  @Get(':categoryId/filters')
  @ApiOperation({ summary: 'Получить фильтры для категории с количеством' })
  @ApiResponse({ status: 200, type: FilterListResponse })
  async filters(@Param('categoryId') categoryId: string) {
    return this.getFilterFacets.execute(categoryId);
  }
}
