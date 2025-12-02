import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginRequestSchema, type LoginRequest, authResponseSchema } from '../schemas/auth'
import { apiFetch } from '../api/http'
import { useAuthStore } from '../store/auth'
import { Link, useNavigate } from 'react-router-dom'

export default function Login() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginRequest>({ resolver: zodResolver(loginRequestSchema) })

  const onSubmit = async (values: LoginRequest) => {
    try {
      const res = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify(values),
      }, authResponseSchema)
      setAuth(res.token, res.user)
      navigate('/todos')
    } catch (err) {
      const msg = typeof err === 'object' && err && 'message' in err ? (err as { message?: string }).message ?? 'Login failed' : 'Login failed'
      alert(msg)
    }
  }

  return (
    <div className="container">
      <h1>Login</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <label>Email</label>
        <input type="email" {...register('email')} />
        {errors.email && <span>{errors.email.message}</span>}

        <label>Password</label>
        <input type="password" {...register('password')} />
        {errors.password && <span>{errors.password.message}</span>}

        <button type="submit" disabled={isSubmitting}>Login</button>
      </form>
      <p>
        <Link to="/signup">Create an account</Link> ·{' '}
        <Link to="/forgot-password">Forgot password?</Link>
      </p>
    </div>
  )
}
