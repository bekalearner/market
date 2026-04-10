import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, Inject, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from '../../../infrastructure/auth/roles.guard';
import { Roles } from '../../../infrastructure/auth/roles.decorator';
import { CreateBannerHandler, UpdateBannerHandler, DeleteBannerHandler, ReorderBannersHandler } from '../../../application/content/handlers/content.handlers';
import { CreateBannerDto, UpdateBannerDto, ReorderBannersDto } from '../../dto/banner.dto';
import { BannerListResponse, BannerItemResponse, ApiSuccessResponse, ApiErrorResponse } from '../../dto/api-response.dto';
import { BANNER_REPOSITORY } from '../../../domain/content/repositories/banner.repository';
import type { IBannerRepository } from '../../../domain/content/repositories/banner.repository';

@ApiTags('Admin / Banners')
@ApiBearerAuth('JWT')
@Controller('admin/banners')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'EDITOR')
export class AdminBannersController {
  constructor(
    private readonly createBanner: CreateBannerHandler,
    private readonly updateBanner: UpdateBannerHandler,
    private readonly deleteBanner: DeleteBannerHandler,
    private readonly reorderBanners: ReorderBannersHandler,
    @Inject(BANNER_REPOSITORY) private readonly repo: IBannerRepository,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Список баннеров' })
  @ApiQuery({ name: 'search', required: false, description: 'Поиск по названию' })
  @ApiQuery({ name: 'sort', required: false, description: 'Сортировка' })
  @ApiQuery({ name: 'page', required: false, description: 'Номер страницы' })
  @ApiQuery({ name: 'limit', required: false, description: 'Количество на странице' })
  @ApiQuery({ name: 'type', required: false, description: 'Фильтр по типу' })
  @ApiResponse({ status: 200, description: 'Список баннеров', type: BannerListResponse })
  async list(@Query('search') search?: string, @Query('sort') sort?: string, @Query('page') page?: string, @Query('limit') limit?: string, @Query('type') type?: string) {
    const result = await this.repo.findAllAdmin({ search, sort, type }, Number(page) || 1, Number(limit) || 20);
    return { ...result, page: Number(page) || 1, limit: Number(limit) || 20 };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить баннер по ID' })
  @ApiResponse({ status: 200, description: 'Баннер найден', type: BannerItemResponse })
  @ApiResponse({ status: 404, description: 'Баннер не найден', type: ApiErrorResponse })
  async getById(@Param('id') id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new NotFoundException('Баннер не найден');
    return item;
  }

  @Post()
  @ApiOperation({ summary: 'Создать баннер' })
  @ApiResponse({ status: 201, description: 'Баннер создан', type: BannerItemResponse })
  async create(@Body() body: CreateBannerDto) { return this.createBanner.execute(body); }

  @Patch('reorder')
  @ApiOperation({ summary: 'Изменить порядок баннеров' })
  @ApiResponse({ status: 200, description: 'Порядок обновлён', type: ApiSuccessResponse })
  async reorder(@Body() body: ReorderBannersDto) { return this.reorderBanners.execute(body.items); }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить баннер' })
  @ApiResponse({ status: 200, description: 'Баннер обновлён', type: BannerItemResponse })
  @ApiResponse({ status: 404, description: 'Баннер не найден', type: ApiErrorResponse })
  async update(@Param('id') id: string, @Body() body: UpdateBannerDto) { return this.updateBanner.execute(id, body); }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить баннер' })
  @ApiResponse({ status: 200, description: 'Баннер удалён', type: ApiSuccessResponse })
  @ApiResponse({ status: 404, description: 'Баннер не найден', type: ApiErrorResponse })
  async remove(@Param('id') id: string) { return this.deleteBanner.execute(id); }
}
