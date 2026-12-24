import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getUsers, deleteUser } from '../../services/userService'
import Spinner from '../../components/Spinner'
import AlertMessage from '../../components/AlertMessage'
import SearchBar from '../../components/SearchBar'
import Pagination from '../../components/Pagination'

function UserList() {
  const { user: currentUser } = useAuth()
  const location = useLocation()

  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(location.state?.message || '')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const result = await getUsers({ search, role, page, limit: 10 })
        setUsers(result.data)
        setTotalPages(result.totalPages)
        setTotal(result.total)
        setError('')
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load users')
      } finally {
        setLoading(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [search, role, page, reloadKey])

  const handleSearch = (value) => {
    setSearch(value)
    setPage(1)
  }

  const handleRole = (e) => {
    setRole(e.target.value)
    setPage(1)
  }

  const handleDelete = async (u) => {
    if (!window.confirm(`Delete ${u.name}?`)) return
    setError('')
    try {
      await deleteUser(u._id)
      setSuccess('User deleted successfully')
      if (users.length === 1 && page > 1) {
        setPage(page - 1)
      } else {
        setReloadKey((key) => key + 1)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete user')
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Users</h3>
        <Link to="/users/new" className="btn btn-primary">
          + Add user
        </Link>
      </div>

      <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />
      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      <div className="row g-2 mb-3">
        <div className="col-12 col-md-8">
          <SearchBar value={search} onChange={handleSearch} placeholder="Search by name or email..." />
        </div>
        <div className="col-12 col-md-4">
          <select className="form-select" value={role} onChange={handleRole}>
            <option value="">All roles</option>
            <option value="admin">Admin</option>
            <option value="teacher">Teacher</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Spinner message="Loading users..." />
      ) : (
        <div className="card shadow-sm border-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 && (
                  <tr>
                    <td colSpan="4" className="text-center text-muted py-4">
                      No users found
                    </td>
                  </tr>
                )}
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      {u.name}
                      {u._id === currentUser?._id && <span className="text-muted"> (you)</span>}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge text-capitalize ${u.role === 'admin' ? 'bg-primary' : 'bg-secondary'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="text-end">
                      <Link to={`/users/${u._id}/edit`} className="btn btn-sm btn-outline-primary me-1">
                        Edit
                      </Link>
                      {u._id !== currentUser?._id && (
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(u)}>
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mt-3">
        <span className="text-muted">{total} user(s)</span>
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </>
  )
}

export default UserList