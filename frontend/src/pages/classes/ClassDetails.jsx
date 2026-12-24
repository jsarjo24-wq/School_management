import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getClass } from '../../services/classService'
import { getStudents } from '../../services/studentService'
import Spinner from '../../components/Spinner'
import AlertMessage from '../../components/AlertMessage'

function ClassDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const [classData, setClassData] = useState(null)
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const [c, studentData] = await Promise.all([
          getClass(id),
          getStudents({ classRoom: id, limit: 100 }),
        ])
        setClassData(c)
        setStudents(studentData.data)
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load the class')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return <Spinner message="Loading class..." />

  if (!classData) {
    return (
      <>
        <AlertMessage type="danger" message={error || 'Class not found'} />
        <Link to="/classes" className="btn btn-outline-secondary">
          Back to classes
        </Link>
      </>
    )
  }

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">{classData.name}</h3>
        <div className="d-flex gap-2">
          {user?.role === 'admin' && (
            <Link to={`/classes/${classData._id}/edit`} className="btn btn-primary">
              Edit
            </Link>
          )}
          <Link to="/classes" className="btn btn-outline-secondary">
            Back
          </Link>
        </div>
      </div>

      <div className="card shadow-sm border-0 mb-4">
        <ul className="list-group list-group-flush">
          <li className="list-group-item d-flex">
            <span className="text-muted" style={{ width: '200px' }}>Grade level</span>
            <span>{classData.gradeLevel}</span>
          </li>
          <li className="list-group-item d-flex">
            <span className="text-muted" style={{ width: '200px' }}>Academic year</span>
            <span>{classData.academicYear}</span>
          </li>
          <li className="list-group-item d-flex">
            <span className="text-muted" style={{ width: '200px' }}>Class teacher</span>
            <span>{classData.teacher ? `${classData.teacher.name} (${classData.teacher.email})` : '—'}</span>
          </li>
        </ul>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white fw-semibold">
          Students in this class ({students.length})
        </div>
        <div className="table-responsive">
          <table className="table mb-0">
            <thead>
              <tr>
                <th>Admission No</th>
                <th>Name</th>
                <th>Gender</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center text-muted py-3">
                    No students in this class yet
                  </td>
                </tr>
              )}
              {students.map((s) => (
                <tr key={s._id}>
                  <td>{s.admissionNo}</td>
                  <td>{s.firstName} {s.lastName}</td>
                  <td className="text-capitalize">{s.gender}</td>
                  <td className="text-end">
                    <Link to={`/students/${s._id}`} className="btn btn-sm btn-outline-secondary">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

export default ClassDetails