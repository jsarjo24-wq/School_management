import UserList from './pages/users/UserList'
import UserForm from './pages/users/UserForm'
import ClassList from './pages/classes/ClassList'
import ClassForm from './pages/classes/ClassForm'
import ClassDetails from './pages/classes/ClassDetails'
import StudentList from './pages/students/StudentList'
import StudentForm from './pages/students/StudentForm'
import StudentDetails from './pages/students/StudentDetails'
import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './components/Layout'
import ProtectedRoute from './components/guards/ProtectedRoute'
import RoleRoute from './components/guards/RoleRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import NotFound from './pages/NotFound'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/students" element={<StudentList />} />
        <Route path="/students/:id" element={<StudentDetails />} />
        <Route path="/classes" element={<ClassList />} />
        <Route path="/classes/:id" element={<ClassDetails />} />

          <Route element={<RoleRoute allowedRoles={['admin']} />}>
            <Route path="/students/new" element={<StudentForm />} />
            <Route path="/students/:id/edit" element={<StudentForm />} />
            <Route path="/classes/new" element={<ClassForm />} />
            <Route path="/classes/:id/edit" element={<ClassForm />} />
            <Route path="/users" element={<UserList />} />
            <Route path="/users/new" element={<UserForm />} />
             <Route path="/users/:id/edit" element={<UserForm />} />
          </Route>
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App