import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createClass, getClass, updateClass } from '../../services/classService'
import { getUsers } from '../../services/userService'
import Spinner from '../../components/Spinner'
import AlertMessage from '../../components/AlertMessage'
import FormField from '../../components/FormField'

const emptyForm = {
  name: '',
  gradeLevel: '',
  academicYear: '',
  teacher: '',
}

function ClassForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [formData, setFormData] = useState(emptyForm)
  const [teachers, setTeachers] = useState([])
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const teacherData = await getUsers({ role: 'teacher', limit: 100 })
        setTeachers(teacherData.data)

        if (isEdit) {
          const c = await getClass(id)
          setFormData({
            name: c.name,
            gradeLevel: String(c.gradeLevel),
            academicYear: c.academicYear,
            teacher: c.teacher?._id || '',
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
    if (!formData.name.trim()) newErrors.name = 'Class name is required'

    const grade = Number(formData.gradeLevel)
    if (!formData.gradeLevel) {
      newErrors.gradeLevel = 'Grade level is required'
    } else if (!Number.isInteger(grade) || grade < 1 || grade > 12) {
      newErrors.gradeLevel = 'Grade level must be a whole number from 1 to 12'
    }

    if (!formData.academicYear.trim()) newErrors.academicYear = 'Academic year is required'
    return newErrors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const validationErrors = validate()
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    const payload = {
      name: formData.name.trim(),
      gradeLevel: Number(formData.gradeLevel),
      academicYear: formData.academicYear.trim(),
      teacher: formData.teacher,
    }

    setSaving(true)
    try {
      if (isEdit) {
        await updateClass(id, payload)
      } else {
        await createClass(payload)
      }
      navigate('/classes', {
        state: { message: isEdit ? 'Class updated successfully' : 'Class added successfully' },
      })
    } catch (err) {
      setServerError(err.response?.data?.message || 'Could not save the class')
      setErrors(err.response?.data?.errors || {})
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Spinner message="Loading form..." />

  return (
    <>
      <h3 className="mb-3">{isEdit ? 'Edit class' : 'Add class'}</h3>

      <AlertMessage type="danger" message={serverError} onClose={() => setServerError('')} />

      <div className="card shadow-sm border-0">
        <div className="card-body">
          <form onSubmit={handleSubmit} noValidate>
            <div className="row">
              <div className="col-md-6">
                <FormField label="Class name" name="name" error={errors.name}>
                  <input id="name" name="name" placeholder="e.g. Grade 7A" className={inputClass('name')}
                    value={formData.name} onChange={handleChange} />
                </FormField>
              </div>
              <div className="col-md-6">
                <FormField label="Grade level (1-12)" name="gradeLevel" error={errors.gradeLevel}>
                  <input id="gradeLevel" name="gradeLevel" type="number" min="1" max="12"
                    className={inputClass('gradeLevel')} value={formData.gradeLevel} onChange={handleChange} />
                </FormField>
              </div>
              <div className="col-md-6">
                <FormField label="Academic year" name="academicYear" error={errors.academicYear}>
                  <input id="academicYear" name="academicYear" placeholder="e.g. 2026/2027"
                    className={inputClass('academicYear')} value={formData.academicYear} onChange={handleChange} />
                </FormField>
              </div>
              <div className="col-md-6">
                <FormField label="Class teacher" name="teacher" error={errors.teacher}>
                  <select id="teacher" name="teacher" className={`form-select ${errors.teacher ? 'is-invalid' : ''}`}
                    value={formData.teacher} onChange={handleChange}>
                    <option value="">No teacher</option>
                    {teachers.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.name} ({t.email})
                      </option>
                    ))}
                  </select>
                </FormField>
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
                  'Update class'
                ) : (
                  'Save class'
                )}
              </button>
              <Link to="/classes" className="btn btn-outline-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}

export default ClassForm