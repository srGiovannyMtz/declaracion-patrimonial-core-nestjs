import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { randomBytes } from 'crypto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { CrearUsuarioDTO } from './dto/create-usuario.dto';
import { CambiarEstadoDto } from './dto/cambiar-estado.dto';
import { BuscarUsuariosDto } from './dto/buscar-usuarios.dto';
import { PaginationResult } from 'src/_utils/interfaces/pagination-result.interface';
import { Usuario, UsuarioDocumento } from './schemas/usuario.schema';
import { DocumentosService } from 'src/documentos/documentos.service';
import { GenerarPasswordDto } from './dto/generar-password';
import generateRandomPassword from 'src/_utils/tools/generateRandomPassword';
import { CambiarPasswordDto } from './dto/cambiar-password.dto';
import { CatalogoDependencia } from 'src/catalogo_dependencias/entities/catalogo_dependencia.entity';
import {
  HistorialItem,
  UsuarioHistorial,
  UsuarioHistorialDocument,
} from './schemas/usuarioHistorico.schema';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectModel(Usuario.name)
    private readonly usuarioModel: Model<UsuarioDocumento>,
    @InjectModel(UsuarioHistorial.name)
    private readonly usuarioHistorialModel: Model<UsuarioHistorial>,
    @InjectModel(CatalogoDependencia.name)
    private readonly catalogoDependenciaModel: Model<CatalogoDependencia>,
    //@Inject(forwardRef(() => DocumentosService))
    private readonly documentosService: DocumentosService,
  ) {}

  async create(data: CrearUsuarioDTO) {
    const existeNumEmpleado = await this.usuarioModel.findOne({
      num_empleado: data.num_empleado,
    });
    if (existeNumEmpleado) {
      throw new ConflictException('El número de empleado ya está registrado');
    }
    const existeCorreo = await this.usuarioModel.findOne({
      correo: data.correo,
    });
    if (existeCorreo) {
      throw new ConflictException('El correo electrónico ya está registrado');
    }

    const existeCurp = await this.usuarioModel.findOne({ curp: data.curp });
    if (existeCurp) {
      throw new ConflictException('La CURP ya está registrada');
    }

    const plainPassword = randomBytes(9).toString('base64');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(plainPassword, salt);
    if (!Types.ObjectId.isValid(data.dependencia)) {
      throw new BadRequestException(
        'La dependencia debe ser un ObjectId válido',
      );
    }
    const dependenciaExiste = await this.catalogoDependenciaModel.exists({
      _id: new Types.ObjectId(data.dependencia),
      activo: true,
    });
    if (!dependenciaExiste) {
      throw new BadRequestException('La dependencia no existe o está inactiva');
    }

    const nuevoUsuario = new this.usuarioModel({
      ...data,
      dependencia: new Types.ObjectId(data.dependencia),
      password: hashedPassword,
      activo: true,
    });

    const usuarioGuardado = await nuevoUsuario.save();
    const userObj = usuarioGuardado.toObject();
    const { password, ...userWithoutPassword } = userObj;

    return {
      ...userWithoutPassword,
      passwordGenerada: plainPassword,
    };
  }

  async findById(id: string | Types.ObjectId): Promise<UsuarioDocumento> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID de usuario no válido');
    }

    const usuario = await this.usuarioModel
      .findById(id)
      .select('+roles +permisos')
      .populate({
        path: 'dependencia',
        model: CatalogoDependencia.name,
        select: 'clave dependencia descripcion activo',
      })
      .populate('roles', 'clave descripcion')
      .populate('permisos', 'clave descripcion')
      .exec();

    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    return usuario;
  }

  async findOneByNumEmpleado(num_empleado: string): Promise<UsuarioDocumento> {
    const usuario = await this.usuarioModel
      .findOne({ num_empleado })
      .select('+roles +permisos')
      .populate({
        path: 'dependencia',
        model: CatalogoDependencia.name,
        select: 'clave dependencia descripcion activo',
      })
      .populate('roles', 'clave descripcion')
      .populate('permisos', 'clave descripcion')
      .exec();

    if (!usuario) {
      throw new NotFoundException(`Usuario #${num_empleado} no encontrado`);
    }
    return usuario;
  }

  async findByCorreo(correo: string): Promise<UsuarioDocumento> {
    const usuario = await this.usuarioModel
      .findOne({ correo })
      .select('+password +roles +permisos')
      .populate({
        path: 'dependencia',
        model: CatalogoDependencia.name,
        select: 'clave dependencia descripcion activo',
      })
      .populate('roles', 'clave descripcion')
      .populate('permisos', 'clave descripcion')
      .exec();

    if (!usuario) {
      throw new NotFoundException(`Usuario con correo ${correo} no encontrado`);
    }

    return usuario;
  }

  async findByCurp(curp: string): Promise<UsuarioDocumento> {
    const usuario = await this.usuarioModel
      .findOne({ curp })
      .select('+roles +permisos')
      .populate({
        path: 'dependencia',
        model: CatalogoDependencia.name,
        select: 'clave dependencia descripcion activo',
      })
      .populate('roles', 'clave descripcion')
      .populate('permisos', 'clave descripcion')
      .exec();

    if (!usuario) {
      throw new NotFoundException(`Usuario con CURP ${curp} no encontrado`);
    }

    return usuario;
  }

  async findAll(
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder: 'asc' | 'desc' = 'desc',
  ): Promise<PaginationResult<UsuarioDocumento>> {
    const skip = (page - 1) * limit;
    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    const [data, total] = await Promise.all([
      this.usuarioModel
        .find()
        .select('-password')
        .sort({ [sortBy]: sortDirection })
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'dependencia',
          model: CatalogoDependencia.name,
          select: 'clave dependencia descripcion activo',
        })
        .populate('roles', 'clave descripcion')
        .populate('permisos', 'clave descripcion')
        .exec(),
      this.usuarioModel.countDocuments().exec(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async search(
    query: BuscarUsuariosDto,
  ): Promise<PaginationResult<UsuarioDocumento>> {
    const {
      num_empleado,
      nombre,
      correo,
      curp,
      dependencia,
      grupo,
      roles,
      activo,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const skip = (page - 1) * limit;
    const sortDirection = sortOrder === 'asc' ? 1 : -1;
    const searchQuery: any = {};
    const globalTerms = [num_empleado, nombre, correo, curp]
      .filter((value): value is string => Boolean(value))
      .map((value) => this.escapeRegexPattern(value));

    const uniqueGlobalTerms = [...new Set(globalTerms)];

    if (uniqueGlobalTerms.length > 0) {
      searchQuery.$or = uniqueGlobalTerms.flatMap((term) => [
        { num_empleado: { $regex: term, $options: 'i' } },
        { nombre: { $regex: term, $options: 'i' } },
        { correo: { $regex: term, $options: 'i' } },
        { curp: { $regex: term, $options: 'i' } },
      ]);
    }

    if (dependencia) {
      const escapedDep = this.escapeRegexPattern(dependencia);
      const matchingDeps = await this.catalogoDependenciaModel
        .find({
          $or: [
            { dependencia: { $regex: escapedDep, $options: 'i' } },
            { clave: { $regex: escapedDep, $options: 'i' } },
          ],
        })
        .select('_id')
        .lean();

      const depIds = matchingDeps.map((d) => d._id);

      if (depIds.length > 0) {
        if (!searchQuery.$or) {
          searchQuery.$or = [];
        }
        searchQuery.$or.push({ dependencia: { $in: depIds } });
      }
    }

    if (grupo) {
      searchQuery.grupo = grupo;
    }

    if (roles?.length) {
      searchQuery.roles = { $in: [...new Set(roles)] };
    }

    if (activo !== undefined) {
      searchQuery.activo = activo;
    }

    const [data, total] = await Promise.all([
      this.usuarioModel
        .find(searchQuery)
        .select('-password')
        .sort({ [sortBy]: sortDirection })
        .skip(skip)
        .limit(limit)
        .populate({
          path: 'dependencia',
          model: CatalogoDependencia.name,
          select: 'clave dependencia descripcion activo',
        })
        .populate('roles', 'clave descripcion')
        .populate('permisos', 'clave descripcion')
        .exec(),
      this.usuarioModel.countDocuments(searchQuery).exec(),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async findByName(nombre: string | RegExp) {
    return this.usuarioModel.find({
      nombre: { $regex: nombre },
    });
  }

  async findByDependencia(dependencia: string | RegExp) {
    if (
      typeof dependencia === 'string' &&
      Types.ObjectId.isValid(dependencia)
    ) {
      return this.usuarioModel
        .find({ dependencia: new Types.ObjectId(dependencia) })
        .populate({
          path: 'dependencia',
          model: CatalogoDependencia.name,
          select: 'clave dependencia descripcion activo',
        });
    }
    return this.usuarioModel
      .find()
      .populate({
        path: 'dependencia',
        model: CatalogoDependencia.name,
        select: 'clave dependencia descripcion activo',
        match: { dependencia: { $regex: dependencia, $options: 'i' } },
      })
      .then((usuarios) => usuarios.filter((u) => u.dependencia));
  }

  async findByGrupo(grupo: string) {
    return this.usuarioModel.find({ grupo });
  }

  async update(
    id: string,
    updateData: UpdateUsuarioDto,
    userAuth: any, // 🔥 NUEVO
  ): Promise<UsuarioDocumento> {
    try {
      if (!Types.ObjectId.isValid(id)) {
        throw new BadRequestException('ID de usuario no válido');
      }

      const usuarioExistente = await this.usuarioModel.findById(id).exec();
      if (!usuarioExistente) {
        throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
      }

      // 🔥 VALIDACIONES (igual que ya tenías)
      if (
        updateData.num_empleado &&
        updateData.num_empleado !== usuarioExistente.num_empleado
      ) {
        const existeNumEmpleado = await this.usuarioModel.findOne({
          num_empleado: updateData.num_empleado,
          _id: { $ne: id },
        });
        if (existeNumEmpleado) {
          throw new ConflictException(
            'El número de empleado ya está registrado',
          );
        }
      }

      if (updateData.correo && updateData.correo !== usuarioExistente.correo) {
        const existeCorreo = await this.usuarioModel.findOne({
          correo: updateData.correo,
          _id: { $ne: id },
        });
        if (existeCorreo) {
          throw new ConflictException(
            'El correo electrónico ya está registrado',
          );
        }
      }

      if (updateData.dependencia) {
        if (!Types.ObjectId.isValid(updateData.dependencia)) {
          throw new BadRequestException(
            'La dependencia debe ser un ObjectId válido',
          );
        }

        const dependenciaExiste = await this.catalogoDependenciaModel.exists({
          _id: new Types.ObjectId(updateData.dependencia),
          activo: true,
        });

        if (!dependenciaExiste) {
          throw new BadRequestException(
            'La dependencia no existe o está inactiva',
          );
        }
      }

      // 🔥 DETECTAR CAMBIOS IMPORTANTES
      const cambioDependencia =
        updateData.dependencia &&
        updateData.dependencia !== usuarioExistente.dependencia?.toString();

      const cambioNombramiento =
        updateData.nombramiento &&
        updateData.nombramiento !== usuarioExistente.nombramiento;

      const cambioGrupo =
        updateData.grupo && updateData.grupo !== usuarioExistente.grupo;

      // 🧾 GUARDAR HISTÓRICO
      if (cambioDependencia || cambioNombramiento || cambioGrupo) {
        let dependenciaAntesDesc = "";
        let dependenciaDespuesDesc = "";

        if (cambioDependencia) {
          const [depAntes, depDespues] = await Promise.all([
            this.catalogoDependenciaModel
              .findById(usuarioExistente.dependencia)
              .lean<DependenciaLean>(),
            this.catalogoDependenciaModel
              .findById(updateData.dependencia)
              .lean<DependenciaLean>(),
          ]);

          dependenciaAntesDesc = depAntes?.dependencia || "";
          dependenciaDespuesDesc = depDespues?.dependencia || "";
        }

        await this.usuarioHistorialModel.create({
          usuario_id: usuarioExistente._id,
          dependencia: usuarioExistente.dependencia,
          nombramiento: usuarioExistente.nombramiento,
          grupo: usuarioExistente.grupo,
          usuario_modifico: new Types.ObjectId(userAuth.id), // 👈 clave
          tipo: 'ACTUALIZACION',
          cambios: {
            dependencia: cambioDependencia
              ? {
                  antes: dependenciaAntesDesc,
                  despues: dependenciaDespuesDesc,
                }
              : undefined,
            nombramiento: cambioNombramiento
              ? {
                  antes: usuarioExistente.nombramiento,
                  despues: updateData.nombramiento,
                }
              : undefined,

            grupo: cambioGrupo
              ? {
                  antes: usuarioExistente.grupo,
                  despues: updateData.grupo,
                }
              : undefined,
          },
        });
      }

      // 🔄 UPDATE NORMAL
      const usuarioActualizado = await this.usuarioModel
        .findByIdAndUpdate(
          id,
          {
            ...updateData,
            dependencia: updateData.dependencia
              ? new Types.ObjectId(updateData.dependencia)
              : undefined,
            updatedAt: new Date(),
          },
          {
            new: true,
            runValidators: true,
          },
        )
        .select('+roles +permisos')
        .populate({
          path: 'dependencia',
          model: CatalogoDependencia.name,
          select: 'clave dependencia descripcion activo',
        })
        .populate('roles', 'clave descripcion')
        .populate('permisos', 'clave descripcion')
        .exec();

      if (!usuarioActualizado) {
        throw new NotFoundException(
          `No se pudo actualizar el usuario con ID ${id}`,
        );
      }

      return usuarioActualizado;
    } catch (error) {
      console.error('Error en servicio update:', error);

      if (error instanceof mongoose.Error.ValidationError) {
        throw new BadRequestException(`Error de validación: ${error.message}`);
      }

      if (error.code === 11000) {
        throw new ConflictException('Error de duplicado: ' + error.message);
      }

      throw new InternalServerErrorException('Error al actualizar el usuario');
    }
  }

  async getHistorialByUsuario(usuarioId: string) {
    const historial = await this.usuarioHistorialModel
      .find({ usuario_id: new Types.ObjectId(usuarioId) })
      .sort({ createdAt: -1 })
      .populate('usuario_modifico', 'nombre num_empleado')
      .populate('usuario_id', 'nombre num_empleado')
      .populate('dependencia', 'descripcion')
      .lean<HistorialItem[]>();

    return historial.map((item) => ({
      fecha: item.createdAt,
      usuario_modifico: {
        nombre: item.usuario_modifico?.nombre,
        num_empleado: item.usuario_modifico?.num_empleado,
      },
      usuario: {
        nombre: item.usuario_id?.nombre,
        num_empleado: item.usuario_id?.num_empleado,
      },

      tipo: item.tipo,
      cambios: item.cambios,
    }));
  }

  async cambiarEstado(
    id: string,
    estadoDto: CambiarEstadoDto,
  ): Promise<UsuarioDocumento> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID de usuario no válido');
    }

    const usuarioActualizado = await this.usuarioModel
      .findByIdAndUpdate(
        id,
        { activo: estadoDto.activo, updatedAt: new Date() },
        { new: true },
      )
      .select('+roles +permisos')
      .populate({
        path: 'dependencia',
        model: CatalogoDependencia.name,
        select: 'clave dependencia descripcion activo',
      })
      .populate('roles', 'clave descripcion')
      .populate('permisos', 'clave descripcion')
      .exec();

    if (!usuarioActualizado) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    return usuarioActualizado;
  }

  async remove(id: string): Promise<{ message: string }> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID de usuario no válido');
    }

    const usuario = await this.usuarioModel
      .findByIdAndUpdate(
        id,
        { activo: false, deletedAt: new Date() },
        { new: true },
      )
      .exec();

    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    return { message: 'Usuario desactivado correctamente' };
  }

  //TODO: Revisar si es necesario
  async resetPassword(id: string): Promise<{ passwordGenerada: string }> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID de usuario no válido');
    }
    const plainPassword = randomBytes(9).toString('base64');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(plainPassword, salt);

    const usuario = await this.usuarioModel
      .findByIdAndUpdate(
        id,
        { password: hashedPassword, updatedAt: new Date() },
        { new: true },
      )
      .exec();

    if (!usuario) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    return { passwordGenerada: plainPassword };
  }

  async generarNuevoPassword(
    usuario_id: string,
    generarPasswordDto: GenerarPasswordDto,
  ) {
    try {
      const { password, generarResponsiva = true } = generarPasswordDto;
      const nuevoPassword = password ? password : generateRandomPassword();
      const usuarioActualizado = await this.actualizarPassword(
        usuario_id,
        nuevoPassword,
      );
      let downloadToken: string | undefined;
      if (generarResponsiva) {
        const responsivaBuffer =
          await this.documentosService.generateResponsivaBuffer(
            usuarioActualizado,
            nuevoPassword,
          );
        downloadToken = await this.documentosService.saveTemporaryResponsiva(
          usuario_id,
          responsivaBuffer,
        );
      }
      return {
        usuario: usuarioActualizado._id,
        password: nuevoPassword,
        downloadToken,
      };
    } catch (error) {
      throw new InternalServerErrorException('Error al generar password');
    }
  }

  async cambiarPassword(usuario_id: string, dto: CambiarPasswordDto) {
    const { currentPassword, newPassword } = dto;
    const usuario = await this.usuarioModel.findById(usuario_id).select('+password');
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }
    const isMatch = await bcrypt.compare(currentPassword, usuario.password);
    if (!isMatch) {
      throw new UnauthorizedException('La contraseña actual no es válida');
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const usuarioActualizado = await this.usuarioModel.findByIdAndUpdate(
      usuario_id,
      { password: hashedPassword, updatedAt: new Date() },
      { new: true },
    );
    if (!usuarioActualizado) {
      throw new NotFoundException('Usuario no encontrado al actualizar');
    }
    return {
      usuario: usuarioActualizado._id,
    };
  }

  async validarPassword(usuario_id: string, password: string) {
    const usuario = await this.usuarioModel
      .findById(usuario_id)
      .select('+password');
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const isMatch = await bcrypt.compare(password, usuario.password);
    if (!isMatch) {
      throw new UnauthorizedException('La contraseña es incorrecta');
    }

    return { valid: true };
  }

  private async actualizarPassword(usuario_id: string, password: string) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const usuarioActualizado = await this.usuarioModel.findByIdAndUpdate(
      usuario_id,
      { password: hashedPassword },
      { new: true },
    );
    if (!usuarioActualizado) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return usuarioActualizado;
  }

  async actualizarPasswordWithEmail(correo: string, password: string) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const usuarioActualizado = await this.usuarioModel.findOneAndUpdate(
      { correo },
      { password: hashedPassword },
      { new: true },
    );
    if (!usuarioActualizado) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return usuarioActualizado;
  }

  private escapeRegexPattern(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
