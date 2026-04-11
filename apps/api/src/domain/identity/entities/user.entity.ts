export type UserRoleType = 'SUPERADMIN' | 'ADMIN' | 'EDITOR' | 'SELLER';

export class UserEntity {
  constructor(
    public readonly id: string,
    public username: string,
    public passwordHash: string,
    public displayName: string,
    public role: UserRoleType,
    public isActive: boolean,
    public mustChangePass: boolean,
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}

  changePassword(newHash: string): void {
    this.passwordHash = newHash;
    this.mustChangePass = false;
  }

  resetPassword(newHash: string): void {
    this.passwordHash = newHash;
    this.mustChangePass = true;
  }

  activate(): void {
    this.isActive = true;
  }

  deactivate(): void {
    this.isActive = false;
  }
}
