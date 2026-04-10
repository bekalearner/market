export class InvalidStatusTransitionException extends Error {
  constructor(from: string, to: string) {
    super(`Невозможно сменить статус с "${from}" на "${to}"`);
    this.name = 'InvalidStatusTransitionException';
  }
}
