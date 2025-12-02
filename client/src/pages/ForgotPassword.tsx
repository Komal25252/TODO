import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { forgotPasswordRequestSchema, type ForgotPasswordRequest } from '../schemas/auth'
import { apiFetch } from '../api/http'
import { Link } from 'react-router-dom'

export default function ForgotPassword() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ForgotPasswordRequest>({
    resolver: zodResolver(forgotPasswordRequestSchema),
  })

  const onSubmit = async (values: ForgotPasswordRequest) => {
    try {
      await apiFetch('/auth/forgot', {
        method: 'POST',
        body: JSON.stringify(values),
      })
      alert('If the email exists, a reset link has been sent.')
    } catch (err) {
      const msg = typeof err === 'object' && err && 'message' in err ? (err as { message?: string }).message ?? 'Request failed' : 'Request failed'
      alert(msg)
    }
  }

  return (
    <div className="container">
      <h1>Forgot Password</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <label>Email</label>
        <input type="email" {...register('email')} />
        {errors.email && <span>{errors.email.message}</span>}
        <button type="submit" disabled={isSubmitting}>Send reset link</button>
      </form>
      <p><Link to="/login">Back to Login</Link></p>
    </div>
  )
}
