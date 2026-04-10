export class UserNotFoundException extends Error {
  constructor(identifier: string) {
    super(`Пользователь "${identifier}" не найден`);
    this.name = 'UserNotFoundException';
  }
}
