import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import {
  MEDIA_ASSOCIATED_MODEL_VALUES,
  MediaAssociatedModel,
} from '../constants/media-associated-model.constants';

@Schema({ timestamps: true })
export class Media extends Document {
  @Prop({ required: true })
  filename: string;

  @Prop({ required: true })
  originalName: string;

  @Prop({ required: true })
  mimeType: string;

  @Prop({ required: true })
  size: number;

  @Prop({ required: true })
  path: string;

  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
  usuarioId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, refPath: 'associatedModel' })
  associatedId: Types.ObjectId;

  @Prop({ required: true, enum: MEDIA_ASSOCIATED_MODEL_VALUES })
  associatedModel: MediaAssociatedModel;

  @Prop({ default: 'active' })
  status: string;
}

export const MediaSchema = SchemaFactory.createForClass(Media);
