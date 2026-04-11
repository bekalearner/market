import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from '../../../infrastructure/auth/roles.guard';
import { Roles } from '../../../infrastructure/auth/roles.decorator';
import { GetStoreSettingsHandler, UpdateStoreSettingsHandler } from '../../../application/content/handlers/content.handlers';
import { UpdateStoreSettingsDto } from '../../dto/settings.dto';
import { SettingsItemResponse } from '../../dto/api-response.dto';

@ApiTags('Admin / Settings')
@ApiBearerAuth('JWT')
@Controller('admin/settings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminSettingsController {
  constructor(
    private readonly getSettings: GetStoreSettingsHandler,
    private readonly updateSettings: UpdateStoreSettingsHandler,
  ) {}

  @Get()
  @Roles('SELLER', 'EDITOR')
  @ApiOperation({ summary: 'Получить настройки магазина' })
  @ApiResponse({ status: 200, description: 'Настройки магазина', type: SettingsItemResponse })
  async get() { return this.getSettings.execute(); }

  @Patch()
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Обновить настройки магазина' })
  @ApiResponse({ status: 200, description: 'Настройки обновлены', type: SettingsItemResponse })
  async update(@Body() body: UpdateStoreSettingsDto) { return this.updateSettings.execute(body); }
}
