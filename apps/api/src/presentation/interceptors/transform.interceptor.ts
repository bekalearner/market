import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable, map } from 'rxjs';

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(
      map((data) => {
        if (data && typeof data === 'object' && 'data' in data) {
          return data;
        }
        if (data && typeof data === 'object' && 'items' in data && 'total' in data && 'page' in data) {
          const { items, total, page, limit } = data as { items: unknown[]; total: number; page: number; limit: number };
          const totalPages = limit ? Math.ceil(total / limit) : 1;
          return {
            data: items,
            meta: { page: page || 1, limit: limit || total, total, totalPages },
          };
        }
        return { data };
      }),
    );
  }
}
