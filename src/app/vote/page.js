'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

function CandidateCard({ candidate, selected, onSelect, showNone, positionTitle }) {
  return (
    <div className="space-y-2">
      {candidate && (
        <label
          className="candidate-option flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all"
          style={{
            border: `2px solid ${selected === candidate.id ? 'var(--gold)' : 'rgba(10,15,46,0.12)'}`,
            background: selected === candidate.id ? 'var(--gold-pale)' : 'white',
            boxShadow: selected === candidate.id ? '0 0 0 3px rgba(201,162,39,0.15)' : 'none',
          }}
        >
          <input
            type="radio"
            name={positionTitle}
            value={candidate.id}
            checked={selected === candidate.id}
            onChange={() => onSelect(candidate.id)}
            className="sr-only"
          />
          {/* Photo */}
          <div
            className="w-14 h-14 rounded-full overflow-hidden shrink-0 flex items-center justify-center"
            style={{ background: 'rgba(10,15,46,0.08)', border: '2px solid rgba(10,15,46,0.1)' }}
          >
            {candidate.pictureUrl ? (
              <img src={candidate.pictureUrl} alt={candidate.name} className="w-full h-full object-cover" />
            ) : (
              <span className="font-display text-xl font-bold" style={{ color: 'var(--navy-deep)' }}>
                {candidate.name.charAt(0)}
              </span>
            )}
          </div>
          {/* Name */}
          <div className="flex-1">
            <p className="font-semibold" style={{ color: 'var(--navy-deep)' }}>{candidate.name}</p>
            {candidate.bio && (
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{candidate.bio}</p>
            )}
          </div>
          {/* Radio indicator */}
          <div
            className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all"
            style={{
              borderColor: selected === candidate.id ? 'var(--gold)' : 'rgba(10,15,46,0.25)',
            }}
          >
            {selected === candidate.id && (
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--gold)' }} />
            )}
          </div>
        </label>
      )}

      {showNone && (
        <label
          className="flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all"
          style={{
            border: `2px solid ${selected === 'NONE' ? '#6b7280' : 'rgba(10,15,46,0.08)'}`,
            background: selected === 'NONE' ? '#f9fafb' : 'white',
          }}
        >
          <input
            type="radio"
            name={positionTitle}
            value="NONE"
            checked={selected === 'NONE'}
            onChange={() => onSelect('NONE')}
            className="sr-only"
          />
          <div className="w-14 h-14 rounded-full flex items-center justify-center shrink-0"
            style={{ background: '#f3f4f6', border: '2px dashed #d1d5db' }}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M4 10h12M10 4l6 6-6 6" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-500">None of the Above</p>
            <p className="text-xs text-gray-400 mt-0.5">Vote to leave this position vacant</p>
          </div>
          <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all"
            style={{ borderColor: selected === 'NONE' ? '#6b7280' : 'rgba(10,15,46,0.25)' }}>
            {selected === 'NONE' && <div className="w-2.5 h-2.5 rounded-full bg-gray-500" />}
          </div>
        </label>
      )}
    </div>
  );
}

