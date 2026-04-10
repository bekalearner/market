import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationMeta } from './common.response';

export class DeliveryMethodResponse {
  @ApiProperty() id: string;
  @ApiProperty({ example: 'Курьер по Бишкеку' }) name: string;
  @ApiPropertyOptional() description: string | null;
  @ApiProperty({ example: 200 }) price: number;
  @ApiPropertyOptional({ example: 3000 }) freeFrom: number | null;
  @ApiProperty() sortOrder: number;
  @ApiProperty() isActive: boolean;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class DeliveryListResponse {
  @ApiProperty({ type: [DeliveryMethodResponse] }) data: DeliveryMethodResponse[];
  @ApiProperty() meta: PaginationMeta;
}

export class DeliveryItemResponse {
  @ApiProperty({ type: DeliveryMethodResponse }) data: DeliveryMethodResponse;
}
