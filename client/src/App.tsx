import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuthStore } from './store/auth'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Todos from './pages/Todos'

export default function App() {
  const { token } = useAuthStore()

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/todos" element={token ? <Todos /> : <Navigate to="/login" replace />} />
      <Route path="/" element={<Navigate to={token ? '/todos' : '/login'} replace />} />
      <Route path="*" element={<Navigate to={token ? '/todos' : '/login'} replace />} />
    </Routes>
  )
}
