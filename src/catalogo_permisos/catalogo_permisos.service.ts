import { Injectable } from '@nestjs/common';
import { CreateCatalogoPermisoDto } from './dto/create-catalogo_permiso.dto';
import { UpdateCatalogoPermisoDto } from './dto/update-catalogo_permiso.dto';
import { InjectModel } from '@nestjs/mongoose';
import { CatalogoPermiso } from 'src/catalogo_roles/schemas/catalogo_roles.schema';
import { Model } from 'mongoose';

@Injectable()
export class CatalogoPermisosService {
  constructor(
    @InjectModel(CatalogoPermiso.name)
    private readonly catalogoPermisoModel: Model<CatalogoPermiso>,
  ) { }

  async findAll() {
    return this.catalogoPermisoModel.find().exec();
  }

  async findOneById(id: string) {
    return this.catalogoPermisoModel.findById(id).exec();
  }

  async findOneByClave(clave: string){
    return this.catalogoPermisoModel.findOne({ clave }).exec();
  }

  async create(permiso: Partial<CatalogoPermiso>) {
    const newPermiso = new this.catalogoPermisoModel(permiso);
    return newPermiso.save();
  }

  async update(id: string, permiso: Partial<CatalogoPermiso>) {
    return this.catalogoPermisoModel.findByIdAndUpdate(id, permiso, { new: true }).exec();
  }

  async delete(id: string) {
    return this.catalogoPermisoModel.findByIdAndDelete(id).exec();
  }
}
