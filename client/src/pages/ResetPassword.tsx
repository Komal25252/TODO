import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { resetPasswordRequestSchema, type ResetPasswordRequest } from '../schemas/auth'
import { apiFetch } from '../api/http'
import { Link, useSearchParams } from 'react-router-dom'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ResetPasswordRequest>({
    resolver: zodResolver(resetPasswordRequestSchema),
    defaultValues: { token, password: '' },
  })

  const onSubmit = async (values: ResetPasswordRequest) => {
    try {
      await apiFetch('/auth/reset', {
        method: 'POST',
        body: JSON.stringify(values),
      })
      alert('Password has been reset. Please login.')
    } catch (err) {
      const msg = typeof err === 'object' && err && 'message' in err ? (err as { message?: string }).message ?? 'Reset failed' : 'Reset failed'
      alert(msg)
    }
  }

  return (
    <div className="container">
      <h1>Reset Password</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <input type="hidden" {...register('token')} />
        <label>New Password</label>
        <input type="password" {...register('password')} />
        {errors.password && <span>{errors.password.message}</span>}
        <button type="submit" disabled={isSubmitting}>Reset</button>
      </form>
      <p><Link to="/login">Back to Login</Link></p>
    </div>
  )
}