export default function VotePage() {
  const [ballot, setBallot] = useState([]);
  const [electionTitle, setElectionTitle] = useState('');
  const [selections, setSelections] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [voterName, setVoterName] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = sessionStorage.getItem('voter_token');
    const name = sessionStorage.getItem('voter_name');
    if (!token) { router.push('/login'); return; }
    setVoterName(name || '');
    fetchBallot(token);
  }, []);

  async function fetchBallot(token) {
    try {
      const res = await fetch('/api/candidates', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to load ballot');
        if (res.status === 401) router.push('/login');
        return;
      }
      const data = await res.json();
      setBallot(data.ballot);
      setElectionTitle(data.electionTitle);
    } catch {
      setError('Failed to load ballot. Please refresh.');
    } finally {
      setLoading(false);
    }
  }

  function selectCandidate(position, value) {
    setSelections(prev => ({ ...prev, [position]: value }));
  }

  const totalPositions = ballot.length;
  const answered = Object.keys(selections).length;
  const allAnswered = answered === totalPositions;
  const progress = totalPositions > 0 ? (answered / totalPositions) * 100 : 0;

  async function submitVote() {
    const token = sessionStorage.getItem('voter_token');
    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ selections }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Vote submission failed');
        setShowConfirm(false);
        return;
      }

      sessionStorage.clear();
      router.push('/success');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--navy-deep)' }}>
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-transparent rounded-full animate-spin mx-auto mb-4"
            style={{ borderTopColor: 'var(--gold)' }} />
          <p className="text-white text-sm">Loading ballot...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: '#f5f3ee' }}>
      {/* Sticky header */}
      <header className="sticky top-0 z-40 shadow-sm" style={{ background: 'var(--navy-deep)', borderBottom: '2px solid var(--gold)' }}>
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-xs tracking-widest uppercase" style={{ color: 'var(--gold)' }}>Official Ballot</p>
            <h1 className="font-display font-bold text-white text-lg leading-tight">{electionTitle}</h1>
          </div>
          <div className="text-right">
            <p className="text-xs" style={{ color: 'rgba(255,255,255,0.6)' }}>Voting as</p>
            <p className="text-sm font-semibold text-white truncate max-w-32">{voterName}</p>
          </div>
        </div>
        {/* Progress bar */}
        <div className="h-1 w-full" style={{ background: 'rgba(255,255,255,0.1)' }}>
          <div
            className="h-full transition-all duration-500"
            style={{ width: `${progress}%`, background: 'var(--gold)' }}
          />
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        {/* Progress info */}
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            <span className="font-semibold" style={{ color: 'var(--navy-deep)' }}>{answered}</span> of{' '}
            <span className="font-semibold">{totalPositions}</span> positions completed
          </p>
          {!allAnswered && (
            <span className="text-xs px-2 py-1 rounded-full" style={{ background: 'rgba(201,162,39,0.15)', color: '#7a6020' }}>
              {totalPositions - answered} remaining
            </span>
          )}
          {allAnswered && (
            <span className="text-xs px-2 py-1 rounded-full font-semibold" style={{ background: 'rgba(34,197,94,0.15)', color: '#15803d' }}>
              ✓ All positions answered
            </span>
          )}
        </div>

        {error && (
          <div className="mb-4 p-4 rounded-xl flex gap-3" style={{ background: '#fef2f2', border: '1px solid #fca5a5' }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="shrink-0">
              <circle cx="9" cy="9" r="8" fill="#ef4444" />
              <path d="M9 5v4M9 11.5v.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Positions */}
        <div className="space-y-6">
          {ballot.map((item, idx) => (
            <div
              key={item.position}
              className="rounded-2xl overflow-hidden shadow-sm"
              style={{ background: 'white', border: '1px solid rgba(10,15,46,0.08)' }}
            >
              {/* Position header */}
              <div className="px-6 py-4 flex items-center justify-between"
                style={{ background: 'var(--navy-deep)', borderBottom: '1px solid rgba(201,162,39,0.3)' }}>
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold font-code"
                    style={{ background: 'var(--gold)', color: 'var(--navy-deep)' }}>
                    {idx + 1}
                  </div>
                  <h2 className="font-display font-bold text-white">{item.position}</h2>
                </div>
                {selections[item.position] && (
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <circle cx="9" cy="9" r="8" fill="#22c55e" />
                    <path d="M5 9l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>

              <div className="p-4 space-y-2">
                {item.candidates.map(candidate => (
                  <CandidateCard
                    key={candidate.id}
                    candidate={candidate}
                    selected={selections[item.position]}
                    onSelect={(val) => selectCandidate(item.position, val)}
                    showNone={item.hasNoneOption && item.candidates.indexOf(candidate) === item.candidates.length - 1}
                    positionTitle={item.position}
                  />
                ))}
                {item.candidates.length === 0 && (
                  <p className="text-sm text-gray-400 italic text-center py-4">No candidates registered for this position</p>
                )}

                {item.hasNoneOption && item.candidates.length === 1 && (
                  <div className="pt-1">
                    <label
                      className="flex items-center gap-4 p-4 rounded-xl cursor-pointer transition-all"
                      style={{
                        border: `2px solid ${selections[item.position] === 'NONE' ? '#6b7280' : 'rgba(10,15,46,0.08)'}`,
                        background: selections[item.position] === 'NONE' ? '#f9fafb' : 'white',
                      }}
                    >
                      <input
                        type="radio"
                        name={item.position}
                        value="NONE"
                        checked={selections[item.position] === 'NONE'}
                        onChange={() => selectCandidate(item.position, 'NONE')}
                        className="sr-only"
                      />
                      <div className="w-14 h-14 rounded-full flex items-center justify-center shrink-0"
                        style={{ background: '#f3f4f6', border: '2px dashed #d1d5db' }}>
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                          <circle cx="10" cy="10" r="8" stroke="#9ca3af" strokeWidth="2" />
                          <path d="M7 10h6M10 7v6" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-500">None of the Above</p>
                        <p className="text-xs text-gray-400 mt-0.5">Vote to leave this position vacant</p>
                      </div>
                      <div className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all"
                        style={{ borderColor: selections[item.position] === 'NONE' ? '#6b7280' : 'rgba(10,15,46,0.25)' }}>
                        {selections[item.position] === 'NONE' && <div className="w-2.5 h-2.5 rounded-full bg-gray-500" />}
                      </div>
                    </label>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Submit section */}
        <div className="mt-8 sticky bottom-4">
          <div className="rounded-2xl p-4 shadow-lg" style={{ background: 'white', border: '1px solid rgba(10,15,46,0.1)' }}>
            {!allAnswered && (
              <p className="text-sm text-center mb-3" style={{ color: 'var(--text-secondary)' }}>
                Please answer all {totalPositions - answered} remaining position(s) to submit
              </p>
            )}
            <button
              onClick={() => setShowConfirm(true)}
              disabled={!allAnswered}
              className="w-full py-4 rounded-xl font-bold text-sm tracking-widest uppercase transition-all"
              style={{
                background: allAnswered ? 'var(--navy-deep)' : '#e5e7eb',
                color: allAnswered ? 'white' : '#9ca3af',
                cursor: allAnswered ? 'pointer' : 'not-allowed',
              }}
              onMouseEnter={e => allAnswered && (e.target.style.background = 'var(--gold)', e.target.style.color = 'var(--navy-deep)')}
              onMouseLeave={e => allAnswered && (e.target.style.background = 'var(--navy-deep)', e.target.style.color = 'white')}
            >
              {allAnswered ? 'Cast My Vote →' : `${totalPositions - answered} Position(s) Unanswered`}
            </button>
          </div>
        </div>
      </main>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(10,15,46,0.8)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-sm rounded-2xl p-6 shadow-2xl" style={{ background: 'var(--cream)' }}>
            <div className="text-center mb-5">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                style={{ background: 'rgba(201,162,39,0.15)', border: '2px solid var(--gold)' }}>
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                  <path d="M14 3L3 9v10l11 6 11-6V9L14 3z" stroke="#c9a227" strokeWidth="2" fill="none" />
                  <path d="M9 14l4 4 6-7" stroke="#c9a227" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h3 className="font-display text-xl font-bold" style={{ color: 'var(--navy-deep)' }}>
                Confirm Your Vote
              </h3>
              <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>
                This action is irreversible. Once submitted, your vote cannot be changed.
              </p>
            </div>

            <div className="rounded-xl p-3 mb-5 space-y-1" style={{ background: 'rgba(10,15,46,0.04)' }}>
              {Object.entries(selections).map(([position, value]) => {
                const posData = ballot.find(b => b.position === position);
                const candidate = posData?.candidates.find(c => c.id === value);
                return (
                  <div key={position} className="flex justify-between text-xs py-1">
                    <span style={{ color: 'var(--text-secondary)' }}>{position}</span>
                    <span className="font-semibold" style={{ color: 'var(--navy-deep)' }}>
                      {value === 'NONE' ? 'None of the Above' : candidate?.name || value}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all"
                style={{ background: 'rgba(10,15,46,0.08)', color: 'var(--navy-deep)' }}
              >
                Review
              </button>
              <button
                onClick={submitVote}
                disabled={submitting}
                className="flex-1 py-3 rounded-xl font-bold text-sm transition-all"
                style={{ background: 'var(--navy-deep)', color: 'white' }}
              >
                {submitting ? 'Submitting...' : 'Confirm Vote'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}