import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationMeta } from './common.response';

export class PromoCodeResponse {
  @ApiProperty() id: string;
  @ApiProperty({ example: 'WELCOME500' }) code: string;
  @ApiProperty({ example: 'FIXED' }) discountType: string;
  @ApiProperty({ example: 500 }) discountValue: number;
  @ApiPropertyOptional() minOrderAmount: number | null;
  @ApiPropertyOptional() maxDiscount: number | null;
  @ApiPropertyOptional() usageLimit: number | null;
  @ApiProperty({ example: 5 }) usageCount: number;
  @ApiProperty() startsAt: Date;
  @ApiProperty() expiresAt: Date;
  @ApiProperty() isActive: boolean;
  @ApiProperty() createdAt: Date;
}

export class PromoCodeListResponse {
  @ApiProperty({ type: [PromoCodeResponse] }) data: PromoCodeResponse[];
  @ApiProperty() meta: PaginationMeta;
}

export class PromoCodeItemResponse {
  @ApiProperty({ type: PromoCodeResponse }) data: PromoCodeResponse;
}

export class PromoValidationResponse {
  @ApiProperty({ example: true }) valid: boolean;
  @ApiPropertyOptional({ example: 'FIXED' }) discountType?: string;
  @ApiPropertyOptional({ example: 500 }) discountValue?: number;
  @ApiPropertyOptional({ example: 500 }) discountAmount?: number;
  @ApiPropertyOptional({ example: 'Промокод не найден' }) message?: string;
}

export class PromoValidationItemResponse {
  @ApiProperty({ type: PromoValidationResponse }) data: PromoValidationResponse;
}
