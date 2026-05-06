import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { OwnerOrAdminGuard } from './owner-or-admin.guard';

@Injectable()
export class OwnerGuard extends OwnerOrAdminGuard {
  constructor(@InjectConnection() db: Connection) {
    super(db);
  }

  protected allowAdminAccess(): boolean {
    return false;
  }
}
