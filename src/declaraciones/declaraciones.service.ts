import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { UpdateDeclaracioneDto } from './dto/update-declaracione.dto';
import { Model, Types } from 'mongoose';
import {
  Declaracion,
  DeclaracionDocumento,
} from './schemas/declaracion.schema';
import { Metadata } from './schemas/metadata.schema';
import {
  DECLARACION_CATEGORIA_ALIAS,
  DECLARACION_CATEGORIAS_BASE,
  DECLARACION_CATEGORIAS_EXCLUIR_POR_TIPO,
  DECLARACION_FORMATOS,
  DECLARACION_TIPOS,
  DECLARACION_YEAR_MIN_REUTILIZAR_RESPUESTAS,
  declaracionConfiguracion,
} from 'src/_utils/conf/declaracion.conf';
import { EstatusDeclaracionEnum } from 'src/_utils/enum/estatusDeclaracion.enum';
import { InjectModel } from '@nestjs/mongoose';
import { CreateDeclaracioneDto } from './dto/create-declaracione.dto';
import * as diacritics from 'diacritics';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { FinalizarDeclaracionDto } from './dto/finalizar-declaracion.dto';

@Injectable()
export class DeclaracionesService {
  constructor(
    @InjectModel('declaraciones')
    private readonly declaracionModel: Model<DeclaracionDocumento>,
    private usuarioService: UsuariosService,
  ) {}

  async findAllByUsuario(
    usuarioId: string,
  ): Promise<Omit<DeclaracionDocumento, 'declaracion'>[]> {
    if (!Types.ObjectId.isValid(usuarioId)) {
      throw new BadRequestException('ID de usuario no válido');
    }

    const rows = await this.declaracionModel
      .find(
        {
          usuario: new Types.ObjectId(usuarioId),
          estatusDeclaracion: { $ne: EstatusDeclaracionEnum.BAJA },
        },
        { declaracion: 0 },
      )
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    return rows as unknown as Omit<DeclaracionDocumento, 'declaracion'>[];
  }

