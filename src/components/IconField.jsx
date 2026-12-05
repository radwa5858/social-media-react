import Icon from './Icon';

export default function IconField({ id, label, icon, error, children }) {
  return (
    <div className="auth-field">
      <label htmlFor={id} className="auth-sr-only">
        {label}
      </label>

      <div className={`auth-control${error ? ' has-error' : ''}`}>
        <span className="auth-control-icon">
          <Icon name={icon} />
        </span>
        {children}
      </div>

      {error && (
        <p className="auth-field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}