import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ValidatePromoCodeHandler } from '../../../application/promotion/handlers/promo.handlers';
import { ValidatePromoDto } from '../../dto/promo-code.dto';
import { PromoValidationItemResponse } from '../../dto/api-response.dto';

@ApiTags('Promo')
@Controller('promo')
export class PromoController {
  constructor(private readonly validatePromo: ValidatePromoCodeHandler) {}

  @Post('validate')
  @HttpCode(200)
  @ApiOperation({ summary: 'Валидация промокода' })
  @ApiResponse({ status: 200, description: 'Результат валидации промокода', type: PromoValidationItemResponse })
  async validate(@Body() body: ValidatePromoDto) { return this.validatePromo.execute(body); }
}
