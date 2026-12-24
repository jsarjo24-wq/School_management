import { NavLink } from 'react-router-dom'

const links = [
  { to: '/dashboard', label: 'Dashboard', roles: ['admin', 'teacher'] },
  { to: '/students', label: 'Students', roles: ['admin', 'teacher'] },
  { to: '/classes', label: 'Classes', roles: ['admin', 'teacher'] },
  { to: '/users', label: 'Users', roles: ['admin'] },
]

function Sidebar({ role }) {
  return (
    <div className="list-group list-group-flush bg-white border-end sidebar">
      {links
        .filter((link) => link.roles.includes(role))
        .map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              'list-group-item list-group-item-action' + (isActive ? ' active' : '')
            }
          >
            {link.label}
          </NavLink>
        ))}
    </div>
  )
}

export default Sidebar