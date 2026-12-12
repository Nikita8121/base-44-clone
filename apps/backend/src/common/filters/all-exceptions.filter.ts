import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { ApiError } from '@app/contracts';
import type { Response } from 'express';

/** Every error leaves the API in the `ApiError` shape from `@app/contracts`. */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    let body: ApiError;

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const payload = exception.getResponse();
      if (typeof payload === 'string') {
        body = { statusCode, message: payload };
      } else {
        const { message, details } = payload as { message?: unknown; details?: unknown };
        body = {
          statusCode,
          message: Array.isArray(message)
            ? message.join(', ')
            : String(message ?? exception.message),
          ...(details !== undefined && { details }),
        };
      }
    } else {
      this.logger.error(exception instanceof Error ? exception.stack : String(exception));
      body = { statusCode: HttpStatus.INTERNAL_SERVER_ERROR, message: 'Internal server error' };
    }

    res.status(body.statusCode).json(body);
  }
}
