import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';

@Injectable()
export class InternalKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const key = request.headers['x-internal-key'];
    if (key !== process.env.API_INTERNAL_KEY) {
      throw new ForbiddenException('Invalid internal key');
    }
    return true;
  }
}
