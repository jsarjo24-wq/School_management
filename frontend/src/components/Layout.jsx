import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Sidebar from './Sidebar'

function Layout({ userName, role, onLogout }) {
  return (
    <>
      <Navbar userName={userName} role={role} onLogout={onLogout} />
      <div className="container-fluid">
        <div className="row">
          <div className="col-12 col-md-3 col-lg-2 p-0">
            <Sidebar role={role} />
          </div>
          <main className="col-12 col-md-9 col-lg-10 p-4">
            <Outlet />
          </main>
        </div>
      </div>
    </>
  )
}

export default Layout