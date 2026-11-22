import {Routes, Route} from 'react-router-dom'
import { RegisterPage } from './pages/auth/register'
import  LoginPage  from './pages/auth/login'
import { DashboardPage } from './pages/dashboard'
import { ProtectedRoute } from './components/AuthenticatedRoute'

function App() {

  return (
    <div className="">
      <Routes>
        {/*Publicas*/}
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        {/*Privada*/}
        <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        {/* <Route path="/perfil" element={<PerfilPage />} /> */}
      </Route>
      </Routes>
    </div>
   )
}

export default App
