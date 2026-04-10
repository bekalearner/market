export class InvalidCredentialsException extends Error {
  constructor() {
    super('Неверный логин или пароль');
    this.name = 'InvalidCredentialsException';
  }
}
