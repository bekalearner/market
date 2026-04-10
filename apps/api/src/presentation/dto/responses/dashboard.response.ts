import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class DashboardStatsSchema {
  @ApiProperty({ example: 30 }) totalProducts: number;
  @ApiProperty({ example: 28 }) activeProducts: number;
  @ApiProperty({ example: 2 }) outOfStock: number;
  @ApiProperty({ example: 15 }) totalOrders: number;
  @ApiProperty({ example: 3 }) newOrders: number;
  @ApiProperty({ example: 2 }) processingOrders: number;
  @ApiProperty({ example: 5 }) totalUsers: number;
}

export class DashboardPeriodSchema {
  @ApiProperty({ example: 45000 }) revenue: number;
  @ApiProperty({ example: 2500 }) discount: number;
  @ApiProperty({ example: 42500 }) netRevenue: number;
  @ApiProperty({ example: 8 }) orders: number;
}

export class DashboardPeriodsSchema {
  @ApiProperty() today: DashboardPeriodSchema;
  @ApiProperty() last7days: DashboardPeriodSchema;
  @ApiProperty() last30days: DashboardPeriodSchema;
}

export class DashboardRecentOrderSchema {
  @ApiProperty() id: string;
  @ApiProperty({ example: 'ORD-20260405-001' }) orderNumber: string;
  @ApiProperty({ example: 'NEW' }) status: string;
  @ApiProperty({ example: 'Айбек' }) firstName: string;
  @ApiPropertyOptional({ example: 'Асанов' }) lastName: string | null;
  @ApiProperty({ example: '+996555111111' }) phone: string;
  @ApiProperty({ example: 4400 }) total: number;
  @ApiProperty({ example: 3 }) itemsCount: number;
  @ApiProperty() createdAt: Date;
}

export class DashboardResponse {
  @ApiProperty() stats: DashboardStatsSchema;
  @ApiProperty() periods: DashboardPeriodsSchema;
  @ApiProperty({ example: { NEW: 3, PROCESSING: 2, COMPLETED: 8, CANCELLED: 1, total: 14 } }) ordersCount: Record<string, number>;
  @ApiProperty({ type: [DashboardRecentOrderSchema] }) recentOrders: DashboardRecentOrderSchema[];
}

export class ChartDataPointSchema {
  @ApiProperty({ example: '5 апр.' }) label: string;
  @ApiProperty({ example: 15000 }) revenue: number;
  @ApiProperty({ example: 500 }) discount: number;
  @ApiProperty({ example: 3 }) orders: number;
}

export class DashboardItemResponse {
  @ApiProperty({ type: DashboardResponse }) data: DashboardResponse;
}

export class ChartListResponse {
  @ApiProperty({ type: [ChartDataPointSchema] }) data: ChartDataPointSchema[];
}
