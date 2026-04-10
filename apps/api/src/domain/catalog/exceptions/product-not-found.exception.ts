export class ProductNotFoundException extends Error {
  constructor(identifier: string) {
    super(`Товар "${identifier}" не найден`);
    this.name = 'ProductNotFoundException';
  }
}
