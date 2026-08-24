import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | object = 'Internal server error';
    let code = 'INTERNAL_SERVER_ERROR';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === 'object' && res !== null) {
        message = (res as any).message || res;
        code = (res as any).error || exception.name;
      } else {
        message = res;
        code = exception.name;
      }
    } else if (exception && typeof exception === 'object' && 'code' in exception) {
      // Prisma error handling
      const prismaCode = (exception as any).code;
      if (prismaCode === 'P2002') {
        status = HttpStatus.CONFLICT;
        message = `Unique constraint violation on ${(exception as any).meta?.target || 'field'}`;
        code = 'CONFLICT';
      } else if (prismaCode === 'P2025') {
        status = HttpStatus.NOT_FOUND;
        message = 'Requested record was not found';
        code = 'NOT_FOUND';
      } else if (prismaCode === 'P2003') {
        status = HttpStatus.BAD_REQUEST;
        message = 'Foreign key constraint failure';
        code = 'FOREIGN_KEY_VIOLATION';
      } else {
        this.logger.error(`Database error: ${(exception as any).message}`, (exception as any).stack);
      }
    } else {
      this.logger.error(`Unhandled exception: ${exception}`, (exception as any)?.stack);
    }

    response.status(status).json({
      success: false,
      statusCode: status,
      code,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
