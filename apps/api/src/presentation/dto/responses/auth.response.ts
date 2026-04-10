import { ApiProperty } from '@nestjs/swagger';
import { UserResponse } from './user.response';

export class AuthTokenResponse {
  @ApiProperty({ example: 'eyJhbGciOi...' }) accessToken: string;
  @ApiProperty({ example: 'eyJhbGciOi...' }) refreshToken: string;
}

export class AuthRefreshResponse {
  @ApiProperty({ example: 'eyJhbGciOi...' }) accessToken: string;
}

export class AuthTokenItemResponse {
  @ApiProperty({ type: AuthTokenResponse }) data: AuthTokenResponse;
}

export class AuthRefreshItemResponse {
  @ApiProperty({ type: AuthRefreshResponse }) data: AuthRefreshResponse;
}

export class AuthMeItemResponse {
  @ApiProperty({ type: UserResponse }) data: UserResponse;
}
