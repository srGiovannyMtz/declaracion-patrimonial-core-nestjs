import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, FilterQuery, UpdateQuery, Types } from 'mongoose';
import { Metadata, MetadataSchema } from './metadata.schema';
import { DeclaracionAnswer, DeclaracionAnswerSchema } from './declaracionAnswer.schema';
import { EstatusDeclaracionEnum } from 'src/_utils/enum/estatusDeclaracion.enum';

export type DeclaracionDocumento = Declaracion & Document & {
  _id: Types.ObjectId; // 🔥 tipamos _id para que TS lo reconozca
};

@Schema({ timestamps: true })
export class Declaracion {
  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
  usuario: Types.ObjectId;

  @Prop({ required: false, type: MetadataSchema })
  metadata: Metadata;

  @Prop({ type: DeclaracionAnswerSchema })
  declaracion: DeclaracionAnswer;

  @Prop({ required: false })
  finalizedAt: Date;

  @Prop({ required: true, enum: EstatusDeclaracionEnum })
  estatusDeclaracion: EstatusDeclaracionEnum;

  /** Ejercicio fiscal declarado. Reutilización de respuestas solo considera declaraciones concluidas con `year` >= 2025 (ver `DECLARACION_YEAR_MIN_REUTILIZAR_RESPUESTAS`). */
  @Prop({ required: true })
  year: number;

  @Prop({ default: true })
  transparencia: boolean;

  @Prop({ required: false })
  motivoBaja: string;

  @Prop({ required: false })
  fechaBaja: Date;

  @Prop({ type: Types.ObjectId, ref: 'usuarios', required: false })
  dadoDeBajaPor: Types.ObjectId;

  @Prop({ required: false })
  dadoDeBajaPorNombre: string;
}

export const DeclaracionSchema = SchemaFactory.createForClass(Declaracion);

// pre-hook para updateOne
DeclaracionSchema.pre('updateOne', function (this: FilterQuery<DeclaracionDocumento>, next: any) {
  const update: UpdateQuery<DeclaracionDocumento> = this.getUpdate();
  update.$set = update.$set || {};
  update.$set.updatedAt = new Date();
  update.$set['metadata.actualizacion'] = new Date();
  next();
});
