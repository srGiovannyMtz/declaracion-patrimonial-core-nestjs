import { ConflictException, Injectable } from '@nestjs/common';
import { CreateCatalogoDependenciaDto } from './dto/create-catalogo_dependencia.dto';
import { InjectModel } from '@nestjs/mongoose';
import { CatalogoDependencia } from './entities/catalogo_dependencia.entity';
import { Model } from 'mongoose';

type DuplicateKeyError = {
  code: number;
  keyPattern?: Record<string, number>;
  keyValue?: Record<string, unknown>;
};

type DependenciaUniqueFields = Pick<
  CreateCatalogoDependenciaDto,
  'clave' | 'dependencia'
>;

@Injectable()
export class CatalogoDependenciasService {
  constructor(
    @InjectModel(CatalogoDependencia.name)
    private readonly catalogoDependenciaModel: Model<CatalogoDependencia>,
  ) {}

  private isDuplicateKeyError(error: unknown): error is DuplicateKeyError {
    if (typeof error !== 'object' || error === null || !('code' in error)) {
      return false;
    }

    return (error as { code: unknown }).code === 11000;
  }

  private buildDuplicateKeyMessage(error: DuplicateKeyError): string {
    const duplicatedField = Object.keys(error.keyPattern || {})[0];
    const duplicatedValue = duplicatedField
      ? error.keyValue?.[duplicatedField]
      : undefined;

    if (!duplicatedField) {
      return 'Ya existe un registro con campos únicos duplicados';
    }

    return `El campo '${duplicatedField}' con valor '${String(duplicatedValue)}' ya está registrado`;
  }

  async create(createCatalogoDependenciaDto: CreateCatalogoDependenciaDto) {
    const dependenciaDuplicada = await this.catalogoDependenciaModel
      .findOne({
        $or: [
          { clave: createCatalogoDependenciaDto.clave },
          { dependencia: createCatalogoDependenciaDto.dependencia },
        ],
      })
      .select({ clave: 1, dependencia: 1, _id: 0 })
      .lean<DependenciaUniqueFields>()
      .exec();

    if (dependenciaDuplicada?.clave === createCatalogoDependenciaDto.clave) {
      throw new ConflictException(
        `La clave '${createCatalogoDependenciaDto.clave}' ya está registrada`,
      );
    }

    if (
      dependenciaDuplicada?.dependencia ===
      createCatalogoDependenciaDto.dependencia
    ) {
      throw new ConflictException(
        `La dependencia '${createCatalogoDependenciaDto.dependencia}' ya está registrada`,
      );
    }

    try {
      const dependencia = new this.catalogoDependenciaModel(
        createCatalogoDependenciaDto,
      );
      return await dependencia.save();
    } catch (error) {
      if (this.isDuplicateKeyError(error)) {
        throw new ConflictException(this.buildDuplicateKeyMessage(error));
      }

      throw error;
    }
  }

  async findAll() {
    return this.catalogoDependenciaModel.find().exec();
  }

  async findAllPaginated(page: number = 1, limit: number = 10, search: string = '') {
    const skip = (page - 1) * limit;

    const filtro = search
      ? {
          $or: [
            { clave: { $regex: search, $options: 'i' } },
            { dependencia: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const [data, total] = await Promise.all([
      this.catalogoDependenciaModel
        .find(filtro)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .lean()
        .exec(),
      this.catalogoDependenciaModel.countDocuments(filtro),
    ]);
    return {
      dependencias: data,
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
    try {
      return await this.catalogoDependenciaModel
        .findByIdAndUpdate(id, dependencia, { new: true, runValidators: true })
        .exec();
    } catch (error) {
      if (this.isDuplicateKeyError(error)) {
        throw new ConflictException(this.buildDuplicateKeyMessage(error));
      }

      throw error;
    }
  }

  remove(id: string) {
    return this.catalogoDependenciaModel
      .findByIdAndUpdate(id, { activo: false }, { new: true })
      .exec();
  }

  reactivate(id: string) {
    return this.catalogoDependenciaModel.findByIdAndUpdate(id, { activo: true }, { new: true }).exec();
  }
}
