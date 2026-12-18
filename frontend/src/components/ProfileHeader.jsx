import { Calendar, Clock, GraduationCap, MapPin, Star } from 'lucide-react';
import Avatar from './Avatar';
import { formatMonthYear } from '../utils/formatters';

export default function ProfileHeader({ user, action }) {
  return (
    <section className="profile-header-box">
      <div className="profile-identity-wrap">
        <Avatar name={user.name} src={user.avatar} size="lg" />
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h1 className="font-serif" style={{ fontSize: 'clamp(1.6rem, 2.5vw, 2.1rem)', lineHeight: 1.15 }}>
              {user.name}
            </h1>
            {user.reviewCount > 0 && (
              <span className="status-badge status-badge--accepted">
                <Star size={12} fill="currentColor" style={{ marginRight: 5 }} />
                {user.averageRating.toFixed(1)} ({user.reviewCount}{' '}
                {user.reviewCount === 1 ? 'review' : 'reviews'})
              </span>
            )}
          </div>

          {user.bio && (
            <p style={{ marginTop: 10, color: 'var(--text-secondary)', maxWidth: 620, fontSize: 14.5 }}>
              {user.bio}
            </p>
          )}

          <div className="profile-meta-list">
            {user.college && (
              <span className="profile-meta-item">
                <GraduationCap size={14} />
                <span>{user.college}</span>
              </span>
            )}
            {user.location && (
              <span className="profile-meta-item">
                <MapPin size={14} />
                <span>{user.location}</span>
              </span>
            )}
            {user.availability && (
              <span className="profile-meta-item">
                <Clock size={14} />
                <span>{user.availability}</span>
              </span>
            )}
            {user.createdAt && (
              <span className="profile-meta-item">
                <Calendar size={14} />
                <span>Joined {formatMonthYear(user.createdAt)}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {action && <div>{action}</div>}
    </section>
  );
}
