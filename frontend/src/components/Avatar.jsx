import { getInitials } from '../utils/formatters';

export default function Avatar({ name, src, size = 'md' }) {
  const sizeClass =
    size === 'sm' ? 'avatar-sm' : size === 'lg' ? 'avatar-lg' : 'avatar-md';

  return (
    <div className={`avatar ${sizeClass}`} aria-hidden="true">
      {src ? <img src={src} alt={name || 'Student'} /> : <span>{getInitials(name)}</span>}
    </div>
  );
}
