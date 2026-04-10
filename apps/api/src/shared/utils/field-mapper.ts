/**
 * Maps defined fields from source to a Prisma update input object.
 * Only includes fields that are not undefined.
 */
export function mapDefinedFields<T extends Record<string, unknown>>(
  source: Partial<T>,
  fields: (keyof T)[],
): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  for (const f of fields) {
    if (source[f] !== undefined) data[f as string] = source[f];
  }
  return data;
}
