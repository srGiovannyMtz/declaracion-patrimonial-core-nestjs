import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
class Nivel {
  @Prop({
    enum: ['PRI', 'SEC', 'BCH', 'CTC', 'LIC', 'ESP', 'MAE', 'DOC'],
    required: true,
  })
  clave: string;

  @Prop({
    enum: [
      'PRIMARIA',
      'SECUNDARIA',
      'BACHILLERATO',
      'CARRERA TÉCNICA O COMERCIAL',
      'LICENCIATURA',
      'ESPECIALIDAD',
      'MAESTRÍA',
      'DOCTORADO',
    ],
    required: true,
  })
  valor: string;
}

@Schema()
class InstitucionEducativa {
  @Prop({ required: true })
  nombre: string;

  @Prop({ enum: ['MX', 'EX'], required: true })
  ubicacion: string;
}

@Schema()
class EscolaridadItem {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ type: () => Nivel, required: true })
  nivel: Nivel;

  @Prop({ type: () => InstitucionEducativa, required: true })
  institucionEducativa: InstitucionEducativa;

  @Prop({ required: true })
  carreraAreaConocimiento: string;

  @Prop({ enum: ['CURSANDO', 'FINALIZADO', 'TRUNCO'], required: true })
  estatus: string;

  @Prop({ enum: ['BOLETA', 'CERTIFICADO', 'CONSTANCIA', 'TITULO'], required: false })
  documentoObtenido: string;

  @Prop({ type: Date, required: false })
  fechaObtencion: Date;
}

@Schema()
export class DatosCurricularesDeclarante extends Document {
  @Prop({ type: [EscolaridadItem], required: true })
  escolaridad: EscolaridadItem[];

  @Prop()
  aclaracionesObservaciones: string;
}

export const DatosCurricularesDeclaranteSchema = SchemaFactory.createForClass(DatosCurricularesDeclarante);
