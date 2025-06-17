import { Schema } from 'mongoose';

export const TemporalSchema = new Schema({
  mensaje: String,
  fecha: Date,
  estado: String,
},
{
    collection: 'temporal', // 👈 Forzamos el nombre exacto
  },);
