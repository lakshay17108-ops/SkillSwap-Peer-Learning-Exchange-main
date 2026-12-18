import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import ProfileHeader from '../components/ProfileHeader';
import SkillTag from '../components/SkillTag';
import FeedbackCard from '../components/FeedbackCard';
import Button from '../components/Button';
import Input from '../components/Input';
import LoadingState from '../components/LoadingState';
import { userService } from '../services/userService';
import { skillService } from '../services/skillService';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

export default function MyProfilePage() {
  const { updateUserState } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [catalogSkills, setCatalogSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    bio: '',
    college: '',
    location: '',
    availability: '',
    avatar: '',
    skillsOffered: [],
    skillsWanted: [],
  });
  const [offeredInput, setOfferedInput] = useState('');
  const [wantedInput, setWantedInput] = useState('');

  const syncFormFromUser = (user) => {
    setForm({
      name: user.name || '',
      bio: user.bio || '',
      college: user.college || '',
      location: user.location || '',
      availability: user.availability || '',
      avatar: user.avatar || '',
      skillsOffered: user.skillsOffered || [],
      skillsWanted: user.skillsWanted || [],
    });
  };

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [meRes, skillsRes] = await Promise.all([
        userService.getMe(),
        skillService.listSkills().catch(() => ({ data: { skills: [] } })),
      ]);
      setProfile(meRes.data.user);
      setReviews(meRes.data.reviews || []);
      setCatalogSkills(skillsRes.data.skills || []);
      syncFormFromUser(meRes.data.user);
    } catch (err) {
      setError(err.message || 'Could not load your profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const addSkillTag = (field, rawValue, clearInput) => {
    const cleaned = rawValue.trim().replace(/\s+/g, ' ');
    if (!cleaned) return;
    const exists = form[field].some((s) => s.toLowerCase() === cleaned.toLowerCase());
    if (!exists) {
      setForm((prev) => ({
        ...prev,
        [field]: [...prev[field], cleaned],
      }));
    }
    if (clearInput) clearInput('');
  };

  const removeSkillTag = (field, skillToRemove) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((s) => s !== skillToRemove),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || form.name.trim().length < 2) {
      showToast('Full name must be at least 2 characters.', 'error');
      return;
    }

    setSaving(true);
    try {
      const res = await userService.updateMe({
        name: form.name.trim(),
        bio: form.bio.trim(),
        college: form.college.trim(),
        location: form.location.trim(),
        availability: form.availability.trim(),
        avatar: form.avatar.trim(),
        skillsOffered: form.skillsOffered,
        skillsWanted: form.skillsWanted,
      });
      setProfile(res.data.user);
      updateUserState(res.data.user);
      syncFormFromUser(res.data.user);
      setEditing(false);
      showToast('Profile saved.');
    } catch (err) {
      showToast(err.message || 'Failed to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading your profile..." />;
  }

  if (error || !profile) {
    return (
      <div className="state-box">
        <p className="field-error">{error || 'Profile unavailable'}</p>
        <Button style={{ marginTop: 14 }} onClick={loadProfile}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div>
      <ProfileHeader
        user={profile}
        action={
          <Button
            variant={editing ? 'secondary' : 'primary'}
            onClick={() => {
              if (editing) syncFormFromUser(profile);
              setEditing((prev) => !prev);
            }}
          >
            {editing ? 'Cancel Editing' : 'Edit Profile'}
          </Button>
        }
      />

      {editing ? (
        <form className="surface-card" onSubmit={handleSave} style={{ marginBottom: 24 }}>
          <div>
            <span className="eyebrow">Profile Settings</span>
            <h2 className="font-serif" style={{ fontSize: 24, marginTop: 4 }}>
              Update your details &amp; skills
            </h2>
          </div>

          <div className="profile-two-col">
            <Input
              label="Full name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <Input
              label="Availability"
              placeholder="e.g. Weekends & Tuesday evenings"
              value={form.availability}
              onChange={(e) => setForm({ ...form, availability: e.target.value })}
            />
            <Input
              label="College or university (optional)"
              placeholder="e.g. IIIT Hyderabad"
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
            />
            <Input
              label="Location (optional)"
              placeholder="e.g. Bengaluru"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>

          <Input
            label="Short bio"
            multiline
            rows={3}
            placeholder="Tell peers what you study, what you enjoy teaching, and how you like to learn."
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
          />

          <Input
            label="Avatar image URL (optional)"
            placeholder="https://... (leave blank to use initials avatar)"
            value={form.avatar}
            onChange={(e) => setForm({ ...form, avatar: e.target.value })}
          />

          <div className="profile-two-col">
            {/* Skills Offered Editor */}
            <div className="surface-card" style={{ backgroundColor: 'var(--bg-page)' }}>
              <div>
                <div className="field-label">Skills I can teach (Offered)</div>
                <p className="field-hint">Press Enter or click Add to include a skill.</p>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  className="field-input"
                  placeholder="Add a skill (e.g. Python)"
                  value={offeredInput}
                  onChange={(e) => setOfferedInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkillTag('skillsOffered', offeredInput, setOfferedInput);
                    }
                  }}
                />
                <Button
                  variant="secondary"
                  onClick={() => addSkillTag('skillsOffered', offeredInput, setOfferedInput)}
                >
                  <Plus size={15} />
                  <span>Add</span>
                </Button>
              </div>

              <div className="skill-tags-wrap">
                {form.skillsOffered.map((skill) => (
                  <SkillTag
                    key={skill}
                    label={skill}
                    variant="offered"
                    onRemove={(label) => removeSkillTag('skillsOffered', label)}
                  />
                ))}
              </div>

              {catalogSkills.length > 0 && (
                <div>
                  <div className="skill-section-label">Quick add from catalog</div>
                  <div className="skill-tags-wrap">
                    {catalogSkills.slice(0, 10).map((item) => (
                      <button
                        key={item._id}
                        type="button"
                        className="skill-tag"
                        onClick={() => addSkillTag('skillsOffered', item.name)}
                      >
                        + {item.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Skills Wanted Editor */}
            <div className="surface-card" style={{ backgroundColor: 'var(--bg-page)' }}>
              <div>
                <div className="field-label">Skills I want to learn (Wanted)</div>
                <p className="field-hint">Press Enter or click Add to include a skill.</p>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  className="field-input"
                  placeholder="Add a skill (e.g. React)"
                  value={wantedInput}
                  onChange={(e) => setWantedInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkillTag('skillsWanted', wantedInput, setWantedInput);
                    }
                  }}
                />
                <Button
                  variant="secondary"
                  onClick={() => addSkillTag('skillsWanted', wantedInput, setWantedInput)}
                >
                  <Plus size={15} />
                  <span>Add</span>
                </Button>
              </div>

              <div className="skill-tags-wrap">
                {form.skillsWanted.map((skill) => (
                  <SkillTag
                    key={skill}
                    label={skill}
                    variant="wanted"
                    onRemove={(label) => removeSkillTag('skillsWanted', label)}
                  />
                ))}
              </div>

              {catalogSkills.length > 0 && (
                <div>
                  <div className="skill-section-label">Quick add from catalog</div>
                  <div className="skill-tags-wrap">
                    {catalogSkills.slice(0, 10).map((item) => (
                      <button
                        key={item._id}
                        type="button"
                        className="skill-tag"
                        onClick={() => addSkillTag('skillsWanted', item.name)}
                      >
                        + {item.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button
              variant="secondary"
              onClick={() => {
                syncFormFromUser(profile);
                setEditing(false);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      ) : null}

      <div className="profile-two-col">
        <section className="surface-card">
          <div>
            <span className="eyebrow">Skill Exchange</span>
            <h2 className="font-serif" style={{ fontSize: 22, marginTop: 4 }}>
              Skills Offered &amp; Wanted
            </h2>
          </div>

          <div>
            <div className="skill-section-label">Offers to teach</div>
            <div className="skill-tags-wrap">
              {profile.skillsOffered?.length > 0 ? (
                profile.skillsOffered.map((skill) => (
                  <SkillTag key={skill} label={skill} variant="offered" />
                ))
              ) : (
                <span className="user-card-meta">
                  No offered skills added yet. Click &ldquo;Edit Profile&rdquo; to add some.
                </span>
              )}
            </div>
          </div>

          <div>
            <div className="skill-section-label">Wants to learn</div>
            <div className="skill-tags-wrap">
              {profile.skillsWanted?.length > 0 ? (
                profile.skillsWanted.map((skill) => (
                  <SkillTag key={skill} label={skill} variant="wanted" />
                ))
              ) : (
                <span className="user-card-meta">
                  No wanted skills added yet. Click &ldquo;Edit Profile&rdquo; to add some.
                </span>
              )}
            </div>
          </div>
        </section>

        <section className="surface-card">
          <div>
            <span className="eyebrow">Peer Feedback</span>
            <h2 className="font-serif" style={{ fontSize: 22, marginTop: 4 }}>
              Recent Reviews
            </h2>
          </div>

          {reviews.length === 0 ? (
            <p className="user-card-meta">
              No reviews yet. Complete a skill swap to exchange feedback with peers.
            </p>
          ) : (
            <div>
              {reviews.map((item) => (
                <FeedbackCard key={item._id} feedback={item} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
