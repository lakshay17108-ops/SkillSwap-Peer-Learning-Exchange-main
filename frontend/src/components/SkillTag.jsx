import { X } from 'lucide-react';

export default function SkillTag({ label, variant = 'default', onRemove }) {
  const variantClass =
    variant === 'offered'
      ? 'skill-tag--offered'
      : variant === 'wanted'
      ? 'skill-tag--wanted'
      : '';

  return (
    <span className={`skill-tag ${variantClass}`.trim()}>
      <span>{label}</span>
      {onRemove && (
        <button
          type="button"
          className="skill-tag-remove"
          onClick={() => onRemove(label)}
          aria-label={`Remove ${label}`}
        >
          <X size={12} />
        </button>
      )}
    </span>
  );
}