  async findAllByNumEmpleadoPaginated(
    num_empleado: string,
    page: number = 1,
    limit: number = 10,
    sortBy: string = 'createdAt',
    sortOrder: 'asc' | 'desc' = 'desc',
  ) {
    const usuario =
      await this.usuarioService.findOneByNumEmpleado(num_empleado);
    if (!usuario) {
      throw new NotFoundException(
        `Usuario con número de empleado ${num_empleado} no encontrado`,
      );
    }
    const baseQuery = {
      usuario: usuario._id,
      estatusDeclaracion: { $ne: EstatusDeclaracionEnum.BAJA },
    };
    const skip = (page - 1) * limit;
    const sortDirection = sortOrder === 'asc' ? 1 : -1;
    const [data, total] = await Promise.all([
      this.declaracionModel
        .find(baseQuery, { declaracion: 0 })
        .skip(skip)
        .limit(limit)
        .sort({ [sortBy]: sortDirection })
        .lean()
        .exec(),
      this.declaracionModel.countDocuments(baseQuery),
    ]);
    return {
      declaraciones: data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async generarNuevaDeclaracion(createDeclaracioneDto: CreateDeclaracioneDto) {
    try {
      const { id_usuario, tipo_declaracion, reutilizar_respuesta, year } =
        createDeclaracioneDto;

      if (!id_usuario) {
        throw new HttpException(
          {
            status: HttpStatus.NOT_FOUND,
            message: 'El usuario no fue encontrado',
          },
          HttpStatus.NOT_FOUND,
        );
      }

      const usuarioObjectId = new Types.ObjectId(id_usuario);
      const usuarioData = await this.usuarioService.findById(id_usuario);
      if (!usuarioData) {
        throw new HttpException(
          {
            status: HttpStatus.NOT_FOUND,
            message: 'El usuario no fue encontrado',
          },
          HttpStatus.NOT_FOUND,
        );
      }

      const { grupo } = usuarioData;
      let declaracionAnterior: Declaracion | null = null;
      if (reutilizar_respuesta) {
        declaracionAnterior = await this.declaracionModel
          .findOne({
            usuario: usuarioObjectId,
            estatusDeclaracion: EstatusDeclaracionEnum.CONCLUIDA,
            year: { $gte: DECLARACION_YEAR_MIN_REUTILIZAR_RESPUESTAS },
          })
          .sort({ createdAt: -1 })
          .lean()
          .exec();
      }

      const nuevaDeclaracion = new Declaracion();
      nuevaDeclaracion.metadata = new Metadata();
      nuevaDeclaracion.metadata.declaracionCompleta =
        grupo === 'Grupo 1' ? true : false;
      nuevaDeclaracion.metadata.institucion =
        declaracionConfiguracion.NOMBRE_INSTINTUCION;
      nuevaDeclaracion.metadata.tipo = tipo_declaracion;
      nuevaDeclaracion.metadata.actualizacionConflictoInteres = false;
      nuevaDeclaracion.usuario = usuarioObjectId;
      nuevaDeclaracion.year = year;
      nuevaDeclaracion.estatusDeclaracion = EstatusDeclaracionEnum.ABIERTA;

      if (declaracionAnterior && declaracionAnterior.declaracion) {
        const limpiarCamposInternosMongo = (value: unknown): unknown => {
          if (value instanceof Date) {
            return new Date(value);
          }
          if (Array.isArray(value)) {
            return value.map((item) => limpiarCamposInternosMongo(item));
          }
          if (value && typeof value === 'object') {
            const obj = value as Record<string, unknown>;
            const limpio: Record<string, unknown> = {};
            Object.entries(obj).forEach(([key, val]) => {
              if (key === '_id' || key === '__v') return;
              limpio[key] = limpiarCamposInternosMongo(val);
            });
            return limpio;
          }
          return value;
        };

        nuevaDeclaracion.declaracion = limpiarCamposInternosMongo(
          declaracionAnterior.declaracion,
        ) as Declaracion['declaracion'];
      }

      const resp = await this.declaracionModel.create(nuevaDeclaracion);
      return resp;
    } catch (error) {
      if (error.code === 11000) {
        throw new HttpException(
          {
            status: HttpStatus.CONFLICT,
            message:
              'Los datos están duplicados. Verifica que los valores sean únicos.',
            keyValue: error.keyValue,
          },
          HttpStatus.CONFLICT,
        );
      } else {
        throw error;
      }
    }
  }

  async updateDeclaracion(updateDeclaracioneDto: UpdateDeclaracioneDto) {
    try {
      const {
        id_declaracion,
        id_usuario,
        nombre_categoria,
        nombre_seccion,
        respuestas_categoria,
      } = updateDeclaracioneDto;
      const declaracionObjectId = new Types.ObjectId(id_declaracion);
      const usuarioObjectId = new Types.ObjectId(id_usuario);
      const transformarTexto = (text: string) =>
        diacritics.remove(text).trim().toUpperCase();
      const respuestasCategoriaTransformada = Object.entries(
        respuestas_categoria,
      ).reduce((acc, [key, value]) => {
        acc[key] = typeof value === 'string' ? transformarTexto(value) : value;
        return acc;
      }, {});

      const declaracion = await this.declaracionModel
        .findOne({ _id: declaracionObjectId, usuario: usuarioObjectId })
        .exec();
      if (!declaracion) {
        throw new NotFoundException(
          'Declaración no encontrada o no está asociada con el usuario.',
        );
      }
      if (declaracion.estatusDeclaracion === EstatusDeclaracionEnum.BAJA) {
        throw new BadRequestException(
          'No se puede modificar una declaración dada de baja.',
        );
      }

      const result = await this.declaracionModel.updateOne(
        { _id: id_declaracion },
        {
          $set: {
            [`declaracion.${nombre_seccion}.${nombre_categoria}`]:
              respuestasCategoriaTransformada,
          },
        },
        { upsert: true },
      );

      if (
        result.modifiedCount === 0 &&
        (!result.upsertedId || !result.upsertedId._id)
      ) {
        throw new NotFoundException(
          'Declaración no encontrada o sin modificaciones.',
        );
      }

      return { mensaje: 'Declaración actualizada correctamente' };
    } catch (error) {
      console.error('Error al actualizar declaración:', error);
      throw error;
    }
  }

  async findAll(page: number, pageSize: number) {
    try {
      const pageTmp = page ? page : 1;
      const pageSizeTmp = page ? pageSize : 10;
      const sinBaja = { estatusDeclaracion: { $ne: EstatusDeclaracionEnum.BAJA } };
      const totalItems = await this.declaracionModel.countDocuments(sinBaja).exec();
      const totalPages = Math.ceil(totalItems / pageSizeTmp);
      const resp = await this.declaracionModel
        .find(sinBaja)
        .populate({
          path: 'declaraciones',
        })
        .sort({ createdAt: -1 })
        .skip((pageTmp - 1) * pageSizeTmp)
        .limit(pageSizeTmp)
        .exec();
      const hasNextPage = pageTmp < totalPages;
      return {
        data: resp,
        totalRows: totalItems,
        page: pageTmp,
        totalPages: totalPages,
        pageSize: pageSizeTmp,
        hasNextPage,
      };
    } catch (error) {
      throw error;
    }
  }

  async filtrarDeclaracionesByValor(
    filter: string,
    page: number,
    pageSize: number,
  ) {
    try {
      let query: any = { estatusDeclaracion: { $ne: EstatusDeclaracionEnum.BAJA } };
      const pageTmp = page ? page : 1;
      const pageSizeTmp = pageSize ? pageSize : 10;
      const totalItems = await this.declaracionModel
        .countDocuments(query)
        .exec();
      const totalPages = Math.ceil(totalItems / pageSizeTmp);
      if (filter) {
        const regexFilter = new RegExp(`^${diacritics.remove(filter)}`, 'iu');
        query = {
          estatusDeclaracion: { $ne: EstatusDeclaracionEnum.BAJA },
          $or: [{ 'metadata.tipo': { $regex: regexFilter } }],
        };
      }

      const matchesUsers = await this.declaracionModel
        .find(query)
        .sort({ createdAt: -1 })
        .skip((pageTmp - 1) * pageSizeTmp)
        .limit(pageSizeTmp)
        .exec();

      const hasNextPage = pageTmp < totalPages;
      const respData = {
        data: matchesUsers,
        totalRows: totalItems,
        totalPages: totalPages,
        page: pageTmp,
        pageSize: pageSizeTmp,
        hasNextPage,
      };
      return respData;
    } catch (error) {
      throw error;
    }
  }

  async findById(
    id: string | Types.ObjectId,
  ): Promise<DeclaracionDocumento | null> {
    try {
      const idTmp = new Types.ObjectId(id);
      const resp = await this.declaracionModel.findById(idTmp).exec();
      if (resp?.estatusDeclaracion === EstatusDeclaracionEnum.BAJA) {
        return null;
      }
      return resp;
    } catch (error) {
      Logger.error(error);
      throw error;
    }
  }

  async cambiarEstatus(
    declaracionId: string,
    updateDto: UpdateDeclaracioneDto,
    usuarioId: string,
  ) {
    return null;
  }

  async getResumenDeclaraciones(num_empleado: string) {
    if (!num_empleado) {
      throw new BadRequestException('Número de empleado no válido');
    }
    const usuario =
      await this.usuarioService.findOneByNumEmpleado(num_empleado);
    if (!usuario) {
      throw new NotFoundException(
        `Usuario con número de empleado ${num_empleado} no encontrado`,
      );
    }
    const declaraciones = await this.declaracionModel
      .find({
        usuario: usuario._id,
        estatusDeclaracion: { $ne: EstatusDeclaracionEnum.BAJA },
      })
      .lean();

    if (!declaraciones || declaraciones.length === 0) {
      return {
        total: 0,
        concluidas: 0,
        porcentaje: 0,
      };
    }

    const concluidas = declaraciones.filter(
      (d) => d.estatusDeclaracion === EstatusDeclaracionEnum.CONCLUIDA,
    ).length;
    const porcentaje = Math.round((concluidas / declaraciones.length) * 100);
    return {
      total: declaraciones.length,
      concluidas,
      porcentaje,
    };
  }
  async filtrarDeclaracionesAvanzado(
    filtros: any,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder: 'asc' | 'desc' = 'desc',
  ) {
    const query: any = { estatusDeclaracion: { $ne: EstatusDeclaracionEnum.BAJA } };

    if (filtros.folio) {
      const escapedFolio = filtros.folio.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$expr = {
        $regexMatch: {
          input: { $toString: '$_id' },
          regex: escapedFolio,
          options: 'i',
        },
      };
    }

    if (filtros.estatus) {
      query.estatusDeclaracion = filtros.estatus;
    }

    if (filtros.num_empleado) {
      const usuario = await this.usuarioService.findOneByNumEmpleado(
        filtros.num_empleado,
      );
      if (usuario) {
        query.usuario = usuario._id;
      } else {
        return { data: [], total: 0, page, totalPages: 0, limit };
      }
    }

    if (filtros.nombre) {
      const regex = new RegExp(diacritics.remove(filtros.nombre), 'i');
      const usuarios = await this.usuarioService.findByName(regex);

      if (!usuarios.length) {
        return { data: [], total: 0, page, totalPages: 0, limit };
      }

      query.usuario = { $in: usuarios.map((u) => u._id) };
    }

    if (filtros.dependencia) {
      const usuarios = await this.usuarioService.findByDependencia(
        filtros.dependencia,
      );

      if (!usuarios.length) {
        return { data: [], total: 0, page, totalPages: 0, limit };
      }

      query.usuario = { $in: usuarios.map((u) => u._id) };
    }

    if (filtros.grupos && filtros.grupos.length > 0) {
      const grupos: boolean[] = [];
      if (filtros.grupos.includes('1')) grupos.push(true);
      if (filtros.grupos.includes('2')) grupos.push(false);

      if (grupos.length === 0) {
        return { data: [], total: 0, page, totalPages: 0, limit };
      }

      query['metadata.declaracionCompleta'] = { $in: grupos };
    }

    if (filtros.tipos && filtros.tipos.length > 0) {
      query['metadata.tipo'] = { $in: filtros.tipos };
    }

    if (filtros.year) {
      query.year = filtros.year;
    }

    if (filtros.fechaInicio || filtros.fechaFin) {
      query.createdAt = {};
      if (filtros.fechaInicio) {
        query.createdAt.$gte = new Date(filtros.fechaInicio);
      }
      if (filtros.fechaFin) {
        query.createdAt.$lte = new Date(filtros.fechaFin);
      }
    }
    const skip = (page - 1) * limit;
    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    const USUARIO_SORT_FIELDS = ['usuario.nombre', 'usuario.num_empleado'];

    if (USUARIO_SORT_FIELDS.includes(sortBy)) {
      const pipeline: any[] = [
        { $match: query },
        {
          $lookup: {
            from: 'usuarios',
            localField: 'usuario',
            foreignField: '_id',
            as: 'usuario',
          },
        },
        { $unwind: '$usuario' },
        { $sort: { [sortBy]: sortDirection } },
        { $project: { declaracion: 0 } },
        { $skip: skip },
        { $limit: limit },
      ];
      const [data, total] = await Promise.all([
        this.declaracionModel.aggregate(pipeline).exec(),
        this.declaracionModel.countDocuments(query),
      ]);
      return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
    }

    const [data, total] = await Promise.all([
      this.declaracionModel
        .find(query, { declaracion: 0 })
        .populate('usuario', 'num_empleado nombre dependencia')
        .sort({ [sortBy]: sortDirection })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.declaracionModel.countDocuments(query),
    ]);
    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async filtrarDeclaracionesTransparencia(
    filtros: any,
    page = 1,
    limit = 10,
    sortBy = 'finalizedAt',
    sortOrder: 'asc' | 'desc' = 'desc',
  ) {
    const query: any = {
      transparencia: true,
      estatusDeclaracion: 'CONCLUIDA',
    };

    if (filtros.num_empleado) {
      try {
        const usuario = await this.usuarioService.findOneByNumEmpleado(filtros.num_empleado);
        query.usuario = usuario._id;
      } catch {
        return { data: [], total: 0, page, totalPages: 0, limit };
      }
    }

    if (filtros.nombre) {
      const regex = new RegExp(diacritics.remove(filtros.nombre), 'i');
      const usuarios = await this.usuarioService.findByName(regex);
      if (!usuarios.length) {
        return { data: [], total: 0, page, totalPages: 0, limit };
      }
      query.usuario = { $in: usuarios.map((u) => u._id) };
    }

    if (filtros.dependencia) {
      const regex = new RegExp(diacritics.remove(filtros.dependencia), 'i');
      const usuarios = await this.usuarioService.findByDependencia(regex);
      if (!usuarios.length) {
        return { data: [], total: 0, page, totalPages: 0, limit };
      }
      query.usuario = { $in: usuarios.map((u) => u._id) };
    }

    if (filtros.grupo) {
      const usuarios = await this.usuarioService.findByGrupo(filtros.grupo);
      if (!usuarios.length) {
        return { data: [], total: 0, page, totalPages: 0, limit };
      }
      query.usuario = { $in: usuarios.map((u) => u._id) };
    }

    if (filtros.tipos && filtros.tipos.length > 0) {
      query['metadata.tipo'] = { $in: filtros.tipos };
    }

    if (filtros.year) {
      query.year = Number(filtros.year);
    }

    if (filtros.fechaInicio || filtros.fechaFin) {
      query.finalizedAt = {};
      if (filtros.fechaInicio) {
        query.finalizedAt.$gte = new Date(filtros.fechaInicio);
      }
      if (filtros.fechaFin) {
        query.finalizedAt.$lte = new Date(filtros.fechaFin);
      }
    }

    const skip = (page - 1) * limit;
    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    const USUARIO_SORT_FIELDS = [
      'usuario.nombre',
      'usuario.num_empleado',
      'usuario.grupo',
      'usuario.dependencia.dependencia',
    ];

    if (USUARIO_SORT_FIELDS.includes(sortBy)) {
      const pipeline: any[] = [
        { $match: query },
        {
          $lookup: {
            from: 'usuarios',
            localField: 'usuario',
            foreignField: '_id',
            as: 'usuario',
          },
        },
        { $unwind: '$usuario' },
        {
          $lookup: {
            from: 'catalogo_dependencias',
            localField: 'usuario.dependencia',
            foreignField: '_id',
            as: 'usuario.dependencia',
          },
        },
        { $unwind: { path: '$usuario.dependencia', preserveNullAndEmptyArrays: true } },
        { $sort: { [sortBy]: sortDirection } },
        { $project: { declaracion: 0 } },
        { $skip: skip },
        { $limit: limit },
      ];
      const [data, total] = await Promise.all([
        this.declaracionModel.aggregate(pipeline).exec(),
        this.declaracionModel.countDocuments(query),
      ]);
      return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
    }

    const [data, total] = await Promise.all([
      this.declaracionModel
        .find(query, { declaracion: 0 })
        .populate({
          path: 'usuario',
          select: 'num_empleado nombre dependencia grupo',
          populate: {
            path: 'dependencia',
            model: 'CatalogoDependencia',
            select: 'dependencia clave',
          },
        })
        .sort({ [sortBy]: sortDirection })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.declaracionModel.countDocuments(query),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async finalizarDeclaracion(
    finalizarDto: FinalizarDeclaracionDto,
  ): Promise<DeclaracionDocumento> {
    try {
      const { declaracionId, nuevoEstatus, usuarioId } = finalizarDto;
      if (!Types.ObjectId.isValid(declaracionId)) {
        throw new BadRequestException('ID de declaración no válido');
      }
      const declaracionObjectId = new Types.ObjectId(declaracionId);
      const declaracionExistente = await this.declaracionModel
        .findById(declaracionObjectId)
        .exec();
      if (!declaracionExistente) {
        throw new NotFoundException('Declaración no encontrada');
      }
      this.validarTransicionEstatus(
        declaracionExistente.estatusDeclaracion,
        nuevoEstatus,
      );
      const updateData: any = {
        estatusDeclaracion: nuevoEstatus,
        'metadata.actualizacion': new Date(),
      };

      if (nuevoEstatus === EstatusDeclaracionEnum.CONCLUIDA) {
        updateData.finalizedAt = new Date();
      } else if (nuevoEstatus === EstatusDeclaracionEnum.ABIERTA) {
        updateData.finalizedAt = null;
      }
      const declaracionActualizada = await this.declaracionModel
        .findByIdAndUpdate(
          declaracionObjectId,
          { $set: updateData },
          { new: true, runValidators: true },
        )
        .populate('usuario', 'num_empleado nombre')
        .exec();

      if (!declaracionActualizada) {
        throw new NotFoundException('Error al actualizar la declaración');
      }
      return declaracionActualizada;
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      console.error('Error al finalizar declaración:', error);
      throw new HttpException(
        'Error interno al finalizar la declaración',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async darDeBajaDeclaracion(
    declaracionId: string,
    motivo: string,
    adminId: string,
  ): Promise<DeclaracionDocumento> {
    if (!Types.ObjectId.isValid(declaracionId)) {
      throw new BadRequestException('ID de declaración no válido');
    }
    if (!Types.ObjectId.isValid(adminId)) {
      throw new BadRequestException('ID de administrador no válido');
    }

    const declaracion = await this.declaracionModel.findById(declaracionId).exec();
    if (!declaracion) {
      throw new NotFoundException('Declaración no encontrada');
    }
    if (declaracion.estatusDeclaracion !== EstatusDeclaracionEnum.CONCLUIDA) {
      throw new BadRequestException(
        'Solo se pueden dar de baja declaraciones con estatus CONCLUIDA',
      );
    }

    const admin = await this.usuarioService.findById(adminId);
    const adminNombre = admin?.nombre ?? 'Desconocido';

    const actualizada = await this.declaracionModel
      .findByIdAndUpdate(
        declaracionId,
        {
          $set: {
            estatusDeclaracion: EstatusDeclaracionEnum.BAJA,
            motivoBaja: motivo,
            fechaBaja: new Date(),
            dadoDeBajaPor: new Types.ObjectId(adminId),
            dadoDeBajaPorNombre: adminNombre,
            'metadata.actualizacion': new Date(),
          },
        },
        { new: true, runValidators: true },
      )
      .populate('usuario', 'num_empleado nombre')
      .exec();

    if (!actualizada) {
      throw new NotFoundException('Error al actualizar la declaración');
    }

    return actualizada;
  }

  // Método auxiliar para validar transiciones de estatus
  private validarTransicionEstatus(
    estatusActual: EstatusDeclaracionEnum,
    nuevoEstatus: EstatusDeclaracionEnum,
  ): void {
    const transicionesPermitidas: Partial<Record<EstatusDeclaracionEnum, EstatusDeclaracionEnum[]>> = {
      [EstatusDeclaracionEnum.ABIERTA]: [
        EstatusDeclaracionEnum.CONCLUIDA,
        EstatusDeclaracionEnum.CANCELADA,
      ],
      [EstatusDeclaracionEnum.CONCLUIDA]: [EstatusDeclaracionEnum.ABIERTA],
      [EstatusDeclaracionEnum.CANCELADA]: [EstatusDeclaracionEnum.ABIERTA],
      [EstatusDeclaracionEnum.BAJA]: [],
    };

    if (!transicionesPermitidas[estatusActual]?.includes(nuevoEstatus)) {
      throw new BadRequestException(
        `Transición de estatus no permitida: ${estatusActual} -> ${nuevoEstatus}`,
      );
    }
  }

  async obtenerHistorialEstatus(declaracionId: string): Promise<any> {
    return [];
  }

  async validarDeclaracionCompleta(id: string) {
    const declaracion = await this.declaracionModel.findById(id).lean();

    if (!declaracion) {
      throw new NotFoundException('Declaración no encontrada');
    }

    const tipoDeclaracion = declaracion.metadata?.tipo || ''; // INICIAL, MODIFICACION, CONCLUSION
    const tipoDeclaracionNormalizado = diacritics
      .remove(tipoDeclaracion)
      .trim()
      .toUpperCase();
    const tipoFormato = declaracion.metadata?.declaracionCompleta
      ? DECLARACION_FORMATOS.COMPLETA
      : DECLARACION_FORMATOS.SIMPLIFICADA;

    // 🔹 Categorías esperadas según el formato
    const categoriasBase = [...(DECLARACION_CATEGORIAS_BASE[tipoFormato] || [])];
    const categoriasExcluidas =
      DECLARACION_CATEGORIAS_EXCLUIR_POR_TIPO[tipoDeclaracionNormalizado] || [];
    const categoriasEsperadas = categoriasBase.filter(
      (categoria) => !categoriasExcluidas.includes(categoria),
    );

    // 🔹 Extraemos las categorías completadas en Situacion Patrimonial e Interes
    const situacion = declaracion.declaracion?.situacionPatrimonial || {};
    const interes = declaracion.declaracion?.interes || {};

    const normalizarCategoria = (categoria: string) =>
      DECLARACION_CATEGORIA_ALIAS[categoria] || categoria;

    const categoriasCompletadas = [
      ...Object.keys(situacion).filter((key) => situacion[key] != null),
      ...Object.keys(interes).filter((key) => interes[key] != null),
    ].map(normalizarCategoria);
    const categoriasCompletadasUnicas = [...new Set(categoriasCompletadas)];

    // 🔹 Calculamos las faltantes
    const faltantes = categoriasEsperadas.filter(
      (categoria) => !categoriasCompletadasUnicas.includes(categoria),
    );

    const progreso = Math.round(
      (categoriasCompletadasUnicas.filter((c) =>
        categoriasEsperadas.includes(c),
      ).length /
        categoriasEsperadas.length) *
        100,
    );

    const completa = faltantes.length === 0;

    return {
      completa,
      progreso,
      faltantes,
      tipoDeclaracion,
      tipoFormato,
    };
  }
}
