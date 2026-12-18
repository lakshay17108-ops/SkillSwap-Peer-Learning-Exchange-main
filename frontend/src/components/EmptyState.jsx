export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="state-box">
      {Icon && (
        <Icon
          size={24}
          strokeWidth={1.6}
          style={{ color: 'var(--text-muted)', margin: '0 auto', display: 'block' }}
        />
      )}
      <h3 className="state-title">{title}</h3>
      {description && <p className="state-desc">{description}</p>}
      {action && <div style={{ marginTop: 20 }}>{action}</div>}
    </div>
  );
}
