import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";
import { Metadata, MetadataSchema } from "./metadata.schema";
import { DeclaracionAnswer, DeclaracionAnswerSchema } from "./declaracionAnswer.schema";

@Schema()
export class Pagination {
  @Prop()
  total: number;

  @Prop()
  limit: number;

  @Prop()
  page: number;

  @Prop()
  pages: number;
}

@Schema({ _id: false })
export class Result {
  @Prop({ required: true, example: 'a1b2c3d4' })
  id: string;

  @Prop({ required: true, type: () => MetadataSchema })
  metadata: Metadata;

  @Prop({ required: true, type: () => DeclaracionAnswerSchema })
  declaracion: DeclaracionAnswer;
}

@Schema({ _id: false })
export class ResDeclaraciones extends Document {
  @Prop({ required: true, type: () => Pagination })
  pagination: Pagination;

  @Prop({ required: true, type: [Result] })
  results: Result[];
}

export const ResDeclaracionesSchema = SchemaFactory.createForClass(ResDeclaraciones);
