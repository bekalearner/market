export function paginationArgs(page: number, limit: number) {
  return { skip: (page - 1) * limit, take: limit };
}

export function paginatedResult<T>(items: T[], total: number, page: number, limit: number) {
  return { items, total, page, limit };
}
