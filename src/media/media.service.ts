// src/media/media.service.ts
import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Media } from './schemas/media.schema';
import { CreateMediaDto } from './dto/create-media.dto';
import { StorageService } from 'src/_utils/storage/storage.service';
import {
  INGRESOS_ASSOCIATED_MODELS,
  MEDIA_ASSOCIATED_MODELS,
  MEDIA_ASSOCIATED_MODEL_VALUES,
  MediaAssociatedModel,
  isAssociatedModelHojaDeclaracion,
  isAssociatedModelHojaPercepcion,
  toCanonicalAssociatedModel,
} from './constants/media-associated-model.constants';

export type IngresosMediaByDeclaracion = {
  hojaPercepcion: Media | null;
  hojaDeclaracion: Media | null;
};

@Injectable()
export class MediaService {
  constructor(
    @InjectModel(Media.name) private mediaModel: Model<Media>,
    private storageService: StorageService,
  ) {}

  async uploadFile(
    file: Express.Multer.File,
    createMediaDto: CreateMediaDto,
  ): Promise<Media> {
    try {
      if (!file) {
        throw new BadRequestException('No se recibió ningún archivo');
      }

      const associatedModel = this.resolveAssociatedModel(
        createMediaDto.associatedModel,
      );
      const associatedId = this.normalizeAssociatedId(
        createMediaDto.associatedId,
      );

      if (associatedId) {
        if (isAssociatedModelHojaPercepcion(associatedModel)) {
          await this.deleteActiveIngresoMediaForSlot(associatedId, 'percepcion');
        } else if (isAssociatedModelHojaDeclaracion(associatedModel)) {
          await this.deleteActiveIngresoMediaForSlot(associatedId, 'declaracion');
        }
      }

      const { filename, path } = await this.storageService.saveFile(
        file.buffer,
        file.originalname,
      );

      const mediaData = {
        filename,
        path,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        usuarioId: createMediaDto.usuarioId,
        associatedId,
        associatedModel,
        description: createMediaDto.description,
      };

      const media = new this.mediaModel(mediaData);
      return await media.save();
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException(
        `Error al subir el archivo: ${error.message}`,
      );
    }
  }

  /**
   * Elimina archivos activos del mismo tipo (hoja percepción / hoja declaración)
   * para la declaración, antes de subir uno nuevo (evita duplicados).
   */
  private async deleteActiveIngresoMediaForSlot(
    declaracionId: string,
    slot: 'percepcion' | 'declaracion',
  ): Promise<void> {
    const candidatos = await this.mediaModel
      .find({
        associatedId: declaracionId,
        associatedModel: { $in: INGRESOS_ASSOCIATED_MODELS },
        status: 'active',
      })
      .exec();

    for (const doc of candidatos) {
      const modelo = String(doc.associatedModel);
      const coincide =
        slot === 'percepcion'
          ? isAssociatedModelHojaPercepcion(modelo)
          : isAssociatedModelHojaDeclaracion(modelo);
      if (!coincide) {
        continue;
      }
      const mediaId = String(doc._id);
      try {
        await this.deleteMedia(mediaId);
      } catch {
        await this.mediaModel.findByIdAndUpdate(mediaId, { status: 'deleted' });
      }
    }
  }

  async getIngresoMediaByDeclaracionId(
    declaracionId: string,
  ): Promise<IngresosMediaByDeclaracion> {
    const normalizedDeclaracionId = declaracionId.trim();

    if (!Types.ObjectId.isValid(normalizedDeclaracionId)) {
      throw new BadRequestException('ID de declaración no válido');
    }

    const mediaList = await this.mediaModel
      .find({
        associatedId: normalizedDeclaracionId,
        associatedModel: { $in: INGRESOS_ASSOCIATED_MODELS },
        status: 'active',
      })
      .sort({ createdAt: -1 })
      .exec();

    return {
      hojaPercepcion:
        mediaList.find((media) =>
          isAssociatedModelHojaPercepcion(media.associatedModel),
        ) ?? null,
      hojaDeclaracion:
        mediaList.find((media) =>
          isAssociatedModelHojaDeclaracion(media.associatedModel),
        ) ?? null,
    };
  }

