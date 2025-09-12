// src/auditorias/entities/auditoria.entity.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Auditoria extends Document {
  @Prop({ required: false })
  usuario: string;

  @Prop({ required: true })
  ip: string;

  @Prop({ required: false })
  user_agent: string;

  @Prop({ required: true })
  endpoint: string;

  @Prop({ required: true })
  method: string;

  @Prop({ type: Object, required: false })
  params: any;

  @Prop({ required: true })
  status_code: number;

  @Prop({ required: true })
  response_time: number;

  @Prop({ default: Date.now })
  timestamp: Date;

  @Prop({ required: false })
  consulta: string;
}

export const AuditoriaSchema = SchemaFactory.createForClass(Auditoria);