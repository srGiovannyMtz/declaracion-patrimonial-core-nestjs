// src/_common/storage/storage.service.ts
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class StorageService {
  private readonly uploadPath = process.env.UPLOAD_PATH || './uploads';

  constructor() {
    this.ensureUploadDirectoryExists();
  }

  private ensureUploadDirectoryExists(): void {
    if (!fs.existsSync(this.uploadPath)) {
      fs.mkdirSync(this.uploadPath, { recursive: true });
    }
  }

  async saveFile(buffer: Buffer, originalName: string): Promise<{ filename: string; path: string }> {
    try {
      const fileExtension = path.extname(originalName);
      const filename = `${uuidv4()}${fileExtension}`;
      const filePath = path.join(this.uploadPath, filename);

      await fs.promises.writeFile(filePath, buffer);
      
      return { filename, path: filePath };
    } catch (error) {
      throw new InternalServerErrorException('Error al guardar el archivo');
    }
  }

  async getFile(filename: string): Promise<Buffer> {
    try {
      const filePath = path.join(this.uploadPath, filename);
      return await fs.promises.readFile(filePath);
    } catch (error) {
      throw new InternalServerErrorException('Error al leer el archivo');
    }
  }

  async deleteFile(filename: string): Promise<void> {
    try {
      const filePath = path.join(this.uploadPath, filename);
      await fs.promises.unlink(filePath);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw new InternalServerErrorException('Error al eliminar el archivo');
      }
    }
  }
}