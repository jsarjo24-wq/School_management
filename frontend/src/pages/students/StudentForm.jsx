import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createStudent, getStudent, updateStudent } from '../../services/studentService'
import { getClasses } from '../../services/classService'
import Spinner from '../../components/Spinner'
import AlertMessage from '../../components/AlertMessage'

const emptyForm = {
  firstName: '',
  lastName: '',
  admissionNo: '',
  gender: '',
  dateOfBirth: '',
  guardianName: '',
  guardianPhone: '',
  address: '',
  classRoom: '',
}

function Field({ label, name, error, children }) {
  return (
    <div className="mb-3">
      <label htmlFor={name} className="form-label">
        {label}
      </label>
      {children}
      <div className="invalid-feedback d-block">{error}</div>
    </div>
  )
}

function StudentForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [formData, setFormData] = useState(emptyForm)
  const [classes, setClasses] = useState([])
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const classData = await getClasses({ limit: 100 })
        setClasses(classData.data)

        if (isEdit) {
          const s = await getStudent(id)
          setFormData({
            firstName: s.firstName,
            lastName: s.lastName,
            admissionNo: s.admissionNo,
            gender: s.gender,
            dateOfBirth: s.dateOfBirth ? s.dateOfBirth.slice(0, 10) : '',
            guardianName: s.guardianName || '',
            guardianPhone: s.guardianPhone || '',
            address: s.address || '',
            classRoom: s.classRoom?._id || '',
          })
        }
      } catch (err) {
        setServerError(err.response?.data?.message || 'Could not load the form data')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, isEdit])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const inputClass = (name) => `form-control ${errors[name] ? 'is-invalid' : ''}`

  const validate = () => {
    const newErrors = {}
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required'
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required'
    if (!formData.admissionNo.trim()) newErrors.admissionNo = 'Admission number is required'
    if (!formData.gender) newErrors.gender = 'Please choose a gender'
    if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required'
    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const validationErrors = validate()
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setSaving(true)
    try {
      if (isEdit) {
        await updateStudent(id, formData)
      } else {
        await createStudent(formData)
      }
      navigate('/students', {
        state: { message: isEdit ? 'Student updated successfully' : 'Student added successfully' },
      })
    } catch (err) {
      setServerError(err.response?.data?.message || 'Could not save the student')
      setErrors(err.response?.data?.errors || {})
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Spinner message="Loading form..." />

  return (
    <>
      <h3 className="mb-3">{isEdit ? 'Edit student' : 'Add student'}</h3>

      <AlertMessage type="danger" message={serverError} onClose={() => setServerError('')} />

      <div className="card shadow-sm border-0">
        <div className="card-body">
          <form onSubmit={handleSubmit} noValidate>
            <div className="row">
              <div className="col-md-6">
                <Field label="First name" name="firstName" error={errors.firstName}>
                  <input id="firstName" name="firstName" className={inputClass('firstName')}
                    value={formData.firstName} onChange={handleChange} />
                </Field>
              </div>
              <div className="col-md-6">
                <Field label="Last name" name="lastName" error={errors.lastName}>
                  <input id="lastName" name="lastName" className={inputClass('lastName')}
                    value={formData.lastName} onChange={handleChange} />
                </Field>
              </div>
              <div className="col-md-6">
                <Field label="Admission number" name="admissionNo" error={errors.admissionNo}>
                  <input id="admissionNo" name="admissionNo" className={inputClass('admissionNo')}
                    value={formData.admissionNo} onChange={handleChange} />
                </Field>
              </div>
              <div className="col-md-6">
                <Field label="Gender" name="gender" error={errors.gender}>
                  <select id="gender" name="gender" className={`form-select ${errors.gender ? 'is-invalid' : ''}`}
                    value={formData.gender} onChange={handleChange}>
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </Field>
              </div>
              <div className="col-md-6">
                <Field label="Date of birth" name="dateOfBirth" error={errors.dateOfBirth}>
                  <input id="dateOfBirth" name="dateOfBirth" type="date" className={inputClass('dateOfBirth')}
                    value={formData.dateOfBirth} onChange={handleChange} />
                </Field>
              </div>
              <div className="col-md-6">
                <Field label="Class" name="classRoom" error={errors.classRoom}>
                  <select id="classRoom" name="classRoom" className={`form-select ${errors.classRoom ? 'is-invalid' : ''}`}
                    value={formData.classRoom} onChange={handleChange}>
                    <option value="">No class</option>
                    {classes.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.academicYear})
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <div className="col-md-6">
                <Field label="Guardian name" name="guardianName" error={errors.guardianName}>
                  <input id="guardianName" name="guardianName" className={inputClass('guardianName')}
                    value={formData.guardianName} onChange={handleChange} />
                </Field>
              </div>
              <div className="col-md-6">
                <Field label="Guardian phone" name="guardianPhone" error={errors.guardianPhone}>
                  <input id="guardianPhone" name="guardianPhone" className={inputClass('guardianPhone')}
                    value={formData.guardianPhone} onChange={handleChange} />
                </Field>
              </div>
              <div className="col-12">
                <Field label="Address" name="address" error={errors.address}>
                  <input id="address" name="address" className={inputClass('address')}
                    value={formData.address} onChange={handleChange} />
                </Field>
              </div>
            </div>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Saving...
                  </>
                ) : isEdit ? (
                  'Update student'
                ) : (
                  'Save student'
                )}
              </button>
              <Link to="/students" className="btn btn-outline-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}

export default StudentForm