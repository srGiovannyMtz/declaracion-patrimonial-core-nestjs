import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Auditoria, AuditoriaSchema } from 'src/auditorias/entities/auditoria.entity';
import { DeclaracionSchema } from 'src/declaraciones/schemas/declaracion.schema';
import { ReportesController } from './reportes.controller';
import { ReportesService } from './reportes.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'declaraciones', schema: DeclaracionSchema },
      { name: Auditoria.name, schema: AuditoriaSchema },
    ]),
  ],
  controllers: [ReportesController],
  providers: [ReportesService],
  exports: [ReportesService],
})
export class ReportesModule {}
