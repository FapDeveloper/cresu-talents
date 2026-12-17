import { Routes, Route } from 'react-router-dom'
import { RegisterPage } from './pages/auth/register'
import LoginPage from './pages/auth/login'
import { DashboardPage } from './pages/dashboard'
import { ProtectedRoute } from './components/ProtectedRoute'
import { RepoPage } from './pages/repository'
import { SendCurriculum } from './pages/send-curriculum'
import { AdminRoute } from './components/AdminRoute'
import { AdminUsersPage } from './pages/admin/AdminUsersPage'
import { ForgotPassword } from './pages/forgot-password'
import { ResetPassword } from './pages/reset-password'

function App() {
  return (
    <div>
      <Routes>
        {/*Publicas*/}
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        {/*Privada, necessita apenas login*/}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/enviar-curriculum" element={<SendCurriculum />} />
        </Route>
        <Route path="/esqueci-senha" element={<ForgotPassword />} />
        <Route path="/redefinir-senha" element={<ResetPassword />} />
        {/*Privada, necessita rh*/}
        <Route element={<ProtectedRoute allowedRoles={['RH', 'ADMIN']} />}>
          <Route path="/repositorio" element={<RepoPage />} />
        </Route>
        {/*Privada, necessita admin*/}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        </Route>
        <Route
          path="/admin/usuarios"
          element={
            <AdminRoute>
              <AdminUsersPage />
            </AdminRoute>
          }
        />
      </Routes>
    </div>
  )
}

export default App
