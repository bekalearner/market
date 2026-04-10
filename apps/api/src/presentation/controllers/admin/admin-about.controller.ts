import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from '../../../infrastructure/auth/roles.guard';
import { Roles } from '../../../infrastructure/auth/roles.decorator';
import { GetStoreSettingsHandler, UpdateStoreSettingsHandler } from '../../../application/content/handlers/content.handlers';
import { UpdateStoreSettingsDto } from '../../dto/settings.dto';
import { AboutItemResponse, UpdateAboutDto } from '../../dto/api-response.dto';

@ApiTags('Admin / About')
@ApiBearerAuth('JWT')
@Controller('admin/about')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'EDITOR')
export class AdminAboutController {
  constructor(
    private readonly getSettings: GetStoreSettingsHandler,
    private readonly updateSettings: UpdateStoreSettingsHandler,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Получить контент "О нас"' })
  @ApiResponse({ status: 200, description: 'Контент "О нас"', type: AboutItemResponse })
  async get() {
    const settings = await this.getSettings.execute();
    return settings.aboutContent ?? null;
  }

  @Patch()
  @ApiOperation({ summary: 'Обновить контент "О нас"' })
  @ApiResponse({ status: 200, description: 'Контент обновлён', type: AboutItemResponse })
  async update(@Body() body: UpdateAboutDto) {
    const dto = new UpdateStoreSettingsDto();
    dto.aboutContent = body as unknown as Record<string, unknown>;
    return this.updateSettings.execute(dto);
  }
}
