import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getStudent } from '../../services/studentService'
import Spinner from '../../components/Spinner'
import AlertMessage from '../../components/AlertMessage'

function StudentDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const [student, setStudent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        setStudent(await getStudent(id))
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load the student')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return <Spinner message="Loading student..." />

  if (!student) {
    return (
      <>
        <AlertMessage type="danger" message={error || 'Student not found'} />
        <Link to="/students" className="btn btn-outline-secondary">
          Back to students
        </Link>
      </>
    )
  }

  const rows = [
    ['Admission number', student.admissionNo],
    ['Gender', student.gender],
    ['Date of birth', student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : '—'],
    ['Class', student.classRoom ? `${student.classRoom.name} (${student.classRoom.academicYear})` : '—'],
    ['Guardian name', student.guardianName || '—'],
    ['Guardian phone', student.guardianPhone || '—'],
    ['Address', student.address || '—'],
  ]

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">
          {student.firstName} {student.lastName}
        </h3>
        <div className="d-flex gap-2">
          {user?.role === 'admin' && (
            <Link to={`/students/${student._id}/edit`} className="btn btn-primary">
              Edit
            </Link>
          )}
          <Link to="/students" className="btn btn-outline-secondary">
            Back
          </Link>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <ul className="list-group list-group-flush">
          {rows.map(([label, value]) => (
            <li key={label} className="list-group-item d-flex">
              <span className="text-muted" style={{ width: '200px' }}>
                {label}
              </span>
              <span className="text-capitalize">{value}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

export default StudentDetails