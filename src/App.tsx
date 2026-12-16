import { Routes, Route } from 'react-router-dom'
import { RegisterPage } from './pages/auth/register'
import LoginPage from './pages/auth/login'
import { DashboardPage } from './pages/dashboard'
import { ProtectedRoute } from './components/ProtectedRoute'
import { RepoPage } from './pages/repository'
import { SendCurriculum } from './pages/send-curriculum'
import { AdminRoute } from './components/AdminRoute'
import { AdminUsersPage } from './pages/admin/AdminUsersPage'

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
