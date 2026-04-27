import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { AuditoriasService } from './auditorias.service';

@Injectable()
export class AuditoriaInterceptor implements NestInterceptor {
  constructor(private readonly auditService: AuditoriasService) {}
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    console.log(request.user);
    const start = Date.now();
    const ip = this.getClientIp(request);
    const userAgent = request.get('user-agent') || '';
    const usuario =
      request.user?.usuario?.usuario ??
      request.user?.num_empleado ??
      request.user?.email ??
      'ACCION_SIN_AUTENTICACION';

    if (this.shouldExclude(request.url)) {
      return next.handle();
    }

    return next.handle().pipe(
      tap(async (data) => {
        const duration = Date.now() - start;
        try {
          await this.auditService.createLog({
            usuario,
            ip,
            user_agent: userAgent,
            endpoint: request.url,
            method: request.method,
            params: this.sanitizeParams(request.query, request.body),
            status_code: response.statusCode,
            response_time: duration,
            consulta: this.getConsultaDescription(request),
          });
        } catch (error) {
          console.error('Error creando log de auditoría (success):', error);
        }
      }),
      catchError((err) => {
        const duration = Date.now() - start;
        const statusCode = err.getStatus ? err.getStatus() : 500;

        this.auditService
          .createLog({
            usuario,
            ip,
            user_agent: userAgent,
            endpoint: request.url,
            method: request.method,
            params: this.sanitizeParams(request.query, request.body),
            status_code: statusCode,
            response_time: duration,
            consulta: `ERROR: ${err.message}`,
          })
          .catch((auditError) => {
            console.error(
              'Error creando log de auditoría (error):',
              auditError,
            );
          });

        return throwError(() => err);
      }),
    );
  }

  private getClientIp(request: any): string {
    return (
      request.ip ||
      request.connection?.remoteAddress ||
      request.socket?.remoteAddress ||
      request.headers['x-forwarded-for']?.split(',')[0] ||
      'unknown'
    );
  }

  private shouldExclude(url: string): boolean {
    const excludedEndpoints = ['/health', '/metrics', '/favicon.ico'];
    return excludedEndpoints.some((endpoint) => url.startsWith(endpoint));
  }

  private sanitizeParams(query: any, body: any): any {
    const sanitized = JSON.parse(JSON.stringify({ ...query, ...body }));
    const sensitiveKeys = [
      'password',
      'token',
      'access_token',
      'refresh_token',
    ];

    const clean = (obj: any) => {
      for (const key in obj) {
        if (sensitiveKeys.includes(key)) {
          obj[key] = '[REDACTED]';
        } else if (typeof obj[key] === 'object') {
          clean(obj[key]);
        }
      }
    };
    clean(sanitized);
    return sanitized;
  }

  private getConsultaDescription(request: any): string {
    if (request.url.includes('/cna-agua')) {
      return `CNA para cuenta ${request.query.cuenta || 'N/A'}`;
    }
    return `${request.method} ${request.url}`;
  }
}
