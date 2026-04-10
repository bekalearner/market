import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { GetDashboardHandler } from '../../../application/content/handlers/dashboard.handler';
import { DashboardItemResponse, ChartListResponse } from '../../dto/api-response.dto';

@ApiTags('Admin / Dashboard')
@ApiBearerAuth('JWT')
@Controller('admin/dashboard')
@UseGuards(JwtAuthGuard)
export class AdminDashboardController {
  constructor(private readonly getDashboard: GetDashboardHandler) {}

  @Get()
  @ApiOperation({ summary: 'Получить данные дашборда' })
  @ApiResponse({ status: 200, description: 'Данные дашборда', type: DashboardItemResponse })
  async get() { return this.getDashboard.execute(); }

  @Get('chart')
  @ApiOperation({ summary: 'Получить данные графика' })
  @ApiQuery({ name: 'period', required: false, description: 'week | month | year | 5years' })
  @ApiResponse({ status: 200, description: 'Данные графика', type: ChartListResponse })
  async chart(@Query('period') period?: string) { return this.getDashboard.getChartData(period || 'week'); }
}
