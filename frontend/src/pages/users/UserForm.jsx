import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { createUser, getUser, updateUser } from '../../services/userService'
import Spinner from '../../components/Spinner'
import AlertMessage from '../../components/AlertMessage'
import FormField from '../../components/FormField'

const emptyForm = { name: '', email: '', password: '', role: 'teacher' }

function UserForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { user: currentUser } = useAuth()
  const editingSelf = isEdit && id === currentUser?._id

  const [formData, setFormData] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  useEffect(() => {
    if (!isEdit) return
    const load = async () => {
      try {
        const u = await getUser(id)
        setFormData({ name: u.name, email: u.email, password: '', role: u.role })
      } catch (err) {
        setServerError(err.response?.data?.message || 'Could not load the user')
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
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required'
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = 'Enter a valid email address'
    }

    if (!isEdit && !formData.password) {
      newErrors.password = 'Password is required'
    } else if (formData.password && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }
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
      email: formData.email.trim(),
      role: formData.role,
    }
    if (formData.password) payload.password = formData.password

    setSaving(true)
    try {
      if (isEdit) {
        await updateUser(id, payload)
      } else {
        await createUser(payload)
      }
      navigate('/users', {
        state: { message: isEdit ? 'User updated successfully' : 'User created successfully' },
      })
    } catch (err) {
      setServerError(err.response?.data?.message || 'Could not save the user')
      setErrors(err.response?.data?.errors || {})
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Spinner message="Loading user..." />

  return (
    <>
      <h3 className="mb-3">{isEdit ? 'Edit user' : 'Add user'}</h3>

      <AlertMessage type="danger" message={serverError} onClose={() => setServerError('')} />

      <div className="card shadow-sm border-0">
        <div className="card-body">
          <form onSubmit={handleSubmit} noValidate>
            <div className="row">
              <div className="col-md-6">
                <FormField label="Full name" name="name" error={errors.name}>
                  <input id="name" name="name" className={inputClass('name')}
                    value={formData.name} onChange={handleChange} />
                </FormField>
              </div>
              <div className="col-md-6">
                <FormField label="Email" name="email" error={errors.email}>
                  <input id="email" name="email" type="email" className={inputClass('email')}
                    value={formData.email} onChange={handleChange} />
                </FormField>
              </div>
              <div className="col-md-6">
                <FormField
                  label={isEdit ? 'New password (leave blank to keep the current one)' : 'Password'}
                  name="password"
                  error={errors.password}
                >
                  <input id="password" name="password" type="password" className={inputClass('password')}
                    value={formData.password} onChange={handleChange} />
                </FormField>
              </div>
              <div className="col-md-6">
                <FormField label="Role" name="role" error={errors.role}>
                  <select id="role" name="role" className={`form-select ${errors.role ? 'is-invalid' : ''}`}
                    value={formData.role} onChange={handleChange} disabled={editingSelf}>
                    <option value="teacher">Teacher</option>
                    <option value="admin">Admin</option>
                  </select>
                  {editingSelf && (
                    <div className="form-text">You can't change your own role.</div>
                  )}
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
                  'Update user'
                ) : (
                  'Create user'
                )}
              </button>
              <Link to="/users" className="btn btn-outline-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}

export default UserForm