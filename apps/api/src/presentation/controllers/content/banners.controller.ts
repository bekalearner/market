import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { ListBannersHandler } from '../../../application/content/handlers/content.handlers';
import { BannerListResponse } from '../../dto/api-response.dto';

@ApiTags('Content')
@Controller('banners')
export class BannersController {
  constructor(private readonly listBanners: ListBannersHandler) {}

  @Get()
  @ApiOperation({ summary: 'Список баннеров' })
  @ApiQuery({ name: 'type', required: false, type: String, description: 'Тип баннера' })
  @ApiResponse({ status: 200, description: 'Список баннеров', type: BannerListResponse })
  async list(@Query('type') type?: string) { return this.listBanners.execute(true, type); }
}
