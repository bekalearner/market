import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, Inject, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from '../../../infrastructure/auth/roles.guard';
import { Roles } from '../../../infrastructure/auth/roles.decorator';
import { ListPromoCodesHandler, CreatePromoCodeHandler, UpdatePromoCodeHandler, DeletePromoCodeHandler } from '../../../application/promotion/handlers/promo.handlers';
import { CreatePromoCodeDto, UpdatePromoCodeDto } from '../../dto/promo-code.dto';
import { PromoCodeListResponse, PromoCodeItemResponse, ApiSuccessResponse, ApiErrorResponse } from '../../dto/api-response.dto';
import { PROMO_CODE_REPOSITORY } from '../../../domain/promotion/repositories/promo-code.repository';
import type { IPromoCodeRepository } from '../../../domain/promotion/repositories/promo-code.repository';

@ApiTags('Admin / Promo Codes')
@ApiBearerAuth('JWT')
@Controller('admin/promo-codes')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'EDITOR')
export class AdminPromoCodesController {
  constructor(
    private readonly listPromoCodes: ListPromoCodesHandler,
    private readonly createPromoCode: CreatePromoCodeHandler,
    private readonly updatePromoCode: UpdatePromoCodeHandler,
    private readonly deletePromoCode: DeletePromoCodeHandler,
    @Inject(PROMO_CODE_REPOSITORY) private readonly repo: IPromoCodeRepository,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Список промокодов' })
  @ApiQuery({ name: 'page', required: false, description: 'Номер страницы' })
  @ApiQuery({ name: 'limit', required: false, description: 'Количество на странице' })
  @ApiQuery({ name: 'isActive', required: false, description: 'Фильтр по статусу активности' })
  @ApiResponse({ status: 200, description: 'Список промокодов', type: PromoCodeListResponse })
  async list(@Query('page') page?: string, @Query('limit') limit?: string, @Query('isActive') isActive?: string) {
    return this.listPromoCodes.execute(Number(page) || 1, Number(limit) || 20, isActive === undefined ? undefined : isActive === 'true');
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить промокод по ID' })
  @ApiResponse({ status: 200, description: 'Промокод найден', type: PromoCodeItemResponse })
  @ApiResponse({ status: 404, description: 'Промокод не найден', type: ApiErrorResponse })
  async getById(@Param('id') id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new NotFoundException('Промокод не найден');
    return item;
  }

  @Post()
  @ApiOperation({ summary: 'Создать промокод' })
  @ApiResponse({ status: 201, description: 'Промокод создан', type: PromoCodeItemResponse })
  async create(@Body() body: CreatePromoCodeDto) { return this.createPromoCode.execute(body); }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить промокод' })
  @ApiResponse({ status: 200, description: 'Промокод обновлён', type: PromoCodeItemResponse })
  @ApiResponse({ status: 404, description: 'Промокод не найден', type: ApiErrorResponse })
  async update(@Param('id') id: string, @Body() body: UpdatePromoCodeDto) { return this.updatePromoCode.execute(id, body); }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить промокод' })
  @ApiResponse({ status: 200, description: 'Промокод удалён', type: ApiSuccessResponse })
  @ApiResponse({ status: 404, description: 'Промокод не найден', type: ApiErrorResponse })
  async remove(@Param('id') id: string) { return this.deletePromoCode.execute(id); }
}
