export default function FormField({ label, error, required, children }) {
  return (
    <div className={`form-field ${error ? 'has-error' : ''}`}>
      {label && (
        <label className="field-label">
          {label}
          {required && <span className="required">*</span>}
        </label>
      )}
      {children}
      {error && <span className="field-error">{error}</span>}
    </div>
  )
}
