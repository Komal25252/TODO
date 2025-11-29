import { Schema, model } from 'mongoose'

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, index: true },
    name: { type: String },
    passwordHash: { type: String, required: true },
    resetToken: { type: String },
    resetTokenExpires: { type: Date },
  },
  { timestamps: true },
)

export const User = model('User', userSchema)