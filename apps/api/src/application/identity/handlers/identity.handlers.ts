import { Injectable, Inject, ConflictException, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { USER_REPOSITORY } from '../../../domain/identity/repositories/user.repository';
import type { IUserRepository } from '../../../domain/identity/repositories/user.repository';
import { UserEntity, UserRoleType } from '../../../domain/identity/entities/user.entity';
import { InvalidCredentialsException } from '../../../domain/identity/exceptions/invalid-credentials.exception';
import { UserNotFoundException } from '../../../domain/identity/exceptions/user-not-found.exception';

/* ------------------------------------------------------------------ */
/*  LoginHandler                                                      */
/* ------------------------------------------------------------------ */

@Injectable()
export class LoginHandler {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async execute(data: { username: string; password: string }) {
    const user = await this.userRepo.findByUsername(data.username);
    if (!user || !user.isActive) {
      throw new InvalidCredentialsException();
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new InvalidCredentialsException();
    }

    const payload = { sub: user.id, username: user.username, role: user.role };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET || 'change-me-refresh',
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        role: user.role,
        mustChangePass: user.mustChangePass,
      },
    };
  }
}

/* ------------------------------------------------------------------ */
/*  RefreshTokenHandler                                               */
/* ------------------------------------------------------------------ */

@Injectable()
export class RefreshTokenHandler {
  constructor(private readonly jwtService: JwtService) {}

  async execute(data: { refreshToken: string }) {
    try {
      const payload = this.jwtService.verify(data.refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'change-me-refresh',
      });
      const accessToken = this.jwtService.sign({
        sub: payload.sub,
        username: payload.username,
        role: payload.role,
      });
      return { accessToken };
    } catch {
      throw new UnauthorizedException('Невалидный refresh token');
    }
  }
}

/* ------------------------------------------------------------------ */
/*  CreateUserHandler                                                 */
/* ------------------------------------------------------------------ */

@Injectable()
export class CreateUserHandler {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
  ) {}

  async execute(data: { username: string; password: string; displayName: string; role: string }) {
    const existing = await this.userRepo.findByUsername(data.username);
    if (existing) {
      throw new ConflictException('Пользователь с таким логином уже существует');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await this.userRepo.create({
      username: data.username,
      passwordHash,
      displayName: data.displayName,
      role: data.role as UserRoleType,
      isActive: true,
      mustChangePass: true,
    } as Omit<UserEntity, 'id' | 'createdAt' | 'updatedAt'>);

    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      isActive: user.isActive,
      mustChangePass: user.mustChangePass,
    };
  }
}

/* ------------------------------------------------------------------ */
/*  UpdateUserHandler                                                 */
/* ------------------------------------------------------------------ */

@Injectable()
export class UpdateUserHandler {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
  ) {}

  async execute(data: { id: string; username?: string; displayName?: string; role?: string; isActive?: boolean }) {
    const user = await this.userRepo.findById(data.id);
    if (!user) throw new UserNotFoundException(data.id);

    if (data.username && data.username !== user.username) {
      const existing = await this.userRepo.findByUsername(data.username);
      if (existing) throw new ConflictException('Пользователь с таким логином уже существует');
    }

    const updates: Partial<UserEntity> = {};
    if (data.username !== undefined) updates.username = data.username;
    if (data.displayName !== undefined) updates.displayName = data.displayName;
    if (data.role !== undefined) updates.role = data.role as UserRoleType;
    if (data.isActive !== undefined) updates.isActive = data.isActive;

    return this.userRepo.update(data.id, updates);
  }
}

/* ------------------------------------------------------------------ */
/*  ChangePasswordHandler                                             */
/* ------------------------------------------------------------------ */

@Injectable()
export class ChangePasswordHandler {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
  ) {}

  async execute(data: { userId: string; oldPassword: string; newPassword: string }) {
    const user = await this.userRepo.findById(data.userId);
    if (!user) throw new UserNotFoundException(data.userId);

    const isValid = await bcrypt.compare(data.oldPassword, user.passwordHash);
    if (!isValid) throw new BadRequestException('Неверный текущий пароль');

    const newHash = await bcrypt.hash(data.newPassword, 10);
    user.changePassword(newHash);
    await this.userRepo.update(user.id, { passwordHash: user.passwordHash, mustChangePass: false });

    return { success: true };
  }
}

/* ------------------------------------------------------------------ */
/*  ResetPasswordHandler                                              */
/* ------------------------------------------------------------------ */

@Injectable()
export class ResetPasswordHandler {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
  ) {}

  async execute(data: { userId: string }) {
    const user = await this.userRepo.findById(data.userId);
    if (!user) throw new UserNotFoundException(data.userId);

    // Генерируем случайный 8-символьный пароль
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    const tempPassword = Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');

    const newHash = await bcrypt.hash(tempPassword, 10);
    user.resetPassword(newHash);
    await this.userRepo.update(user.id, { passwordHash: user.passwordHash, mustChangePass: true });

    return { success: true, tempPassword };
  }
}

/* ------------------------------------------------------------------ */
/*  GetCurrentUserHandler                                             */
/* ------------------------------------------------------------------ */

@Injectable()
export class GetCurrentUserHandler {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
  ) {}

  async execute(userId: string) {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new UserNotFoundException(userId);
    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      isActive: user.isActive,
      mustChangePass: user.mustChangePass,
      createdAt: user.createdAt,
    };
  }
}

/* ------------------------------------------------------------------ */
/*  ListUsersHandler                                                  */
/* ------------------------------------------------------------------ */

@Injectable()
export class ListUsersHandler {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepo: IUserRepository,
  ) {}

  async execute(page: number = 1, limit: number = 20) {
    const result = await this.userRepo.findMany(page, limit);
    return {
      items: result.items.map((u) => ({
        id: u.id,
        username: u.username,
        displayName: u.displayName,
        role: u.role,
        isActive: u.isActive,
        mustChangePass: u.mustChangePass,
        createdAt: u.createdAt,
      })),
      total: result.total,
      page,
      limit,
    };
  }
}
