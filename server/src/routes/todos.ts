import { Router } from 'express'
import { z } from 'zod'
import { Todo } from '../models/Todo'
import { requireAuth } from '../middlewares/auth'

const router = Router()

const createSchema = z.object({ title: z.string().min(1) })
const updateSchema = z.object({ title: z.string().min(1).optional(), completed: z.boolean().optional() })

router.use(requireAuth)

router.get('/', async (req, res, next) => {
  try {
    const todos = await Todo.find({ user: (req as any).userId }).sort({ createdAt: -1 })
    res.json(
      todos.map((t) => ({ id: t.id, title: t.title, completed: t.completed, createdAt: t.createdAt.toISOString(), updatedAt: t.updatedAt?.toISOString() })),
    )
  } catch (err) {
    next(err)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const parsed = createSchema.parse(req.body)
    const todo = await Todo.create({ user: (req as any).userId, title: parsed.title })
    res.json({ id: todo.id, title: todo.title, completed: todo.completed, createdAt: todo.createdAt.toISOString(), updatedAt: todo.updatedAt?.toISOString() })
  } catch (err) {
    next(err)
  }
})

router.patch('/:id', async (req, res, next) => {
  try {
    const parsed = updateSchema.parse(req.body)
    const todo = await Todo.findOneAndUpdate({ _id: req.params.id, user: (req as any).userId }, parsed, { new: true })
    if (!todo) return res.status(404).json({ message: 'Todo not found' })
    res.json({ id: todo.id, title: todo.title, completed: todo.completed, createdAt: todo.createdAt.toISOString(), updatedAt: todo.updatedAt?.toISOString() })
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    await Todo.deleteOne({ _id: req.params.id, user: (req as any).userId })
    res.status(204).end()
  } catch (err) {
    next(err)
  }
})

export default router