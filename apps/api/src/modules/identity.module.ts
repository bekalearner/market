import { Module } from '@nestjs/common';
import { AuthModule } from '../infrastructure/auth/auth.module';
import { USER_REPOSITORY } from '../domain/identity/repositories/user.repository';
import { PrismaUserRepository } from '../infrastructure/persistence/repositories/prisma-user.repository';
import {
  LoginHandler,
  RefreshTokenHandler,
  CreateUserHandler,
  UpdateUserHandler,
  ChangePasswordHandler,
  ResetPasswordHandler,
  GetCurrentUserHandler,
  ListUsersHandler,
} from '../application/identity/handlers/identity.handlers';
import { AuthController } from '../presentation/controllers/admin/auth.controller';
import { AdminUsersController } from '../presentation/controllers/admin/admin-users.controller';
import { UploadController } from '../presentation/controllers/admin/upload.controller';
import { StorageModule } from '../infrastructure/storage/storage.module';

@Module({
  imports: [AuthModule, StorageModule],
  controllers: [AuthController, AdminUsersController, UploadController],
  providers: [
    { provide: USER_REPOSITORY, useClass: PrismaUserRepository },
    LoginHandler,
    RefreshTokenHandler,
    CreateUserHandler,
    UpdateUserHandler,
    ChangePasswordHandler,
    ResetPasswordHandler,
    GetCurrentUserHandler,
    ListUsersHandler,
  ],
  exports: [USER_REPOSITORY],
})
export class IdentityModule {}
