import { Controller, Get, Query, UseGuards, BadRequestException } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { RolesGuard } from '../../../infrastructure/auth/roles.guard';
import { Roles } from '../../../infrastructure/auth/roles.decorator';
import { GetSalesReportHandler } from '../../../application/content/handlers/report.handler';
import { ReportItemResponse, ApiErrorResponse } from '../../dto/api-response.dto';

@ApiTags('Admin / Reports')
@ApiBearerAuth('JWT')
@Controller('admin/reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'EDITOR')
export class AdminReportController {
  constructor(private readonly salesReport: GetSalesReportHandler) {}

  @Get('sales')
  @ApiOperation({ summary: 'Получить отчёт по продажам' })
  @ApiQuery({ name: 'dateFrom', required: true, description: 'Дата начала периода' })
  @ApiQuery({ name: 'dateTo', required: true, description: 'Дата окончания периода' })
  @ApiResponse({ status: 200, description: 'Отчёт по продажам', type: ReportItemResponse })
  @ApiResponse({ status: 400, description: 'Не указаны даты', type: ApiErrorResponse })
  async sales(@Query('dateFrom') dateFrom: string, @Query('dateTo') dateTo: string) {
    if (!dateFrom || !dateTo) throw new BadRequestException('dateFrom and dateTo required');
    return this.salesReport.execute(dateFrom, dateTo);
  }
}
