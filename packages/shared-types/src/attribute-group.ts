export type AttributeType = 'SELECT' | 'BOOLEAN' | 'TEXT' | 'NUMBER';

export interface AttributeGroup {
  id: string;
  name: string;
  slug: string;
  type: AttributeType;
  values: string[];
  unit?: string | null;
  filterable: boolean;
  sortOrder: number;
  categoriesCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface FilterValue {
  value: string;
  count: number;
}

export interface FilterGroup {
  id: string;
  name: string;
  slug: string;
  type: AttributeType;
  unit?: string | null;
  values: FilterValue[];
}
