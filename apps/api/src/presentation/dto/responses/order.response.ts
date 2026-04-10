import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationMeta } from './common.response';

export class OrderItemSchema {
  @ApiProperty() id: string;
  @ApiProperty() productId: string;
  @ApiProperty({ example: 'Чайник электрический' }) name: string;
  @ApiPropertyOptional() variantName: string | null;
  @ApiProperty({ example: 2100 }) price: number;
  @ApiProperty({ example: 2 }) quantity: number;
  @ApiProperty({ example: 4200 }) total: number;
}

export class OrderResponse {
  @ApiProperty() id: string;
  @ApiProperty({ example: 'ORD-20260405-001' }) orderNumber: string;
  @ApiProperty({ example: 'NEW' }) status: string;
  @ApiProperty({ example: 'Айбек' }) firstName: string;
  @ApiPropertyOptional({ example: 'Асанов' }) lastName: string | null;
  @ApiProperty({ example: '+996555111111' }) phone: string;
  @ApiPropertyOptional() email: string | null;
  @ApiPropertyOptional() deliveryMethodName: string | null;
  @ApiPropertyOptional() paymentMethodName: string | null;
  @ApiProperty({ example: 200 }) deliveryCost: number;
  @ApiProperty({ example: 0 }) discount: number;
  @ApiProperty({ example: 4200 }) subtotal: number;
  @ApiProperty({ example: 4400 }) total: number;
  @ApiProperty({ type: [OrderItemSchema] }) items: OrderItemSchema[];
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class OrderListResponse {
  @ApiProperty({ type: [OrderResponse] }) data: OrderResponse[];
  @ApiProperty() meta: PaginationMeta;
}

export class OrderItemResponseWrap {
  @ApiProperty({ type: OrderResponse }) data: OrderResponse;
}

export class OrderStatusResponse {
  @ApiProperty({ example: 'ORD-20260405-001' }) orderNumber: string;
  @ApiProperty({ example: 'NEW' }) status: string;
  @ApiProperty({ example: 4400 }) total: number;
}

export class OrderStatusItemResponse {
  @ApiProperty({ type: OrderStatusResponse }) data: OrderStatusResponse;
}

