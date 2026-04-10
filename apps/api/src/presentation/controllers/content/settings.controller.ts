import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { GetStoreSettingsHandler } from '../../../application/content/handlers/content.handlers';
import { SettingsItemResponse } from '../../dto/api-response.dto';

@ApiTags('Content')
@Controller('settings')
export class SettingsController {
  constructor(private readonly getSettings: GetStoreSettingsHandler) {}

  @Get()
  @ApiOperation({ summary: 'Настройки магазина' })
  @ApiResponse({ status: 200, description: 'Настройки магазина', type: SettingsItemResponse })
  async get() { return this.getSettings.execute(); }
}
