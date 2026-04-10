import { ApiProperty } from '@nestjs/swagger';

export class UploadResponse {
  @ApiProperty({ example: '/uploads/1775326401890-g84aw3izu8g.png' }) url: string;
}

export class UploadItemResponse {
  @ApiProperty({ type: UploadResponse }) data: UploadResponse;
}

export class UploadMultipleResponse {
  @ApiProperty({ type: [UploadResponse] }) data: UploadResponse[];
}

export class DeleteFileDto {
  @ApiProperty({ example: '/uploads/1775326401890-g84aw3izu8g.png' }) url: string;
}
