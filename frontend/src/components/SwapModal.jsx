import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import Button from './Button';
import Input from './Input';
import { useAuth } from '../hooks/useAuth';
import { swapService } from '../services/swapService';
import { useToast } from '../hooks/useToast';

export default function SwapModal({
  targetUser,
  defaultOffered = [],
  defaultWanted = [],
  onClose,
  onSuccess,
}) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const myOfferedOptions = user?.skillsOffered || [];
  const theirOfferedOptions = targetUser?.skillsOffered || [];

  const [selectedSenderSkills, setSelectedSenderSkills] = useState(
    defaultOffered.length > 0 ? defaultOffered : myOfferedOptions.slice(0, 1)
  );
  const [selectedReceiverSkills, setSelectedReceiverSkills] = useState(
    defaultWanted.length > 0 ? defaultWanted : theirOfferedOptions.slice(0, 1)
  );
  const [customSenderSkill, setCustomSenderSkill] = useState('');
  const [customReceiverSkill, setCustomReceiverSkill] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const toggleSelection = (list, setList, value) => {
    if (list.includes(value)) {
      setList(list.filter((item) => item !== value));
    } else {
      setList([...list, value]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const finalSender = [...selectedSenderSkills];
    if (customSenderSkill.trim()) finalSender.push(customSenderSkill.trim());

    const finalReceiver = [...selectedReceiverSkills];
    if (customReceiverSkill.trim()) finalReceiver.push(customReceiverSkill.trim());

    if (finalSender.length === 0 || finalReceiver.length === 0) {
      setError('Please choose at least one skill to teach and one skill to learn.');
      return;
    }

    setSubmitting(true);
    try {
      await swapService.createSwap({
        receiverId: targetUser._id,
        skillsOfferedBySender: finalSender,
        skillsOfferedByReceiver: finalReceiver,
        message,
      });
      showToast(`Swap request sent to ${targetUser.name}.`);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not send swap request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="swap-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <span className="eyebrow">New Exchange</span>
            <h2 id="swap-modal-title" className="font-serif" style={{ fontSize: 24, marginTop: 4 }}>
              Propose a swap with {targetUser.name}
            </h2>
          </div>
          <button
            type="button"
            className="toast-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {error && <div className="auth-error-banner">{error}</div>}

          <div>
            <div className="field-label" style={{ marginBottom: 8 }}>
              Skills you can teach {targetUser.name.split(' ')[0]}
            </div>
            {myOfferedOptions.length > 0 ? (
              <div className="skill-tags-wrap" style={{ marginBottom: 8 }}>
                {myOfferedOptions.map((skill) => {
                  const selected = selectedSenderSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      className={`skill-tag ${selected ? 'skill-tag--offered' : ''}`}
                      style={{
                        borderColor: selected ? 'var(--accent)' : 'var(--border-strong)',
                      }}
                      onClick={() =>
                        toggleSelection(selectedSenderSkills, setSelectedSenderSkills, skill)
                      }
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            ) : null}
            <Input
              placeholder="Or type a skill you will teach (e.g. Python)"
              value={customSenderSkill}
              onChange={(e) => setCustomSenderSkill(e.target.value)}
            />
          </div>

          <div>
            <div className="field-label" style={{ marginBottom: 8 }}>
              Skills you want to learn from {targetUser.name.split(' ')[0]}
            </div>
            {theirOfferedOptions.length > 0 ? (
              <div className="skill-tags-wrap" style={{ marginBottom: 8 }}>
                {theirOfferedOptions.map((skill) => {
                  const selected = selectedReceiverSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      className={`skill-tag ${selected ? 'skill-tag--offered' : ''}`}
                      style={{
                        borderColor: selected ? 'var(--accent)' : 'var(--border-strong)',
                      }}
                      onClick={() =>
                        toggleSelection(selectedReceiverSkills, setSelectedReceiverSkills, skill)
                      }
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            ) : null}
            <Input
              placeholder="Or type a skill to request"
              value={customReceiverSkill}
              onChange={(e) => setCustomReceiverSkill(e.target.value)}
            />
          </div>

          <Input
            label="Note (optional)"
            multiline
            rows={3}
            placeholder="Share what you hope to cover or suggest times that work for you..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Sending...' : 'Send Request'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
