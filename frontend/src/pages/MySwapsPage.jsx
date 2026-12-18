import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight } from 'lucide-react';
import SwapRequestCard from '../components/SwapRequestCard';
import FeedbackModal from '../components/FeedbackModal';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';
import { swapService } from '../services/swapService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

const STATUS_FILTERS = ['All', 'Pending', 'Accepted', 'Completed', 'Rejected', 'Cancelled'];

export default function MySwapsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('incoming');
  const [statusFilter, setStatusFilter] = useState('All');
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [feedbackTarget, setFeedbackTarget] = useState(null);

  const loadSwaps = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [inRes, outRes] = await Promise.all([
        swapService.getIncoming(),
        swapService.getOutgoing(),
      ]);
      setIncoming(inRes.data.swaps || []);
      setOutgoing(outRes.data.swaps || []);
    } catch (err) {
      setError(err.message || 'Could not load swap requests.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSwaps();
  }, [loadSwaps]);

  const handleAction = async (id, actionFn, successMessage) => {
    setBusyId(id);
    try {
      await actionFn(id);
      showToast(successMessage);
      await loadSwaps();
    } catch (err) {
      showToast(err.message || 'Action failed.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const activeList = activeTab === 'incoming' ? incoming : outgoing;

  const filteredSwaps = useMemo(() => {
    if (statusFilter === 'All') return activeList;
    return activeList.filter((s) => s.status === statusFilter);
  }, [activeList, statusFilter]);

  const getPeerNameForSwap = (swap) => {
    if (!swap) return 'your peer';
    const isSender = swap.sender?._id === user?._id;
    return isSender ? swap.receiver?.name : swap.sender?.name;
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <span className="eyebrow">Exchange Lifecycle</span>
          <h1 className="page-title">My Swaps</h1>
          <p className="page-subtitle">
            Review incoming invitations, manage outgoing requests, mark completed sessions,
            and exchange peer feedback.
          </p>
        </div>
        <Link to="/matches" className="btn btn-secondary btn-sm">
          Find New Matches
        </Link>
      </header>

      <div className="tabs-row" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'incoming'}
          className={`tab-btn ${activeTab === 'incoming' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('incoming')}
        >
          Incoming ({incoming.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'outgoing'}
          className={`tab-btn ${activeTab === 'outgoing' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('outgoing')}
        >
          Outgoing ({outgoing.length})
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {STATUS_FILTERS.map((status) => (
          <button
            key={status}
            type="button"
            className={`btn btn-sm ${statusFilter === status ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState message="Loading your swap requests..." />
      ) : error ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="Could not load swaps"
          description={error}
          action={<Button onClick={loadSwaps}>Retry</Button>}
        />
      ) : filteredSwaps.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title={`No ${statusFilter === 'All' ? '' : statusFilter.toLowerCase() + ' '}${activeTab} swaps`}
          description={
            activeTab === 'incoming'
              ? 'When other students invite you to swap skills, their requests will appear here.'
              : 'Browse Perfect Matches or Discover to propose your first skill swap.'
          }
          action={
            <Link to="/discover" className="btn btn-primary">
              Explore Students
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filteredSwaps.map((swap) => (
            <SwapRequestCard
              key={swap._id}
              swap={swap}
              direction={activeTab}
              busyId={busyId}
              onAccept={(id) =>
                handleAction(id, swapService.acceptSwap, 'Swap request accepted!')
              }
              onReject={(id) =>
                handleAction(id, swapService.rejectSwap, 'Swap request declined.')
              }
              onCancel={(id) =>
                handleAction(id, swapService.cancelSwap, 'Swap request cancelled.')
              }
              onComplete={(id) =>
                handleAction(
                  id,
                  swapService.completeSwap,
                  'Swap marked as completed. You can now leave feedback!'
                )
              }
              onOpenFeedback={(selectedSwap) => setFeedbackTarget(selectedSwap)}
            />
          ))}
        </div>
      )}

      {feedbackTarget && (
        <FeedbackModal
          swap={feedbackTarget}
          peerName={getPeerNameForSwap(feedbackTarget)}
          onClose={() => setFeedbackTarget(null)}
          onSuccess={loadSwaps}
        />
      )}
    </div>
  );
}
