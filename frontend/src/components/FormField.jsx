function FormField({ label, name, error, children }) {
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

export default FormField