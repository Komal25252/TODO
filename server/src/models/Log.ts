import { Schema, model } from 'mongoose'

const logSchema = new Schema(
  {
    message: { type: String },
    stack: { type: String },
    status: { type: Number },
    path: { type: String },
    method: { type: String },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
)

export const Log = model('Log', logSchema)