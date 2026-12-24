import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getStudents, deleteStudent } from '../../services/studentService'
import Spinner from '../../components/Spinner'
import AlertMessage from '../../components/AlertMessage'
import SearchBar from '../../components/SearchBar'
import Pagination from '../../components/Pagination'

function StudentList() {
  const { user } = useAuth()
  const location = useLocation()
  const isAdmin = user?.role === 'admin'

  const [students, setStudents] = useState([])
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
        const result = await getStudents({ search, page, limit: 10 })
        setStudents(result.data)
        setTotalPages(result.totalPages)
        setTotal(result.total)
        setError('')
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load students')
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

  const handleDelete = async (student) => {
    if (!window.confirm(`Delete ${student.firstName} ${student.lastName}?`)) return
    setError('')
    try {
      await deleteStudent(student._id)
      setSuccess('Student deleted successfully')
      if (students.length === 1 && page > 1) {
        setPage(page - 1)
      } else {
        setReloadKey((key) => key + 1)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete student')
    }
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Students</h3>
        {isAdmin && (
          <Link to="/students/new" className="btn btn-primary">
            + Add student
          </Link>
        )}
      </div>

      <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />
      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      <div className="mb-3">
        <SearchBar
          value={search}
          onChange={handleSearch}
          placeholder="Search by name or admission number..."
        />
      </div>

      {loading ? (
        <Spinner message="Loading students..." />
      ) : (
        <div className="card shadow-sm border-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Admission No</th>
                  <th>Name</th>
                  <th>Gender</th>
                  <th>Class</th>
                  <th>Guardian phone</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center text-muted py-4">
                      No students found
                    </td>
                  </tr>
                )}
                {students.map((s) => (
                  <tr key={s._id}>
                    <td>{s.admissionNo}</td>
                    <td>
                      {s.firstName} {s.lastName}
                    </td>
                    <td className="text-capitalize">{s.gender}</td>
                    <td>{s.classRoom?.name || '—'}</td>
                    <td>{s.guardianPhone || '—'}</td>
                    <td className="text-end">
                      <Link to={`/students/${s._id}`} className="btn btn-sm btn-outline-secondary me-1">
                        View
                      </Link>
                      {isAdmin && (
                        <>
                          <Link to={`/students/${s._id}/edit`} className="btn btn-sm btn-outline-primary me-1">
                            Edit
                          </Link>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(s)}>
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
        <span className="text-muted">{total} student(s)</span>
        <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </>
  )
}

export default StudentList