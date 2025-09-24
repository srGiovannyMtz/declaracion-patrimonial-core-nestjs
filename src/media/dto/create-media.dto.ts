// src/media/dto/create-media.dto.ts
export class CreateMediaDto {
  readonly usuarioId: string;
  readonly associatedId?: string;
  readonly associatedModel?: string;
  readonly description?: string;
}