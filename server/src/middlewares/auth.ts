import { NextFunction, Request, Response } from 'express'
import { verifyJwt } from '../utils/jwt'

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' })
  }
  const token = auth.slice('Bearer '.length)
  const payload = verifyJwt<{ userId: string }>(token)
  if (!payload?.userId) {
    return res.status(401).json({ message: 'Unauthorized' })
  }
  ;(req as any).userId = payload.userId
  next()
}