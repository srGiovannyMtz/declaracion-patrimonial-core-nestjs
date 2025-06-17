import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DeclaracionesModule } from './declaraciones/declaraciones.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TemporalModule } from './temporal/temporal.module';


@Module({
  imports: [
            ConfigModule.forRoot({
              isGlobal: true
            }),
            MongooseModule.forRootAsync({
              inject:[ConfigService],
              useFactory: (config: ConfigService) => ({
                uri:config.get<string>('MONGO_URL_DB')
              })
            }),
            DeclaracionesModule,
            TemporalModule
          ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
