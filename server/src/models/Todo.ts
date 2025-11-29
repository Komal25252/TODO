import { Schema, model, Types } from 'mongoose'

const todoSchema = new Schema(
  {
    user: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true },
)

export const Todo = model('Todo', todoSchema)