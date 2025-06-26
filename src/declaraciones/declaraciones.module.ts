import { Module } from '@nestjs/common';
import { DeclaracionesService } from './declaraciones.service';
import { DeclaracionesController } from './declaraciones.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { DeclaracionSchema } from './schemas/declaracion.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'declaraciones', schema:  DeclaracionSchema}
    ])
  ],
  controllers: [DeclaracionesController],
  providers: [DeclaracionesService],
})
export class DeclaracionesModule {}
