import { Router } from 'express'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { User } from '../models/User'
import { signJwt } from '../utils/jwt'

const router = Router()

const signupSchema = z.object({ name: z.string().min(2), email: z.string().email(), password: z.string().min(6) })
const loginSchema = z.object({ email: z.string().email(), password: z.string().min(6) })
const forgotSchema = z.object({ email: z.string().email() })
const resetSchema = z.object({ token: z.string(), password: z.string().min(6) })

router.post('/signup', async (req, res, next) => {
  try {
    const parsed = signupSchema.parse(req.body)
    const existing = await User.findOne({ email: parsed.email })
    if (existing) return res.status(400).json({ message: 'Email already in use' })
    const passwordHash = await bcrypt.hash(parsed.password, 10)
    const user = await User.create({ email: parsed.email, name: parsed.name, passwordHash })
    const token = signJwt({ userId: user.id })
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } })
  } catch (err) {
    next(err)
  }
})

router.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.parse(req.body)
    const user = await User.findOne({ email: parsed.email })
    if (!user) return res.status(400).json({ message: 'Invalid credentials' })
    const ok = await bcrypt.compare(parsed.password, user.passwordHash)
    if (!ok) return res.status(400).json({ message: 'Invalid credentials' })
    const token = signJwt({ userId: user.id })
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } })
  } catch (err) {
    next(err)
  }
})

router.post('/forgot', async (req, res, next) => {
  try {
    const parsed = forgotSchema.parse(req.body)
    const user = await User.findOne({ email: parsed.email })
    if (user) {
      const token = Math.random().toString(36).slice(2)
      const expires = new Date(Date.now() + 1000 * 60 * 30) // 30 minutes
      user.resetToken = token
      user.resetTokenExpires = expires
      await user.save()
      // In real app, email token to user. For assignment, we just store it.
    }
    res.json({ message: 'If the email exists, a reset link has been sent.' })
  } catch (err) {
    next(err)
  }
})

router.post('/reset', async (req, res, next) => {
  try {
    const parsed = resetSchema.parse(req.body)
    const user = await User.findOne({ resetToken: parsed.token, resetTokenExpires: { $gt: new Date() } })
    if (!user) return res.status(400).json({ message: 'Invalid or expired reset token' })
    user.passwordHash = await bcrypt.hash(parsed.password, 10)
    user.resetToken = undefined
    user.resetTokenExpires = undefined
    await user.save()
    res.json({ message: 'Password updated' })
  } catch (err) {
    next(err)
  }
})

export default router