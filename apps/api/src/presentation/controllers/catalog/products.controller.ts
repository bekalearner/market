import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { ListProductsHandler, GetProductHandler, GetHomepageProductsHandler, SearchProductsHandler } from '../../../application/catalog/handlers/product.handlers';
import { ProductListResponse, ProductItemResponse, HomepageProductsItemResponse } from '../../dto/api-response.dto';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(
    private readonly listProducts: ListProductsHandler,
    private readonly getProduct: GetProductHandler,
    private readonly getHomepage: GetHomepageProductsHandler,
    private readonly searchProducts: SearchProductsHandler,
  ) {}

  @Get('homepage')
  @ApiOperation({ summary: 'Товары для главной страницы' })
  @ApiResponse({ status: 200, description: 'Товары для главной', type: HomepageProductsItemResponse })
  async homepage() {
    return this.getHomepage.execute();
  }

  @Get()
  @ApiOperation({ summary: 'Список товаров с фильтрацией и пагинацией' })
  @ApiResponse({ status: 200, description: 'Список товаров', type: ProductListResponse })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Поисковый запрос' })
  @ApiQuery({ name: 'categoryId', required: false, type: String, description: 'ID категории' })
  @ApiQuery({ name: 'sort', required: false, type: String, description: 'Сортировка (popular, price_asc, price_desc и т.д.)' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Номер страницы' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Количество на странице' })
  @ApiQuery({ name: 'inStock', required: false, type: String, description: 'Только в наличии (true/false)' })
  @ApiQuery({ name: 'labels', required: false, type: String, description: 'Метки (через запятую)' })
  @ApiQuery({ name: 'attr', required: false, type: String, description: 'Фильтр по атрибутам: attr[groupId]=value1,value2' })
  async list(
    @Query('categoryId') categoryId?: string,
    @Query('priceFrom') priceFrom?: string,
    @Query('priceTo') priceTo?: string,
    @Query('inStock') inStock?: string,
    @Query('onSale') onSale?: string,
    @Query('labels') labels?: string,
    @Query('attr') attrRaw?: Record<string, string>,
    @Query('sort') sort?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    let attributes: Record<string, string[]> | undefined;
    if (attrRaw && typeof attrRaw === 'object') {
      attributes = {};
      for (const [key, val] of Object.entries(attrRaw)) {
        if (val) attributes[key] = String(val).split(',');
      }
    }

    return this.listProducts.execute({
      filter: {
        categoryId,
        priceFrom: priceFrom ? Number(priceFrom) : undefined,
        priceTo: priceTo ? Number(priceTo) : undefined,
        inStock: inStock === 'true' ? true : undefined,
        onSale: onSale === 'true' ? true : undefined,
        labels: labels ? labels.split(',') : undefined,
        attributes,
      },
      sort: sort || 'popular',
      page: Number(page) || 1,
      limit: Number(limit) || 20,
    });
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Получить товар по slug' })
  @ApiResponse({ status: 200, description: 'Товар найден', type: ProductItemResponse })
  async getBySlug(@Param('slug') slug: string) {
    return this.getProduct.execute(slug);
  }
}
