import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { CatalogoRol } from 'src/catalogo_permisos/schemas/catalogo_permisos.schema';
import { Model, Types } from 'mongoose';

@Injectable()
export class CatalogoRolesService {
  constructor(
    @InjectModel(CatalogoRol.name)
    private readonly rolModel: Model<CatalogoRol>,
  ) { }

  async findAll(): Promise<CatalogoRol[]> {
    return this.rolModel.find().populate('permisos').exec();
  }

  async findOneById(id: string) {
    return this.rolModel.findById(id).populate('permisos').exec();
  }

  async findOneByClave(clave: string){
    return this.rolModel.findOne({ clave }).populate('permisos').exec();
  }

  async create(rol: Partial<CatalogoRol>) {
    const newRol = new this.rolModel(rol);
    return newRol.save();
  }

  async update(id: string, rol: Partial<CatalogoRol>) {
    return this.rolModel.findByIdAndUpdate(id, rol, { new: true }).populate('permisos').exec();
  }

  async delete(id: string){
    return this.rolModel.findByIdAndDelete(id).exec();
  }

  async addPermiso(rolId: string, permisoId: string) {
    return this.rolModel.findByIdAndUpdate(
      rolId,
      { $addToSet: { permisos: new Types.ObjectId(permisoId) } },
      { new: true }
    ).populate('permisos').exec();
  }

  async removePermiso(rolId: string, permisoId: string) {
    return this.rolModel.findByIdAndUpdate(
      rolId,
      { $pull: { permisos: new Types.ObjectId(permisoId) } },
      { new: true }
    ).populate('permisos').exec();
  }
}
