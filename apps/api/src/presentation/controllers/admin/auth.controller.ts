import { Controller, Post, Get, Patch, Body, UseGuards, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import {
  LoginHandler,
  RefreshTokenHandler,
  ChangePasswordHandler,
  GetCurrentUserHandler,
  UpdateUserHandler,
} from '../../../application/identity/handlers/identity.handlers';
import { JwtAuthGuard } from '../../../infrastructure/auth/jwt-auth.guard';
import { CurrentUser } from '../../../infrastructure/auth/current-user.decorator';
import { LoginDto, RefreshTokenDto, ChangePasswordDto } from '../../dto/auth.dto';
import { AuthTokenItemResponse, AuthRefreshItemResponse, AuthMeItemResponse, ApiSuccessResponse, ApiErrorResponse } from '../../dto/api-response.dto';

@ApiTags('Auth')
@Controller('admin/auth')
export class AuthController {
  constructor(
    private readonly loginHandler: LoginHandler,
    private readonly refreshTokenHandler: RefreshTokenHandler,
    private readonly changePasswordHandler: ChangePasswordHandler,
    private readonly getCurrentUserHandler: GetCurrentUserHandler,
    private readonly updateUserHandler: UpdateUserHandler,
  ) {}

  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'Авторизация' })
  @ApiResponse({ status: 200, description: 'Успешная авторизация', type: AuthTokenItemResponse })
  @ApiResponse({ status: 401, description: 'Неверные учётные данные', type: ApiErrorResponse })
  async login(@Body() body: LoginDto) {
    return this.loginHandler.execute({ username: body.username, password: body.password });
  }

  @Post('refresh')
  @HttpCode(200)
  @ApiOperation({ summary: 'Обновить токен' })
  @ApiResponse({ status: 200, description: 'Токен обновлён', type: AuthRefreshItemResponse })
  @ApiResponse({ status: 401, description: 'Невалидный refresh-токен', type: ApiErrorResponse })
  async refresh(@Body() body: RefreshTokenDto) {
    return this.refreshTokenHandler.execute({ refreshToken: body.refreshToken });
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Получить текущего пользователя' })
  @ApiResponse({ status: 200, description: 'Данные пользователя', type: AuthMeItemResponse })
  @ApiResponse({ status: 401, description: 'Не авторизован', type: ApiErrorResponse })
  async me(@CurrentUser('id') userId: string) {
    return this.getCurrentUserHandler.execute(userId);
  }

  @Post('change-password')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @HttpCode(200)
  @ApiOperation({ summary: 'Сменить пароль' })
  @ApiResponse({ status: 200, description: 'Пароль изменён', type: ApiSuccessResponse })
  @ApiResponse({ status: 400, description: 'Неверный старый пароль', type: ApiErrorResponse })
  async changePassword(
    @CurrentUser('id') userId: string,
    @Body() body: ChangePasswordDto,
  ) {
    return this.changePasswordHandler.execute({
      userId,
      oldPassword: body.oldPassword,
      newPassword: body.newPassword,
    });
  }

  @Patch('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT')
  @HttpCode(200)
  @ApiOperation({ summary: 'Обновить свой профиль' })
  @ApiResponse({ status: 200, description: 'Профиль обновлён' })
  async updateProfile(
    @CurrentUser('id') userId: string,
    @Body() body: { displayName?: string; username?: string },
  ) {
    return this.updateUserHandler.execute({ id: userId, displayName: body.displayName, username: body.username });
  }
}
