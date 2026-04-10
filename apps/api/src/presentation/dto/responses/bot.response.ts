import { ApiProperty } from '@nestjs/swagger';

export class OrderCountsResponse {
  @ApiProperty({ example: 3 }) NEW: number;
  @ApiProperty({ example: 2 }) PROCESSING: number;
  @ApiProperty({ example: 8 }) COMPLETED: number;
  @ApiProperty({ example: 1 }) CANCELLED: number;
  @ApiProperty({ example: 14 }) total: number;
}

export class OrderCountsItemResponse {
  @ApiProperty({ type: OrderCountsResponse }) data: OrderCountsResponse;
}
