import { useCallback, useEffect, useState } from 'react';
import { ShieldAlert, Star, Trash2 } from 'lucide-react';
import Button from '../components/Button';
import Input from '../components/Input';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import { adminService } from '../services/adminService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { formatDate } from '../utils/formatters';

export default function AdminPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const loadAdminData = useCallback(async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, usersRes] = await Promise.all([
        adminService.getStats(),
        adminService.listUsers({ q: query }),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data.users || []);
    } catch (err) {
      setError(err.message || 'Could not load administration panel.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAdminData(search);
    }, 200);
    return () => clearTimeout(timer);
  }, [search, loadAdminData]);

  const handleDeleteUser = async (targetUser) => {
    const confirmed = window.confirm(
      `Remove ${targetUser.name} (${targetUser.email}) and their swap/feedback records?`
    );
    if (!confirmed) return;

    setDeletingId(targetUser._id);
    try {
      await adminService.deleteUser(targetUser._id);
      showToast(`${targetUser.name} has been removed.`);
      await loadAdminData(search);
    } catch (err) {
      showToast(err.message || 'Could not delete user.', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <span className="eyebrow">Community Steward</span>
          <h1 className="page-title">Admin Panel</h1>
          <p className="page-subtitle">
            Monitor platform activity, manage registered accounts, and review recent
            session feedback.
          </p>
        </div>
      </header>

      {stats && (
        <section className="stats-strip" aria-label="Platform statistics">
          <div className="stat-cell">
            <div className="eyebrow">Registered Users</div>
            <div className="stat-value">{stats.totalUsers}</div>
          </div>
          <div className="stat-cell">
            <div className="eyebrow">Total Swap Requests</div>
            <div className="stat-value">{stats.totalSwapRequests}</div>
          </div>
          <div className="stat-cell">
            <div className="eyebrow">Completed Swaps</div>
            <div className="stat-value">{stats.completedSwaps}</div>
          </div>
          <div className="stat-cell">
            <div className="eyebrow">Pending Requests</div>
            <div className="stat-value">{stats.pendingRequests}</div>
          </div>
        </section>
      )}

      <section style={{ marginBottom: 32 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 16,
            flexWrap: 'wrap',
            marginBottom: 14,
          }}
        >
          <h2 className="font-serif" style={{ fontSize: 24 }}>
            All Users
          </h2>
          <div style={{ width: 280, maxWidth: '100%' }}>
            <Input
              placeholder="Search name, email, or skill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <LoadingState message="Loading users..." />
        ) : error ? (
          <EmptyState
            icon={ShieldAlert}
            title="Admin data error"
            description={error}
            action={<Button onClick={() => loadAdminData(search)}>Retry</Button>}
          />
        ) : users.length === 0 ? (
          <EmptyState title="No users match your search" />
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Offered Skills</th>
                  <th>Joined</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((item) => (
                  <tr key={item._id}>
                    <td style={{ fontWeight: 500 }}>{item.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{item.email}</td>
                    <td>
                      <span
                        className={`status-badge ${
                          item.role === 'admin' ? 'status-badge--accepted' : ''
                        }`}
                      >
                        {item.role}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {item.skillsOffered?.length > 0 ? item.skillsOffered.join(', ') : '—'}
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {formatDate(item.createdAt)}
                    </td>
                    <td>
                      {item._id === currentUser?._id ? (
                        <span className="user-card-meta">Current session</span>
                      ) : (
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={deletingId === item._id}
                          onClick={() => handleDeleteUser(item)}
                        >
                          <Trash2 size={13} />
                          <span>Remove</span>
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {stats?.recentFeedback && (
        <section>
          <h2 className="font-serif" style={{ fontSize: 24, marginBottom: 14 }}>
            Recent Feedback Monitor ({stats.totalFeedback})
          </h2>

          {stats.recentFeedback.length === 0 ? (
            <EmptyState title="No feedback entries yet" />
          ) : (
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Reviewer</th>
                    <th>Reviewed Student</th>
                    <th>Rating</th>
                    <th>Comment</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentFeedback.map((fb) => (
                    <tr key={fb._id}>
                      <td>{fb.reviewer?.name || 'Unknown'}</td>
                      <td>{fb.reviewedUser?.name || 'Unknown'}</td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Star size={13} fill="var(--accent)" color="var(--accent)" />
                          {fb.rating}/5
                        </span>
                      </td>
                      <td style={{ maxWidth: 360 }}>{fb.comment}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{formatDate(fb.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
