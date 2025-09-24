// src/media/dto/media-response.dto.ts
export class MediaResponseDto {
  _id: string;
  originalName: string;
  filename: string;
  mimeType: string;
  size: number;
  usuarioId: string;
  associatedId?: string;
  associatedModel?: string;
  createdAt: Date;
  downloadUrl: string;
  previewUrl: string;

  constructor(media: any, baseUrl: string) {
    this._id = media._id;
    this.originalName = media.originalName;
    this.filename = media.filename;
    this.mimeType = media.mimeType;
    this.size = media.size;
    this.usuarioId = media.usuarioId;
    this.associatedId = media.associatedId;
    this.associatedModel = media.associatedModel;
    this.createdAt = media.createdAt;
    this.downloadUrl = `${baseUrl}/media/file/${media._id}`;
    this.previewUrl = `${baseUrl}/media/preview/${media._id}`;
  }
}