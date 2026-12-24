import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getClasses, deleteClass } from '../../services/classService'
import Spinner from '../../components/Spinner'
import AlertMessage from '../../components/AlertMessage'
import SearchBar from '../../components/SearchBar'
import Pagination from '../../components/Pagination'

function ClassList() {
  const { user } = useAuth()
  const location = useLocation()
  const isAdmin = user?.role === 'admin'

  const [classes, setClasses] = useState([])
  const [search, setSearch] = useState('')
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
        const result = await getClasses({ search, page, limit: 10 })
        setClasses(result.data)
        setTotalPages(result.totalPages)
        setTotal(result.total)
        setError('')
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load classes')
      } finally {
        setLoading(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [search, page, reloadKey])

  const handleSearch = (value) => {
    setSearch(value)
    setPage(1)
  }

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete class ${c.name}?`)) return
    setError('')
    try {
      await deleteClass(c._id)
      setSuccess('Class deleted successfully')
      if (classes.length === 1 && page > 1) {
        setPage(page - 1)
      } else {
        setReloadKey((key) => key + 1)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete class')
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Classes</h3>
        {isAdmin && (
          <Link to="/classes/new" className="btn btn-primary">
            + Add class
          </Link>
        )}
      </div>

      <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />
      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      <div className="mb-3">
        <SearchBar
          value={search}
          onChange={handleSearch}
          placeholder="Search by class name or academic year..."
        />
      </div>

      {loading ? (
        <Spinner message="Loading classes..." />
      ) : (
        <div className="card shadow-sm border-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Grade</th>
                  <th>Academic year</th>
                  <th>Teacher</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {classes.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center text-muted py-4">
                      No classes found
                    </td>
                  </tr>
                )}
                {classes.map((c) => (
                  <tr key={c._id}>
                    <td>{c.name}</td>
                    <td>{c.gradeLevel}</td>
                    <td>{c.academicYear}</td>
                    <td>{c.teacher?.name || '—'}</td>
                    <td className="text-end">
                      <Link to={`/classes/${c._id}`} className="btn btn-sm btn-outline-secondary me-1">
                        View
                      </Link>
                      {isAdmin && (
                        <>
                          <Link to={`/classes/${c._id}/edit`} className="btn btn-sm btn-outline-primary me-1">
                            Edit
                          </Link>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c)}>
                            Delete
                          </button>
                        </>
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
        <span className="text-muted">{total} class(es)</span>
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </>
  )
}

export default ClassList