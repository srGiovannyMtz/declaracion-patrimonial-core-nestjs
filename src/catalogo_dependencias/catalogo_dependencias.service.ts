import { Injectable } from '@nestjs/common';
import { CreateCatalogoDependenciaDto } from './dto/create-catalogo_dependencia.dto';
import { UpdateCatalogoDependenciaDto } from './dto/update-catalogo_dependencia.dto';
import { InjectModel } from '@nestjs/mongoose';
import { CatalogoDependencia } from './entities/catalogo_dependencia.entity';
import { Model } from 'mongoose';

@Injectable()
export class CatalogoDependenciasService {

  constructor(
    @InjectModel(CatalogoDependencia.name)
    private readonly catalogoDependenciaModel: Model<CatalogoDependencia>,
  ) { }

  create(createCatalogoDependenciaDto: CreateCatalogoDependenciaDto) {
    const dependencia = new this.catalogoDependenciaModel(createCatalogoDependenciaDto);
    return dependencia.save();
  }

  async findAll() {
    return this.catalogoDependenciaModel.find().exec();
  }

  async findAllPaginated(
    page: number = 1,
    limit: number = 10,
  ) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.catalogoDependenciaModel
        .find()
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .lean()
        .exec(),
      this.catalogoDependenciaModel.countDocuments(),
    ]);
    return {
      data: data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    return this.catalogoDependenciaModel.findById(id).exec();
  }

  async update(id: string, dependencia: Partial<CatalogoDependencia>) {
    return this.catalogoDependenciaModel.findByIdAndUpdate(id, dependencia, { new: true }).exec();
  }

  remove(id: string) {
    return this.catalogoDependenciaModel.findByIdAndUpdate(id, { activo: false }, { new: true }).exec();
  }

  reactivate(id: string) {
    return this.catalogoDependenciaModel.findByIdAndUpdate(id, { activo: true }, { new: true }).exec();
  }
}
