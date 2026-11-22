import {Routes, Route} from 'react-router-dom'
import { RegisterPage } from './pages/auth/register'
import  LoginPage  from './pages/auth/login'
import { DashboardPage } from './pages/dashboard'
import { ProtectedRoute } from './components/ProtectedRoute'
import { RepoPage } from './pages/repositorio'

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
        </Route>
        {/*Privada, necessita rh*/}
        <Route element={<ProtectedRoute allowedRoles={['RH', 'ADMIN']} />}>
          <Route path="/repositorio" element={<RepoPage />} />
        </Route>
        {/*Privada, necessita admin*/}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>

        </Route>
      </Routes>
    </div>
   )
}

export default App
