import { NextFunction, Request, Response } from 'express'
import { Log } from '../models/Log'

export async function errorLogger(err: any, req: Request, _res: Response, next: NextFunction) {
  try {
    await Log.create({
      message: err?.message ?? 'Unknown error',
      stack: err?.stack,
      status: err?.status ?? 500,
      path: req.path,
      method: req.method,
    })
  } catch (logErr) {
    console.error('Failed to log error', logErr)
  }
  next(err)
}