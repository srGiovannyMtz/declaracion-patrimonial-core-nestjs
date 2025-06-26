import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SituacionPatrimonial } from './situacionPatrimonial.schema';
import { Interes } from './interes.schema';

@Schema({ timestamps: false, _id: false})
export class DeclaracionAnswer {

    @Prop({ type: SituacionPatrimonial })
    situacionPatrimonial: SituacionPatrimonial;

    @Prop({ type: Interes })
    interes: Interes;
}

export const DeclaracionAnswerSchema = SchemaFactory.createForClass(DeclaracionAnswer);