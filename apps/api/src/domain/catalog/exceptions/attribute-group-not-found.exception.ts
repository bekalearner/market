export class AttributeGroupNotFoundException extends Error {
  constructor(identifier: string) {
    super(`Группа атрибутов "${identifier}" не найдена`);
    this.name = 'AttributeGroupNotFoundException';
  }
}
