import { Link } from 'react-router-dom';
import { ArrowUpRight, Star } from 'lucide-react';
import Avatar from './Avatar';
import SkillTag from './SkillTag';
import Button from './Button';

export default function UserCard({ student, onSendRequest }) {
  return (
    <article className="surface-card">
      <div className="user-card-head">
        <div className="user-card-identity">
          <Avatar name={student.name} src={student.avatar} size="md" />
          <div>
            <Link to={`/users/${student._id}`} className="user-card-name">
              {student.name}
            </Link>
            <div className="user-card-meta">
              {[student.college, student.location].filter(Boolean).join(' · ') || 'Student member'}
            </div>
          </div>
        </div>
        {student.reviewCount > 0 && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 12.5,
              color: 'var(--text-secondary)',
            }}
          >
            <Star size={13} fill="var(--accent)" color="var(--accent)" />
            <span>{student.averageRating.toFixed(1)}</span>
          </div>
        )}
      </div>

      <p className="user-card-bio">
        {student.bio || 'No bio added yet. Open profile to see availability and background.'}
      </p>

      <div>
        <div className="skill-section-label">Offers</div>
        <div className="skill-tags-wrap">
          {student.skillsOffered?.length > 0 ? (
            student.skillsOffered.slice(0, 4).map((skill) => (
              <SkillTag key={skill} label={skill} variant="offered" />
            ))
          ) : (
            <span className="user-card-meta">No offered skills listed</span>
          )}
        </div>
      </div>

      <div>
        <div className="skill-section-label">Wants to learn</div>
        <div className="skill-tags-wrap">
          {student.skillsWanted?.length > 0 ? (
            student.skillsWanted.slice(0, 4).map((skill) => (
              <SkillTag key={skill} label={skill} variant="wanted" />
            ))
          ) : (
            <span className="user-card-meta">Open to learning</span>
          )}
        </div>
      </div>

      <div className="card-actions-row">
        <Link
          to={`/users/${student._id}`}
          className="btn btn-ghost btn-sm"
          style={{ paddingLeft: 4 }}
        >
          <span>View profile</span>
          <ArrowUpRight size={14} />
        </Link>
        <Button size="sm" onClick={() => onSendRequest(student)}>
          Send Swap Request
        </Button>
      </div>
    </article>
  );
}
