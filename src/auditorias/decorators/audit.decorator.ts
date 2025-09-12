import { applyDecorators } from '@nestjs/common';
import { UseInterceptors } from '@nestjs/common';
import { AuditoriaInterceptor } from '../auditorias.interceptor';
export function Audit(action: string) {
  return applyDecorators(
    UseInterceptors(AuditoriaInterceptor)
  );
}