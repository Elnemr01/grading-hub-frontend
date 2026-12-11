import { Navigate, Route, Routes } from 'react-router'
import './App.css'
import Navbar from './myComponents/navbar/Navbar'
import UserLayout, { UserRoutes } from './layouts/UserLayout'
import StudentLayout, { StudentRoutes } from './layouts/StudentLayout'
import AdminLayout, { AdminRoutes } from './layouts/AdminLayout'
import { Toaster } from 'react-hot-toast'
import NotFound from './pages/notFound/NotFound'

function App() {


  return (
    <div className="App">
      <Toaster/>
      <Navbar/>
      <Routes>

        <Route path="/" element={<UserLayout/>} >
          {UserRoutes}
        </Route>

        <Route path="/student" element={<StudentLayout/>} >
          {StudentRoutes}
        </Route>

        <Route path="/admin" element={<AdminLayout/>} >
          {AdminRoutes}
        </Route>

        <Route path="*" element={<NotFound />} />

      </Routes>
    </div>
  )
}

export default App
