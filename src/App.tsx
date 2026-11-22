import {Routes, Route} from 'react-router-dom'
import { RegisterPage } from './pages/auth/register'
import  LoginPage  from './pages/auth/login'
import { DashboardPage } from './pages/dashboard'
import { ProtectedRoute } from './components/ProtectedRoute'

function App() {

  return (
    <div className="">
      <Routes>
        {/*Publicas*/}
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        {/*Privada, necessita apenas login*/}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          {/* <Route path="/perfil" element={<PerfilPage />} /> */}
        </Route>
        {/*Privada, necessita rh*/}
        <Route element={<ProtectedRoute allowedRoles={['RH']} />}>
          {/* <Route path="/dashboard" element={<DashboardPage />} /> */}
          {/* <Route path="/perfil" element={<PerfilPage />} /> */}
        </Route>
        {/*Privada, necessita admin*/}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          {/* <Route path="/dashboard" element={<DashboardPage />} /> */}
          {/* <Route path="/perfil" element={<PerfilPage />} /> */}
        </Route>
      </Routes>
    </div>
   )
}

export default App
