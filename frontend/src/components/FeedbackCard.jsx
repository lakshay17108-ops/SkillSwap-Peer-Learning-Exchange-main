import { Star } from 'lucide-react';
import Avatar from './Avatar';
import { formatDate } from '../utils/formatters';

export default function FeedbackCard({ feedback }) {
  const reviewer = feedback.reviewer;

  return (
    <article className="feedback-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div className="user-card-identity">
          <Avatar name={reviewer?.name} src={reviewer?.avatar} size="sm" />
          <div>
            <div style={{ fontWeight: 500, fontSize: 14 }}>{reviewer?.name || 'Peer Student'}</div>
            <div className="user-card-meta">{formatDate(feedback.createdAt)}</div>
          </div>
        </div>

        <div className="rating-stars" aria-label={`Rated ${feedback.rating} out of 5`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={14}
              fill={star <= feedback.rating ? 'var(--accent)' : 'none'}
              color={star <= feedback.rating ? 'var(--accent)' : 'var(--border-strong)'}
            />
          ))}
        </div>
      </div>

      <p style={{ marginTop: 10, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
        {feedback.comment}
      </p>
    </article>
  );
}
