import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getStudents } from '../services/studentService'
import { getClasses } from '../services/classService'
import Spinner from '../components/Spinner'
import AlertMessage from '../components/AlertMessage'

function Dashboard() {
  const { user } = useAuth()
  const [totals, setTotals] = useState({ students: 0, classes: 0 })
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const [studentData, classData] = await Promise.all([
          getStudents({ limit: 1 }),
          getClasses({ limit: 5 }),
        ])
        setTotals({ students: studentData.total, classes: classData.total })
        setClasses(classData.data)
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load dashboard data')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <Spinner message="Loading dashboard..." />

  return (
    <>
      <h3 className="mb-1">Welcome, {user?.name}</h3>
      <p className="text-muted text-capitalize">Signed in as {user?.role}</p>

      <AlertMessage type="danger" message={error} onClose={() => setError('')} />

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <div className="text-muted">Total students</div>
              <div className="display-6">{totals.students}</div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <div className="text-muted">Total classes</div>
              <div className="display-6">{totals.classes}</div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card shadow-sm border-0">
            <div className="card-body">
              <div className="text-muted">Your role</div>
              <div className="display-6 text-capitalize">{user?.role}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white fw-semibold">Classes</div>
        <div className="table-responsive">
          <table className="table mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Grade</th>
                <th>Academic year</th>
                <th>Teacher</th>
              </tr>
            </thead>
            <tbody>
              {classes.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center text-muted py-3">
                    No classes yet
                  </td>
                </tr>
              )}
              {classes.map((c) => (
                <tr key={c._id}>
                  <td>{c.name}</td>
                  <td>{c.gradeLevel}</td>
                  <td>{c.academicYear}</td>
                  <td>{c.teacher?.name || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

export default Dashboard