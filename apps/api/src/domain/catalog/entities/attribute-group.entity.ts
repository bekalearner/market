export type AttributeType = 'SELECT' | 'BOOLEAN' | 'TEXT' | 'NUMBER';

export class AttributeGroupEntity {
  constructor(
    public readonly id: string,
    public name: string,
    public slug: string,
    public type: AttributeType,
    public values: string[],
    public unit: string | null,
    public filterable: boolean,
    public sortOrder: number,
    public readonly createdAt: Date,
    public updatedAt: Date,
  ) {}
}
