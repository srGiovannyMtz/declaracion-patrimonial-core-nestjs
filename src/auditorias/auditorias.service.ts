// src/auditorias/auditorias.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Auditoria } from './entities/auditoria.entity';

@Injectable()
export class AuditoriasService {
  constructor(
    @InjectModel(Auditoria.name)
    private readonly auditModel: Model<Auditoria>,
  ) {}

  async createLog(auditData: {
    usuario?: string;
    ip: string;
    user_agent?: string;
    endpoint: string;
    method: string;
    params?: any;
    status_code: number;
    response_time: number;
    consulta?: string;
  }): Promise<Auditoria> {
    const log = new this.auditModel(auditData);
    return await log.save();
  }

  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const logs = await this.auditModel
      .find()
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit)
      .exec();

    const total = await this.auditModel.countDocuments();

    return {
      data: logs,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findByUsuario(usuario: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const logs = await this.auditModel
      .find({ usuario })
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit)
      .exec();

    const total = await this.auditModel.countDocuments({ usuario });

    return {
      data: logs,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findByIp(ip: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const logs = await this.auditModel
      .find({ ip })
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit)
      .exec();

    const total = await this.auditModel.countDocuments({ ip });

    return {
      data: logs,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getStats() {
    const totalLogs = await this.auditModel.countDocuments();
    
    const averageResponseTime = await this.auditModel
      .aggregate([
        {
          $group: {
            _id: null,
            avg: { $avg: '$response_time' }
          }
        }
      ])
      .exec();

    return {
      total_logs: totalLogs,
      average_response_time: averageResponseTime[0]?.avg || 0,
    };
  }
}