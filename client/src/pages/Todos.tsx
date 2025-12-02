import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { apiFetch } from '../api/http'
import { todosListSchema, type Todo, createTodoRequestSchema } from '../schemas/todo'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useAuthStore } from '../store/auth'

const CreateSchema = createTodoRequestSchema

export default function Todos() {
  const { clearAuth } = useAuthStore()
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingTitle, setEditingTitle] = useState<string>('')

  const { data: todos = [], isLoading, refetch } = useQuery({
    queryKey: ['todos'],
    queryFn: () => apiFetch('/todos', {}, todosListSchema),
  })

  const createMutation = useMutation({
    mutationFn: (values: z.infer<typeof CreateSchema>) =>
      apiFetch<Todo>('/todos', { method: 'POST', body: JSON.stringify(values) }),
    onSuccess: () => refetch(),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      apiFetch<Todo>(`/todos/${id}`, { method: 'PATCH', body: JSON.stringify({ title }) }),
    onSuccess: () => {
      setEditingId(null)
      setEditingTitle('')
      refetch()
    },
  })

  const toggleMutation = useMutation({
    mutationFn: (t: Todo) =>
      apiFetch<Todo>(`/todos/${t.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !t.completed }),
      }),
    onSuccess: () => refetch(),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/todos/${id}`, { method: 'DELETE' }),
    onSuccess: () => refetch(),
  })

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<z.infer<typeof CreateSchema>>({
    resolver: zodResolver(CreateSchema),
  })

  const onSubmit = (values: z.infer<typeof CreateSchema>) => {
    createMutation.mutate(values, {
      onSuccess: () => reset(),
      onError: (err) => {
        const msg = typeof err === 'object' && err && 'message' in err ? (err as { message?: string }).message ?? 'Create failed' : 'Create failed'
        alert(msg)
      },
    })
  }

  const filtered = todos.filter((t) => {
    if (filter === 'active') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })

  return (
    <div className="container">
      <header className="page-header">
        <h1>Todos</h1>
        <button onClick={() => { clearAuth() }}>Logout</button>
      </header>

      <form onSubmit={handleSubmit(onSubmit)} style={{ marginBottom: 16 }}>
        <input placeholder="What needs to be done?" {...register('title')} />
        {errors.title && <span>{errors.title.message}</span>}
        <button type="submit" disabled={isSubmitting}>Add</button>
      </form>

      <div style={{ marginBottom: 16 }}>
        <button onClick={() => setFilter('all')} disabled={filter==='all'}>All</button>{' '}
        <button onClick={() => setFilter('active')} disabled={filter==='active'}>Active</button>{' '}
        <button onClick={() => setFilter('completed')} disabled={filter==='completed'}>Completed</button>
      </div>

      {isLoading ? (
        <p>Loading...</p>
      ) : (
        <ul>
          {filtered.map((t) => (
            <li key={t.id} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input type="checkbox" checked={t.completed} onChange={() => toggleMutation.mutate(t)} />
              {editingId === t.id ? (
                <>
                  <input
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <button
                    onClick={() => updateMutation.mutate({ id: t.id, title: editingTitle })}
                    disabled={editingTitle.trim().length === 0}
                  >Save</button>
                  <button onClick={() => { setEditingId(null); setEditingTitle('') }}>Cancel</button>
                </>
              ) : (
                <>
                  <span style={{ flex: 1, textDecoration: t.completed ? 'line-through' : 'none' }}>{t.title}</span>
                  <button onClick={() => { setEditingId(t.id); setEditingTitle(t.title) }}>Edit</button>
                  <button onClick={() => deleteMutation.mutate(t.id)}>Delete</button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
