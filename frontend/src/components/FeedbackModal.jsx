import { useState } from 'react';
import { Star, X } from 'lucide-react';
import Button from './Button';
import Input from './Input';
import { feedbackService } from '../services/feedbackService';
import { useToast } from '../hooks/useToast';

export default function FeedbackModal({ swap, peerName, onClose, onSuccess }) {
  const { showToast } = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (comment.trim().length < 5) {
      setError('Please write at least a brief sentence (5+ characters) about your session.');
      return;
    }

    setSubmitting(true);
    try {
      await feedbackService.submitFeedback({
        swapRequestId: swap._id,
        rating,
        comment: comment.trim(),
      });
      showToast('Thank you! Your feedback has been published.');
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not submit feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="feedback-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <span className="eyebrow">Session Review</span>
            <h2 id="feedback-modal-title" className="font-serif" style={{ fontSize: 24, marginTop: 4 }}>
              Review your swap with {peerName}
            </h2>
          </div>
          <button
            type="button"
            className="toast-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {error && <div className="auth-error-banner">{error}</div>}

          <div>
            <div className="field-label" style={{ marginBottom: 8 }}>
              Rating (1 to 5)
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRating(value)}
                  className="btn btn-secondary btn-sm"
                  style={{
                    borderColor: value <= rating ? 'var(--accent)' : 'var(--border-strong)',
                    backgroundColor: value <= rating ? 'var(--accent-tint)' : 'var(--bg-surface)',
                  }}
                  aria-label={`Rate ${value} stars`}
                >
                  <Star
                    size={15}
                    fill={value <= rating ? 'var(--accent)' : 'none'}
                    color={value <= rating ? 'var(--accent)' : 'var(--text-muted)'}
                  />
                  <span>{value}</span>
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Written review"
            multiline
            rows={4}
            placeholder="How was the session? What did you appreciate about their teaching or preparation?"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
