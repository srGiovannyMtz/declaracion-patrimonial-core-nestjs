import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';


@Injectable()
export class TemporalService {
    constructor(
        @InjectModel('Temporal') private readonly temporalModule: Model<any>
    ){}

    async obtenerTodos(): Promise<any[]>{
        return this.temporalModule.find().exec();
    }
}
