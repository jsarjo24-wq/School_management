import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AlertMessage from '../components/AlertMessage'

function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from?.pathname || '/dashboard'

  const [formData, setformData] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [serverError, setServerError] = useState('')

  // Handle input changes
  const handleChange = (e) => {
    setformData({ ...formData, [e.target.name]: e.target.value })
  }

  const validate = () => {
    const newerrors = {}

    if (!formData.email) {
      newerrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newerrors.email = 'Email is invalid'
    }

    if (!formData.password) {
      newerrors.password = 'Password is required'
    } else if (formData.password.length < 6) {
      newerrors.password = 'Password must be at least 6 characters'
    }

    return newerrors
  }

  // Handle form submission
  const handlesubmit = async (e) => {
    e.preventDefault()
    setServerError('')

    const validationErrors = validate()
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setLoading(true)
    try {
      await login(formData)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'Login failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  // Render the login form
  return (
    <div
      className="container d-flex justify-content-center align-items-center"
      style={{ minHeight: '100vh' }}
    >
      <div className="card shadow-sm p-4" style={{ width: '100%', maxWidth: '420px' }}>
        <h3 className="text-center mb-1">School Management</h3>
        <p className="text-center text-muted mb-4">Sign in to your account</p>

        <AlertMessage
          type="danger"
          message={serverError}
          onClose={() => setServerError('')}
        />

        <form onSubmit={handlesubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">Email</label>
            <input
              id="email"
              type="email"
              name="email"
              className={`form-control ${errors.email ? 'is-invalid' : ''}`}
              value={formData.email}
              onChange={handleChange}
            />
            <div className="invalid-feedback">{errors.email}</div>
          </div>

          <div className="mb-3">
            <label htmlFor="password" className="form-label">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              className={`form-control ${errors.password ? 'is-invalid' : ''}`}
              value={formData.password}
              onChange={handleChange}
            />
            <div className="invalid-feedback">{errors.password}</div>
          </div>

          <button type="submit" className="btn btn-primary w-100" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2"></span>
                Signing in...
              </>
            ) : (
              'Login'
            )}
          </button>
        </form>

        <p className="text-center mt-3 mb-0">
          No account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  )
}

export default Login