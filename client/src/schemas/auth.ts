import { z } from 'zod'

export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().optional(),
})
export type User = z.infer<typeof userSchema>

export const authResponseSchema = z.object({
  token: z.string(),
  user: userSchema,
})
export type AuthResponse = z.infer<typeof authResponseSchema>

export const loginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})
export type LoginRequest = z.infer<typeof loginRequestSchema>

export const signupRequestSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
})
export type SignupRequest = z.infer<typeof signupRequestSchema>

export const forgotPasswordRequestSchema = z.object({
  email: z.string().email(),
})
export type ForgotPasswordRequest = z.infer<typeof forgotPasswordRequestSchema>

export const resetPasswordRequestSchema = z.object({
  token: z.string(),
  password: z.string().min(6),
})
export type ResetPasswordRequest = z.infer<typeof resetPasswordRequestSchema>