import {Routes, Route} from 'react-router-dom'
import { RegisterPage } from './pages/auth/register'
import  LoginPage  from './pages/auth/login'

function App() {

  return (
    <div className="">
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Routes>
    </div>
   )
}

export default App
