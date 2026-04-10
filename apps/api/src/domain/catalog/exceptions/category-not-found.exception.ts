export class CategoryNotFoundException extends Error {
  constructor(identifier: string) {
    super(`Категория "${identifier}" не найдена`);
    this.name = 'CategoryNotFoundException';
  }
}
