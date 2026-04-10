import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { SearchProductsHandler } from '../../../application/catalog/handlers/product.handlers';
import { ProductListResponse } from '../../dto/api-response.dto';

@ApiTags('Search')
@Controller('search')
export class SearchController {
  constructor(private readonly search: SearchProductsHandler) {}

  @Get()
  @ApiOperation({ summary: 'Поиск товаров' })
  @ApiQuery({ name: 'q', required: true, type: String, description: 'Поисковый запрос' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Номер страницы' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Количество на странице' })
  @ApiResponse({ status: 200, description: 'Результаты поиска', type: ProductListResponse })
  async searchProducts(@Query('q') q: string, @Query('page') page?: string, @Query('limit') limit?: string) {
    return this.search.execute(q || '', Number(page) || 1, Number(limit) || 20);
  }
}
