import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class DomainExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DomainExceptionFilter.name);

  private readonly exceptionMap: Record<string, number> = {
    ProductNotFoundException: HttpStatus.NOT_FOUND,
    CategoryNotFoundException: HttpStatus.NOT_FOUND,
    AttributeGroupNotFoundException: HttpStatus.NOT_FOUND,
    OrderNotFoundException: HttpStatus.NOT_FOUND,
    UserNotFoundException: HttpStatus.NOT_FOUND,
    InvalidCredentialsException: HttpStatus.UNAUTHORIZED,
    InvalidStatusTransitionException: HttpStatus.BAD_REQUEST,
    ForbiddenException: HttpStatus.FORBIDDEN,
    UnauthorizedException: HttpStatus.UNAUTHORIZED,
    ValidationError: HttpStatus.BAD_REQUEST,
  };

  catch(exception: Error, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const exc = exception as Error & { status?: number; statusCode?: number };
    const status = this.exceptionMap[exception.name] ||
      exc.status ||
      exc.statusCode ||
      HttpStatus.INTERNAL_SERVER_ERROR;

    if (status === HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(exception.message, exception.stack);
    }

    response.status(status).json({
      statusCode: status,
      message: exception.message || 'Internal server error',
      error: exception.name,
    });
  }
}
