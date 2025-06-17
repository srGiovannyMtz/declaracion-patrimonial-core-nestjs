import { Module } from '@nestjs/common';
import { TemporalService } from './temporal.service';
import { TemporalController } from './temporal.controller';
import { TemporalSchema } from './temporal.schema';
import { MongooseModule } from '@nestjs/mongoose';


@Module({
  imports:[MongooseModule.forFeature([{name: 'Temporal', schema: TemporalSchema}])],
  controllers: [TemporalController],
  providers: [TemporalService],
})
export class TemporalModule {}
