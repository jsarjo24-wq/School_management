import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

function MainLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <Navbar userName={user?.name} role={user?.role} onLogout={handleLogout} />
      <div className="container-fluid">
        <div className="row">
          <div className="col-12 col-md-3 col-lg-2 p-0">
            <Sidebar role={user?.role} />
          </div>
          <main className="col-12 col-md-9 col-lg-10 p-4">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  )
}

export default MainLayout