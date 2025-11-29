import { z } from 'zod'

export const todoSchema = z.object({
  id: z.string(),
  title: z.string(),
  completed: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
})
export type Todo = z.infer<typeof todoSchema>

export const todosListSchema = z.array(todoSchema)
export type TodosList = z.infer<typeof todosListSchema>

export const createTodoRequestSchema = z.object({
  title: z.string().min(1),
})
export type CreateTodoRequest = z.infer<typeof createTodoRequestSchema>

export const updateTodoRequestSchema = z.object({
  title: z.string().min(1),
  completed: z.boolean().optional(),
})
export type UpdateTodoRequest = z.infer<typeof updateTodoRequestSchema>