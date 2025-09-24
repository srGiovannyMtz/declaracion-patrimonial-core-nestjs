// src/media/media.service.ts
import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Media } from './schemas/media.schema';
import { CreateMediaDto } from './dto/create-media.dto';
import { StorageService } from 'src/_utils/storage/storage.service';

@Injectable()
export class MediaService {
  constructor(
    @InjectModel(Media.name) private mediaModel: Model<Media>,
    private storageService: StorageService,
  ) {}

  async uploadFile(
    file: Express.Multer.File,  // Cambiamos para recibir el file completo
    createMediaDto: CreateMediaDto
  ): Promise<Media> {
    try {
      // Validar que el archivo existe
      if (!file) {
        throw new Error('No se recibió ningún archivo');
      }

      // Guardar archivo físicamente
      const { filename, path } = await this.storageService.saveFile(
        file.buffer, 
        file.originalname
      );

      // Crear registro en MongoDB
      const mediaData = {
        filename,
        path,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        usuarioId: createMediaDto.usuarioId,
        associatedId: createMediaDto.associatedId,
        associatedModel: createMediaDto.associatedModel || 'General',
        description: createMediaDto.description,
      };

      const media = new this.mediaModel(mediaData);
      return await media.save();
    } catch (error) {
      throw new InternalServerErrorException(`Error al subir el archivo: ${error.message}`);
    }
  }

  // Los demás métodos se mantienen igual...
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
      // Eliminar archivo físico
      await this.storageService.deleteFile(media.filename);
      
      // Soft delete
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
}