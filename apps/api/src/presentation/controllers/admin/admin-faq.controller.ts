import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Inject, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from '../../../infrastructure/auth/roles.guard';
import { Roles } from '../../../infrastructure/auth/roles.decorator';
import { FAQ_REPOSITORY } from '../../../domain/content/repositories/faq.repository';
import type { IFaqRepository } from '../../../domain/content/repositories/faq.repository';
import type { FaqEntity } from '../../../domain/content/entities/faq.entity';
import { CreateFaqDto, UpdateFaqDto } from '../../dto/faq.dto';
import { FaqListResponse, FaqItemResponse, ApiSuccessResponse, ApiErrorResponse } from '../../dto/api-response.dto';

@ApiTags('Admin / FAQ')
@ApiBearerAuth('JWT')
@Controller('admin/faq')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'EDITOR')
export class AdminFaqController {
  constructor(@Inject(FAQ_REPOSITORY) private readonly repo: IFaqRepository) {}

  @Get()
  @ApiOperation({ summary: 'Список FAQ' })
  @ApiQuery({ name: 'search', required: false, description: 'Поиск по вопросу' })
  @ApiQuery({ name: 'sort', required: false, description: 'Сортировка' })
  @ApiQuery({ name: 'page', required: false, description: 'Номер страницы' })
  @ApiQuery({ name: 'limit', required: false, description: 'Количество на странице' })
  @ApiQuery({ name: 'isActive', required: false, description: 'Фильтр по статусу активности' })
  @ApiResponse({ status: 200, description: 'Список FAQ', type: FaqListResponse })
  async list(@Query('search') search?: string, @Query('sort') sort?: string, @Query('page') page?: string, @Query('limit') limit?: string, @Query('isActive') isActive?: string) {
    const result = await this.repo.findAllAdmin({ search, sort, isActive: isActive === undefined ? undefined : isActive === 'true' }, Number(page) || 1, Number(limit) || 20);
    return { ...result, page: Number(page) || 1, limit: Number(limit) || 20 };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить FAQ по ID' })
  @ApiResponse({ status: 200, description: 'FAQ найден', type: FaqItemResponse })
  @ApiResponse({ status: 404, description: 'FAQ не найден', type: ApiErrorResponse })
  async getById(@Param('id') id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new NotFoundException('Вопрос не найден');
    return item;
  }

  @Post()
  @ApiOperation({ summary: 'Создать FAQ' })
  @ApiResponse({ status: 201, description: 'FAQ создан', type: FaqItemResponse })
  async create(@Body() body: CreateFaqDto) { return this.repo.create(body as Omit<FaqEntity, 'id' | 'createdAt'>); }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить FAQ' })
  @ApiResponse({ status: 200, description: 'FAQ обновлён', type: FaqItemResponse })
  @ApiResponse({ status: 404, description: 'FAQ не найден', type: ApiErrorResponse })
  async update(@Param('id') id: string, @Body() body: UpdateFaqDto) { return this.repo.update(id, body as Partial<FaqEntity>); }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить FAQ' })
  @ApiResponse({ status: 200, description: 'FAQ удалён', type: ApiSuccessResponse })
  @ApiResponse({ status: 404, description: 'FAQ не найден', type: ApiErrorResponse })
  async remove(@Param('id') id: string) { await this.repo.delete(id); return { success: true }; }
}
