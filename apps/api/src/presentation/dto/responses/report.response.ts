import { ApiProperty } from '@nestjs/swagger';

export class SalesReportItemSchema {
  @ApiProperty() productId: string;
  @ApiProperty({ example: 'Чайник электрический' }) productName: string;
  @ApiProperty({ example: 5 }) quantitySold: number;
  @ApiProperty({ example: 10500 }) totalRevenue: number;
  @ApiProperty({ example: 500 }) totalDiscount: number;
}

export class SalesReportResponse {
  @ApiProperty({ example: '2026-04-01' }) dateFrom: string;
  @ApiProperty({ example: '2026-04-05' }) dateTo: string;
  @ApiProperty({ type: [SalesReportItemSchema] }) items: SalesReportItemSchema[];
  @ApiProperty({ example: 25 }) totalQuantity: number;
  @ApiProperty({ example: 85000 }) totalRevenue: number;
  @ApiProperty({ example: 3000 }) totalDiscount: number;
  @ApiProperty({ example: 12 }) ordersCount: number;
}

export class ReportItemResponse {
  @ApiProperty({ type: SalesReportResponse }) data: SalesReportResponse;
}
