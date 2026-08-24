import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

function sanitizeResponseData(data: any): any {
  if (data === null || data === undefined) {
    return data;
  }
  if (typeof data === 'bigint') {
    return Number(data);
  }
  if (data instanceof Date) {
    return data.toISOString();
  }
  if (Array.isArray(data)) {
    return data.map(sanitizeResponseData);
  }
  if (typeof data === 'object') {
    const sanitized: any = {};
    for (const key of Object.keys(data)) {
      sanitized[key] = sanitizeResponseData(data[key]);
    }
    return sanitized;
  }
  return data;
}

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data) => {
        const sanitized = sanitizeResponseData(data);
        return {
          success: true,
          data: sanitized,
        };
      }),
    );
  }
}
