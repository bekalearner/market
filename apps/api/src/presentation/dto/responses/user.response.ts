import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationMeta } from './common.response';

export class UserResponse {
  @ApiProperty() id: string;
  @ApiProperty({ example: 'admin' }) username: string;
  @ApiProperty({ example: 'Администратор' }) displayName: string;
  @ApiProperty({ example: 'ADMIN' }) role: string;
  @ApiProperty() isActive: boolean;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
}

export class UserListResponse {
  @ApiProperty({ type: [UserResponse] }) data: UserResponse[];
  @ApiProperty() meta: PaginationMeta;
}

export class UserItemResponse {
  @ApiProperty({ type: UserResponse }) data: UserResponse;
}

export class CreateUserDto {
  @ApiProperty({ example: 'editor1' }) username: string;
  @ApiProperty({ example: 'password123' }) password: string;
  @ApiProperty({ example: 'Редактор' }) displayName: string;
  @ApiProperty({ example: 'EDITOR', enum: ['ADMIN', 'EDITOR', 'VIEWER'] }) role: string;
}

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'Редактор' }) displayName?: string;
  @ApiPropertyOptional({ example: 'EDITOR', enum: ['ADMIN', 'EDITOR', 'VIEWER'] }) role?: string;
  @ApiPropertyOptional({ example: true }) isActive?: boolean;
}

export class ResetPasswordDto {
  @ApiProperty({ example: 'newPassword123' }) newPassword: string;
}
