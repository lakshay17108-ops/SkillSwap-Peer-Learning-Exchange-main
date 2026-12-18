import { Link } from 'react-router-dom';
import { ArrowLeftRight, Check, CheckCircle2, MessageSquarePlus, X } from 'lucide-react';
import Avatar from './Avatar';
import SkillTag from './SkillTag';
import Button from './Button';
import { formatDate } from '../utils/formatters';

export default function SwapRequestCard({
  swap,
  direction,
  busyId,
  onAccept,
  onReject,
  onCancel,
  onComplete,
  onOpenFeedback,
}) {
  const peer = direction === 'incoming' ? swap.sender : swap.receiver;
  const statusClass = `status-badge status-badge--${swap.status.toLowerCase()}`;
  const isBusy = busyId === swap._id;

  return (
    <article className="swap-card">
      <div className="swap-card-top">
        <div className="user-card-identity">
          <Avatar name={peer?.name} src={peer?.avatar} size="sm" />
          <div>
            <Link to={`/users/${peer?._id}`} className="user-card-name" style={{ fontSize: 15 }}>
              {peer?.name || 'Student'}
            </Link>
            <div className="user-card-meta">
              {direction === 'incoming' ? 'Incoming request' : 'Sent request'} ·{' '}
              {formatDate(swap.createdAt)}
            </div>
          </div>
        </div>

        <span className={statusClass}>{swap.status}</span>
      </div>

      <div className="swap-exchange-line">
        <div>
          <div className="skill-section-label">
            {direction === 'incoming' ? `${peer?.name?.split(' ')[0] || 'They'} teach` : 'You teach'}
          </div>
          <div className="skill-tags-wrap">
            {swap.skillsOfferedBySender.map((skill) => (
              <SkillTag key={skill} label={skill} variant="offered" />
            ))}
          </div>
        </div>

        <ArrowLeftRight size={16} style={{ color: 'var(--accent)' }} />

        <div>
          <div className="skill-section-label">
            {direction === 'incoming' ? 'You teach' : `${peer?.name?.split(' ')[0] || 'They'} teach`}
          </div>
          <div className="skill-tags-wrap">
            {swap.skillsOfferedByReceiver.map((skill) => (
              <SkillTag key={skill} label={skill} variant="wanted" />
            ))}
          </div>
        </div>
      </div>

      {swap.message && <p className="swap-message">{swap.message}</p>}

      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 10,
          flexWrap: 'wrap',
          paddingTop: 8,
          borderTop: '1px solid var(--border)',
        }}
      >
        {direction === 'incoming' && swap.status === 'Pending' && (
          <>
            <Button
              variant="danger"
              size="sm"
              disabled={isBusy}
              onClick={() => onReject(swap._id)}
            >
              <X size={14} />
              <span>Reject</span>
            </Button>
            <Button size="sm" disabled={isBusy} onClick={() => onAccept(swap._id)}>
              <Check size={14} />
              <span>Accept Swap</span>
            </Button>
          </>
        )}

        {direction === 'outgoing' && swap.status === 'Pending' && (
          <Button
            variant="secondary"
            size="sm"
            disabled={isBusy}
            onClick={() => onCancel(swap._id)}
          >
            Cancel Request
          </Button>
        )}

        {swap.status === 'Accepted' && (
          <Button size="sm" disabled={isBusy} onClick={() => onComplete(swap._id)}>
            <CheckCircle2 size={14} />
            <span>Mark Completed</span>
          </Button>
        )}

        {swap.status === 'Completed' && !swap.hasSubmittedFeedback && (
          <Button variant="secondary" size="sm" onClick={() => onOpenFeedback(swap)}>
            <MessageSquarePlus size={14} />
            <span>Leave Feedback</span>
          </Button>
        )}

        {swap.status === 'Completed' && swap.hasSubmittedFeedback && (
          <span className="user-card-meta">Feedback submitted</span>
        )}
      </div>
    </article>
  );
}
