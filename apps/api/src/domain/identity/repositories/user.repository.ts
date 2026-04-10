import { UserEntity } from '../entities/user.entity';

export interface UserListFilter {
  search?: string;
  sort?: string;
  role?: string;
  isActive?: boolean;
}

export interface UserListResult {
  items: UserEntity[];
  total: number;
}

export interface IUserRepository {
  findById(id: string): Promise<UserEntity | null>;
  findByUsername(username: string): Promise<UserEntity | null>;
  findMany(page: number, limit: number): Promise<{ items: UserEntity[]; total: number }>;
  findAllAdmin(filter: UserListFilter, page: number, limit: number): Promise<UserListResult>;
  create(entity: Omit<UserEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserEntity>;
  update(id: string, entity: Partial<UserEntity>): Promise<UserEntity>;
  delete(id: string): Promise<void>;
  count(): Promise<number>;
}

export const USER_REPOSITORY = 'IUserRepository';
