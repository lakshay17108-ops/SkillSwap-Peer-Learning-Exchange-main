import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, RotateCcw, Search } from 'lucide-react';
import UserCard from '../components/UserCard';
import Button from '../components/Button';
import Input from '../components/Input';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import SwapModal from '../components/SwapModal';
import { userService } from '../services/userService';

const CATEGORIES = [
  'All',
  'Development',
  'UI/UX Design',
  'Photography',
  'Video Editing',
  'Public Speaking',
  'Data Science',
  'Marketing',
  'Music',
];

export default function DiscoverPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [offered, setOffered] = useState(searchParams.get('offered') || '');
  const [wanted, setWanted] = useState(searchParams.get('wanted') || '');
  const [category, setCategory] = useState(initialCategory);

  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchStudents = useCallback(async (filters) => {
    setLoading(true);
    setError('');
    try {
      const res = await userService.searchUsers({
        q: filters.q,
        offered: filters.offered,
        wanted: filters.wanted,
        category: filters.category === 'All' ? '' : filters.category,
      });
      setStudents(res.data.users || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      setError(err.message || 'Failed to load student profiles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStudents({ q, offered, wanted, category });
    }, 220);
    return () => clearTimeout(timer);
  }, [q, offered, wanted, category, fetchStudents]);

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    const nextParams = new URLSearchParams(searchParams);
    if (nextCategory === 'All') nextParams.delete('category');
    else nextParams.set('category', nextCategory);
    setSearchParams(nextParams, { replace: true });
  };

  const resetFilters = () => {
    setQ('');
    setOffered('');
    setWanted('');
    setCategory('All');
    setSearchParams({}, { replace: true });
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <span className="eyebrow">Student Directory</span>
          <h1 className="page-title">Discover peers &amp; skills</h1>
          <p className="page-subtitle">
            Search by student name, offered skill, or what someone wants to learn. Send a
            swap request whenever you see a fit.
          </p>
        </div>
        <div style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>
          {!loading && !error ? `${total} ${total === 1 ? 'student' : 'students'} found` : ''}
        </div>
      </header>

      <section className="filter-bar" aria-label="Filter students">
        <Input
          label="Search name or skill"
          placeholder="e.g. Priya, Python, Figma..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Input
          label="Offers skill"
          placeholder="e.g. React"
          value={offered}
          onChange={(e) => setOffered(e.target.value)}
        />
        <Input
          label="Wants to learn"
          placeholder="e.g. Python"
          value={wanted}
          onChange={(e) => setWanted(e.target.value)}
        />
        <div className="field-group">
          <label className="field-label" htmlFor="discover-category">
            Category
          </label>
          <select
            id="discover-category"
            className="field-select"
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <Button variant="secondary" onClick={resetFilters} title="Clear all filters">
          <RotateCcw size={14} />
          <span>Reset</span>
        </Button>
      </section>

      {loading ? (
        <LoadingState message="Searching student profiles..." />
      ) : error ? (
        <EmptyState
          icon={Search}
          title="Could not load students"
          description={error}
          action={
            <Button onClick={() => fetchStudents({ q, offered, wanted, category })}>
              Try Again
            </Button>
          }
        />
      ) : students.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No matching students found"
          description="Try broadening your search terms or resetting the skill filters."
          action={
            <Button variant="secondary" onClick={resetFilters}>
              Clear Filters
            </Button>
          }
        />
      ) : (
        <div className="user-grid">
          {students.map((student) => (
            <UserCard
              key={student._id}
              student={student}
              onSendRequest={(target) => setSelectedStudent(target)}
            />
          ))}
        </div>
      )}

      {selectedStudent && (
        <SwapModal
          targetUser={selectedStudent}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </div>
  );
}
