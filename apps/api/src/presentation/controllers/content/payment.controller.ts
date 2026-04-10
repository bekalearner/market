import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ListPaymentMethodsHandler } from '../../../application/content/handlers/content.handlers';
import { PaymentListResponse } from '../../dto/api-response.dto';

@ApiTags('Content')
@Controller('payment-methods')
export class PaymentController {
  constructor(private readonly listMethods: ListPaymentMethodsHandler) {}

  @Get()
  @ApiOperation({ summary: 'Список способов оплаты' })
  @ApiResponse({ status: 200, description: 'Список способов оплаты', type: PaymentListResponse })
  async list() { return this.listMethods.execute(true); }
}
