import { ApiProperty } from '@nestjs/swagger';

// ── Pagination ──
export class PaginationMeta {
  @ApiProperty({ example: 1 }) page: number;
  @ApiProperty({ example: 20 }) limit: number;
  @ApiProperty({ example: 100 }) total: number;
  @ApiProperty({ example: 5 }) totalPages: number;
}

// ── Common responses ──
export class ApiErrorResponse {
  @ApiProperty({ example: 400 }) statusCode: number;
  @ApiProperty({ example: 'Описание ошибки' }) message: string;
  @ApiProperty({ example: 'BadRequestException' }) error: string;
}

export class ApiSuccessResponse {
  @ApiProperty({ example: true }) success: boolean;
}