  async deleteIngresoMediaByDeclaracionAndModel(
    declaracionId: string,
    associatedModel: string,
  ): Promise<void> {
    const normalizedDeclaracionId = declaracionId.trim();
    if (!Types.ObjectId.isValid(normalizedDeclaracionId)) {
      throw new BadRequestException('ID de declaración no válido');
    }

    const canonicalModel = this.resolveAssociatedModel(associatedModel);
    const isIngresoModel =
      isAssociatedModelHojaPercepcion(canonicalModel) ||
      isAssociatedModelHojaDeclaracion(canonicalModel);

    if (!isIngresoModel) {
      throw new BadRequestException(
        'Solo se permite eliminar HOJA_PERCEPCION o HOJA_DECLARACION',
      );
    }

    const mediaList = await this.mediaModel
      .find({
        associatedId: normalizedDeclaracionId,
        associatedModel: { $in: INGRESOS_ASSOCIATED_MODELS },
        status: 'active',
      })
      .exec();

    const targetMedia = mediaList.filter((media) => {
      const model = String(media.associatedModel);
      return isAssociatedModelHojaPercepcion(canonicalModel)
        ? isAssociatedModelHojaPercepcion(model)
        : isAssociatedModelHojaDeclaracion(model);
    });

    for (const media of targetMedia) {
      const mediaId = String(media._id);
      try {
        await this.deleteMedia(mediaId);
      } catch {
        await this.mediaModel.findByIdAndUpdate(mediaId, { status: 'deleted' });
      }
    }
  }

  async getFile(mediaId: string): Promise<{ buffer: Buffer; media: Media }> {
    const media = await this.mediaModel.findById(mediaId);
    if (!media) {
      throw new NotFoundException('Archivo no encontrado');
    }

    try {
      const buffer = await this.storageService.getFile(media.filename);
      return { buffer, media };
    } catch (error) {
      throw new NotFoundException('Archivo físico no encontrado');
    }
  }

  async getUserMedia(usuarioId: string): Promise<Media[]> {
    return await this.mediaModel
      .find({ usuarioId, status: 'active' })
      .sort({ createdAt: -1 })
      .exec();
  }

  async deleteMedia(mediaId: string): Promise<void> {
    const media = await this.mediaModel.findById(mediaId);
    if (!media) {
      throw new NotFoundException('Archivo no encontrado');
    }

    try {
      await this.storageService.deleteFile(media.filename);
      await this.mediaModel.findByIdAndUpdate(mediaId, { status: 'deleted' });
    } catch (error) {
      throw new InternalServerErrorException('Error al eliminar el archivo');
    }
  }

  async getMediaInfo(mediaId: string): Promise<Media> {
    const media = await this.mediaModel.findById(mediaId);
    if (!media) {
      throw new NotFoundException('Archivo no encontrado');
    }
    return media;
  }

  private resolveAssociatedModel(
    associatedModel?: string,
  ): MediaAssociatedModel {
    if (!associatedModel) {
      return MEDIA_ASSOCIATED_MODELS.GENERAL;
    }

    const canonicalModel = toCanonicalAssociatedModel(associatedModel);

    if (!canonicalModel) {
      throw new BadRequestException(
        `associatedModel no válido. Valores permitidos: ${MEDIA_ASSOCIATED_MODEL_VALUES.join(', ')}`,
      );
    }

    return canonicalModel;
  }

  private normalizeAssociatedId(associatedId?: string): string | undefined {
    if (!associatedId) {
      return undefined;
    }

    const normalized = associatedId.trim();

    if (normalized.length === 0) {
      return undefined;
    }

    if (!Types.ObjectId.isValid(normalized)) {
      throw new BadRequestException(
        'associatedId no válido. Debe ser un ObjectId válido',
      );
    }

    return normalized;
  }
}
