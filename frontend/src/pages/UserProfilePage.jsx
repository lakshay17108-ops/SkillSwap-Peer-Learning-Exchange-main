import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ProfileHeader from '../components/ProfileHeader';
import SkillTag from '../components/SkillTag';
import FeedbackCard from '../components/FeedbackCard';
import Button from '../components/Button';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import SwapModal from '../components/SwapModal';
import { userService } from '../services/userService';
import { useAuth } from '../hooks/useAuth';

export default function UserProfilePage() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();

  const [student, setStudent] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showSwapModal, setShowSwapModal] = useState(false);

  const loadStudent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await userService.getUserById(id);
      setStudent(res.data.user);
      setReviews(res.data.reviews || []);
    } catch (err) {
      setError(err.message || 'Student profile not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadStudent();
  }, [loadStudent]);

  if (loading) {
    return <LoadingState message="Loading student profile..." />;
  }

  if (error || !student) {
    return (
      <EmptyState
        title="Profile unavailable"
        description={error || 'This student profile could not be loaded.'}
        action={
          <Link to="/discover" className="btn btn-secondary">
            Back to Discover
          </Link>
        }
      />
    );
  }

  const isOwnProfile = currentUser?._id === student._id;

  return (
    <div>
      <Link to="/discover" className="btn btn-ghost btn-sm" style={{ paddingLeft: 0, marginBottom: 16 }}>
        <ArrowLeft size={15} />
        <span>Back to Discover</span>
      </Link>

      <ProfileHeader
        user={student}
        action={
          isOwnProfile ? (
            <Link to="/profile" className="btn btn-secondary">
              Edit My Profile
            </Link>
          ) : (
            <Button onClick={() => setShowSwapModal(true)}>Send Swap Request</Button>
          )
        }
      />

      <div className="profile-two-col">
        <section className="surface-card">
          <div>
            <span className="eyebrow">Skills</span>
            <h2 className="font-serif" style={{ fontSize: 22, marginTop: 4 }}>
              What {student.name.split(' ')[0]} trades
            </h2>
          </div>

          <div>
            <div className="skill-section-label">Can teach</div>
            <div className="skill-tags-wrap">
              {student.skillsOffered?.length > 0 ? (
                student.skillsOffered.map((skill) => (
                  <SkillTag key={skill} label={skill} variant="offered" />
                ))
              ) : (
                <span className="user-card-meta">None listed yet</span>
              )}
            </div>
          </div>

          <div>
            <div className="skill-section-label">Wants to learn</div>
            <div className="skill-tags-wrap">
              {student.skillsWanted?.length > 0 ? (
                student.skillsWanted.map((skill) => (
                  <SkillTag key={skill} label={skill} variant="wanted" />
                ))
              ) : (
                <span className="user-card-meta">None listed yet</span>
              )}
            </div>
          </div>
        </section>

        <section className="surface-card">
          <div>
            <span className="eyebrow">Peer Feedback</span>
            <h2 className="font-serif" style={{ fontSize: 22, marginTop: 4 }}>
              Reviews ({student.reviewCount || 0})
            </h2>
          </div>

          {reviews.length === 0 ? (
            <p className="user-card-meta">No session reviews received yet.</p>
          ) : (
            <div>
              {reviews.map((item) => (
                <FeedbackCard key={item._id} feedback={item} />
              ))}
            </div>
          )}
        </section>
      </div>

      {showSwapModal && (
        <SwapModal
          targetUser={student}
          onClose={() => setShowSwapModal(false)}
        />
      )}
    </div>
  );
}
