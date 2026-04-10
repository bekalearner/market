export class OrderNotFoundException extends Error {
  constructor(identifier: string) {
    super(`Заказ "${identifier}" не найден`);
    this.name = 'OrderNotFoundException';
  }
}
