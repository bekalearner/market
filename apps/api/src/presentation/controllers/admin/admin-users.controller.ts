import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Inject, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from '../../../infrastructure/auth/roles.guard';
import { Roles } from '../../../infrastructure/auth/roles.decorator';
import {
  CreateUserHandler,
  UpdateUserHandler,
  ResetPasswordHandler,
} from '../../../application/identity/handlers/identity.handlers';
import { UserListResponse, UserItemResponse, ApiSuccessResponse, ApiErrorResponse, CreateUserDto, UpdateUserDto, ResetPasswordDto } from '../../dto/api-response.dto';
import { USER_REPOSITORY } from '../../../domain/identity/repositories/user.repository';
import type { IUserRepository } from '../../../domain/identity/repositories/user.repository';

@ApiTags('Admin / Users')
@ApiBearerAuth('JWT')
@Controller('admin/users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminUsersController {
  constructor(
    private readonly createUserHandler: CreateUserHandler,
    private readonly updateUserHandler: UpdateUserHandler,
    private readonly resetPasswordHandler: ResetPasswordHandler,
    @Inject(USER_REPOSITORY) private readonly repo: IUserRepository,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Список пользователей' })
  @ApiQuery({ name: 'search', required: false, description: 'Поиск по имени' })
  @ApiQuery({ name: 'sort', required: false, description: 'Сортировка' })
  @ApiQuery({ name: 'page', required: false, description: 'Номер страницы' })
  @ApiQuery({ name: 'limit', required: false, description: 'Количество на странице' })
  @ApiQuery({ name: 'role', required: false, description: 'Фильтр по роли' })
  @ApiQuery({ name: 'isActive', required: false, description: 'Фильтр по статусу активности' })
  @ApiResponse({ status: 200, description: 'Список пользователей', type: UserListResponse })
  async list(@Query('search') search?: string, @Query('sort') sort?: string, @Query('page') page?: string, @Query('limit') limit?: string, @Query('role') role?: string, @Query('isActive') isActive?: string) {
    const p = Number(page) || 1;
    const l = Number(limit) || 20;
    const result = await this.repo.findAllAdmin({ search, sort, role, isActive: isActive === undefined ? undefined : isActive === 'true' }, p, l);
    return {
      items: result.items.map((u) => ({
        id: u.id,
        username: u.username,
        displayName: u.displayName,
        role: u.role,
        isActive: u.isActive,
        mustChangePass: u.mustChangePass,
        createdAt: u.createdAt,
      })),
      total: result.total,
      page: p,
      limit: l,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить пользователя по ID' })
  @ApiResponse({ status: 200, description: 'Пользователь найден', type: UserItemResponse })
  @ApiResponse({ status: 404, description: 'Пользователь не найден', type: ApiErrorResponse })
  async getById(@Param('id') id: string) {
    const item = await this.repo.findById(id);
    if (!item) throw new NotFoundException('Пользователь не найден');
    return item;
  }

  @Post()
  @ApiOperation({ summary: 'Создать пользователя' })
  @ApiResponse({ status: 201, description: 'Пользователь создан', type: UserItemResponse })
  async create(@Body() body: CreateUserDto) {
    return this.createUserHandler.execute(body);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить пользователя' })
  @ApiResponse({ status: 200, description: 'Пользователь обновлён', type: UserItemResponse })
  @ApiResponse({ status: 404, description: 'Пользователь не найден', type: ApiErrorResponse })
  async update(@Param('id') id: string, @Body() body: UpdateUserDto) {
    return this.updateUserHandler.execute({ id, ...body });
  }

  @Post(':id/reset-password')
  @ApiOperation({ summary: 'Сбросить пароль пользователя' })
  @ApiResponse({ status: 201, description: 'Пароль сброшен', type: ApiSuccessResponse })
  @ApiResponse({ status: 404, description: 'Пользователь не найден', type: ApiErrorResponse })
  async resetPassword(@Param('id') id: string, @Body() body: ResetPasswordDto) {
    return this.resetPasswordHandler.execute({ userId: id, newPassword: body.newPassword });
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить пользователя' })
  @ApiResponse({ status: 200, description: 'Пользователь удалён', type: ApiSuccessResponse })
  @ApiResponse({ status: 404, description: 'Пользователь не найден', type: ApiErrorResponse })
  async delete(@Param('id') id: string) {
    return this.updateUserHandler.execute({ id, isActive: false });
  }
}
