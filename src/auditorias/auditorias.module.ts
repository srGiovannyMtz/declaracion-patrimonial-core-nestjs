// src/auditorias/auditorias.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuditoriasController } from './auditorias.controller';
import { AuditoriasService } from './auditorias.service';
import { Auditoria, AuditoriaSchema } from './entities/auditoria.entity';
import { AuditoriaInterceptor } from './auditorias.interceptor';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Auditoria.name, schema: AuditoriaSchema }])
  ],
  controllers: [AuditoriasController],
  providers: [AuditoriasService, AuditoriaInterceptor],
  exports: [AuditoriasService, AuditoriaInterceptor],
})
export class AuditoriasModule {}