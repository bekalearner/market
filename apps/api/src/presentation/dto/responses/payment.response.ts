import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationMeta } from './common.response';

export class PaymentMethodResponse {
  @ApiProperty() id: string;
  @ApiProperty({ example: 'Наличными' }) name: string;
  @ApiPropertyOptional() description: string | null;
  @ApiPropertyOptional() icon: string | null;
  @ApiProperty() sortOrder: number;
  @ApiProperty() isActive: boolean;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class PaymentListResponse {
  @ApiProperty({ type: [PaymentMethodResponse] }) data: PaymentMethodResponse[];
  @ApiProperty() meta: PaginationMeta;
}

export class PaymentItemResponse {
  @ApiProperty({ type: PaymentMethodResponse }) data: PaymentMethodResponse;
}
