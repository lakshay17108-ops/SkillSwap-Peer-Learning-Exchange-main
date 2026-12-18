import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="state-box" role="status" aria-live="polite">
      <Loader2
        size={22}
        style={{ color: 'var(--accent)', margin: '0 auto', display: 'block' }}
      />
      <p className="state-desc" style={{ marginTop: 12 }}>
        {message}
      </p>
    </div>
  );
}
