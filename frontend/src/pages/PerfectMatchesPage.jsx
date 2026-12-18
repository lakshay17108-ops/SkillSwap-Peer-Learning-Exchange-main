import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, UserCheck } from 'lucide-react';
import MatchCard from '../components/MatchCard';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import SwapModal from '../components/SwapModal';
import { matchService } from '../services/matchService';

export default function PerfectMatchesPage() {
  const [matches, setMatches] = useState([]);
  const [missingSkills, setMissingSkills] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [swapTarget, setSwapTarget] = useState(null);

  const loadMatches = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await matchService.getPerfectMatches();
      setMatches(res.data.matches || []);
      setMissingSkills(res.data.missingSkills || null);
    } catch (err) {
      setError(err.message || 'Could not load perfect matches.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  return (
    <div>
      <header className="page-header">
        <div>
          <span className="eyebrow">Reciprocal Matching</span>
          <h1 className="page-title">Perfect Matches</h1>
          <p className="page-subtitle">
            Students who offer a skill you want to learn and want to learn a skill you
            already offer—mutual value on both sides.
          </p>
        </div>
        <Link to="/profile" className="btn btn-secondary btn-sm">
          Update My Skills
        </Link>
      </header>

      {loading ? (
        <LoadingState message="Finding reciprocal skill matches..." />
      ) : error ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="Unable to compute matches"
          description={error}
          action={<Button onClick={loadMatches}>Retry</Button>}
        />
      ) : missingSkills?.needsOffered || missingSkills?.needsWanted ? (
        <EmptyState
          icon={UserCheck}
          title="Add your offered and wanted skills first"
          description="To find mutual matches, list at least one skill you can teach and one skill you want to learn on your profile."
          action={
            <Link to="/profile" className="btn btn-primary">
              Complete My Profile
            </Link>
          }
        />
      ) : matches.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="No perfect matches yet"
          description="No current student has an exact two-way overlap with your skills yet. Try adding more skills on your profile or browse all students in Discover."
          action={
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/profile" className="btn btn-primary">
                Add More Skills
              </Link>
              <Link to="/discover" className="btn btn-secondary">
                Browse Discover
              </Link>
            </div>
          }
        />
      ) : (
        <div className="matches-list">
          {matches.map((match) => (
            <MatchCard
              key={match.user._id}
              match={match}
              onSendRequest={(targetUser, theyWantFromYou, theyCanTeachYou) =>
                setSwapTarget({
                  targetUser,
                  defaultOffered: theyWantFromYou,
                  defaultWanted: theyCanTeachYou,
                })
              }
            />
          ))}
        </div>
      )}

      {swapTarget && (
        <SwapModal
          targetUser={swapTarget.targetUser}
          defaultOffered={swapTarget.defaultOffered}
          defaultWanted={swapTarget.defaultWanted}
          onClose={() => setSwapTarget(null)}
        />
      )}
    </div>
  );
}
