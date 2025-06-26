import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { DeclaracionAnswer, DeclaracionAnswerSchema } from './declaracionAnswer.schema';
import { Metadata, MetadataSchema } from './metadata.schema';

export type DeclaracionDocumento = Declaration & Document;

@Schema({ timestamps: true })
export class Declaration {

    @Prop({ required: false })
    id: string;

    @Prop({ type: () => MetadataSchema })
    metadata: Metadata;

    @Prop({ type: () => DeclaracionAnswerSchema })
    declaracion: DeclaracionAnswer;
}

export const DeclaracionSchema = SchemaFactory.createForClass(Declaration);