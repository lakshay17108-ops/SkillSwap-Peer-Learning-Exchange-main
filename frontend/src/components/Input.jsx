export default function Input({
  label,
  id,
  error,
  hint,
  multiline = false,
  rows = 3,
  className = '',
  ...props
}) {
  const inputId = id || props.name;
  const controlClass = `${multiline ? 'field-textarea' : 'field-input'} ${
    error ? 'is-error' : ''
  } ${className}`.trim();

  return (
    <div className="field-group">
      {label && (
        <label className="field-label" htmlFor={inputId}>
          {label}
        </label>
      )}
      {multiline ? (
        <textarea id={inputId} rows={rows} className={controlClass} {...props} />
      ) : (
        <input id={inputId} className={controlClass} {...props} />
      )}
      {error ? (
        <span className="field-error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="field-hint">{hint}</span>
      ) : null}
    </div>
  );
}
