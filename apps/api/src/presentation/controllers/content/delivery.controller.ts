import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ListDeliveryMethodsHandler } from '../../../application/content/handlers/content.handlers';
import { DeliveryListResponse } from '../../dto/api-response.dto';

@ApiTags('Content')
@Controller('delivery-methods')
export class DeliveryController {
  constructor(private readonly listMethods: ListDeliveryMethodsHandler) {}

  @Get()
  @ApiOperation({ summary: 'Список способов доставки' })
  @ApiResponse({ status: 200, description: 'Список способов доставки', type: DeliveryListResponse })
  async list() { return this.listMethods.execute(true); }
}
