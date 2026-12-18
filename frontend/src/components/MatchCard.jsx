import { Link } from 'react-router-dom';
import { ArrowLeftRight, Star } from 'lucide-react';
import Avatar from './Avatar';
import SkillTag from './SkillTag';
import Button from './Button';

export default function MatchCard({ match, onSendRequest }) {
  const { user, theyCanTeachYou, theyWantFromYou, explanation } = match;

  return (
    <article className="match-card">
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <span className="match-pill-label">
            <ArrowLeftRight size={13} />
            <span>Perfect Match</span>
          </span>
          {user.reviewCount > 0 && (
            <span className="user-card-meta" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Star size={12} fill="var(--accent)" color="var(--accent)" />
              {user.averageRating.toFixed(1)}
            </span>
          )}
        </div>

        <div className="user-card-identity">
          <Avatar name={user.name} src={user.avatar} size="md" />
          <div>
            <Link to={`/users/${user._id}`} className="user-card-name">
              {user.name}
            </Link>
            <div className="user-card-meta">
              {[user.college, user.location].filter(Boolean).join(' · ') || 'Student member'}
            </div>
          </div>
        </div>

        <p className="match-explanation">{explanation}</p>
      </div>

      <div className="match-exchange-columns">
        <div>
          <div className="skill-section-label">Can teach you</div>
          <div className="skill-tags-wrap">
            {theyCanTeachYou.map((skill) => (
              <SkillTag key={skill} label={skill} variant="offered" />
            ))}
          </div>
        </div>
        <div>
          <div className="skill-section-label">Wants from you</div>
          <div className="skill-tags-wrap">
            {theyWantFromYou.map((skill) => (
              <SkillTag key={skill} label={skill} variant="wanted" />
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Button onClick={() => onSendRequest(user, theyWantFromYou, theyCanTeachYou)}>
          Send Swap Request
        </Button>
        <Link to={`/users/${user._id}`} className="btn btn-secondary btn-sm">
          View Full Profile
        </Link>
      </div>
    </article>
  );
}
