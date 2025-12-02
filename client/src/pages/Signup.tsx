import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signupRequestSchema, type SignupRequest, authResponseSchema } from '../schemas/auth'
import { apiFetch } from '../api/http'
import { useAuthStore } from '../store/auth'
import { Link, useNavigate } from 'react-router-dom'

export default function Signup() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupRequest>({ resolver: zodResolver(signupRequestSchema) })

  const onSubmit = async (values: SignupRequest) => {
    try {
      const res = await apiFetch('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(values),
      }, authResponseSchema)
      setAuth(res.token, res.user)
      navigate('/todos')
    } catch (err) {
      const msg = typeof err === 'object' && err && 'message' in err ? (err as { message?: string }).message ?? 'Signup failed' : 'Signup failed'
      alert(msg)
    }
  }

  return (
    <div className="container">
      <h1>Sign Up</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <label>Name</label>
        <input type="text" {...register('name')} />
        {errors.name && <span>{errors.name.message}</span>}

        <label>Email</label>
        <input type="email" {...register('email')} />
        {errors.email && <span>{errors.email.message}</span>}

        <label>Password</label>
        <input type="password" {...register('password')} />
        {errors.password && <span>{errors.password.message}</span>}

        <button type="submit" disabled={isSubmitting}>Create account</button>
      </form>
      <p>
        <Link to="/login">Already have an account? Login</Link>
      </p>
    </div>
  )
}
