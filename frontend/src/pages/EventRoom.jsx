import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { showError, showToast } from '../utils/alert';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const socket = io(API_URL);

const STOP_WORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'and', 'a', 'an', 'to', 'in', 'for',
  'of', 'with', 'as', 'by', 'this', 'that', 'it', 'from', 'or', 'be', 'are',
  'was', 'were', 'how', 'what', 'why', 'when', 'where', 'can', 'we', 'you', 'do'
]);

export default function EventRoom() {
  const { code } = useParams();
  const navigate = useNavigate();
  const { user, authFetch, theme, toggleTheme } = useAuth();

  const [event, setEvent] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [polls, setPolls] = useState([]);
  const [stats, setStats] = useState({ totalQuestions: 0, answeredQuestions: 0, totalUpvotes: 0, totalPolls: 0 });
  const [sortBy, setSortBy] = useState('popular');
  const [searchQuery, setSearchQuery] = useState('');

  const [qText, setQText] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);

  const isHostOrAdmin = user?.role === 'host' || user?.role === 'admin';

  const refreshStats = async (eventId) => {
    const res = await authFetch(`${API_URL}/api/events/${eventId}/stats`);
    if (res.ok) setStats(await res.json());
  };

  useEffect(() => {
    let currentEventId = null;

    const fetchRoomData = async () => {
      const evRes = await authFetch(`${API_URL}/api/events/${code}`);
      if (!evRes.ok) {
        await showError('Seminar Not Found', `Room #${code.toUpperCase()} does not exist.`);
        return navigate('/dashboard');
      }
      const evData = await evRes.json();
      setEvent(evData);
      currentEventId = evData._id;

      const [qRes, pRes] = await Promise.all([
        authFetch(`${API_URL}/api/questions/${evData._id}`),
        authFetch(`${API_URL}/api/polls/${evData._id}`)
      ]);

      if (qRes.ok) setQuestions(await qRes.json());
      if (pRes.ok) setPolls(await pRes.json());
      await refreshStats(evData._id);
    };

    fetchRoomData();
    socket.emit('join_event', code);

    socket.on('new_question', (newQ) => {
      setQuestions((prev) => [newQ, ...prev]);
      if (currentEventId) refreshStats(currentEventId);
    });

    socket.on('update_question', (updatedQ) => {
      setQuestions((prev) => prev.map((q) => (q._id === updatedQ._id ? updatedQ : q)));
      if (currentEventId) refreshStats(currentEventId);
    });

    socket.on('new_poll', (newP) => {
      setPolls((prev) => [newP, ...prev]);
      if (currentEventId) refreshStats(currentEventId);
    });

    socket.on('update_poll', (updatedP) => {
      setPolls((prev) => prev.map((p) => (p._id === updatedP._id ? updatedP : p)));
    });

    return () => {
      socket.emit('leave_event', code);
      socket.off('new_question');
      socket.off('update_question');
      socket.off('new_poll');
      socket.off('update_poll');
    };
  }, [code]);

  const topKeywords = useMemo(() => {
    const counts = {};
    questions.forEach((q) => {
      const cleaned = q.text.toLowerCase().replace(/[^a-z0-9\s]/g, '');
      cleaned.split(/\s+/).forEach((word) => {
        if (word.length > 2 && !STOP_WORDS.has(word)) {
          counts[word] = (counts[word] || 0) + 1;
        }
      });
    });

    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [questions]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(window.location.href);
    showToast(`Copied invite link for #${event.code}`);
  };

  const handleAskQuestion = async (e) => {
    e.preventDefault();
    if (!qText.trim()) return;
    const res = await authFetch(`${API_URL}/api/questions/${event._id}`, {
      method: 'POST',
      body: JSON.stringify({ text: qText, isAnonymous, eventCode: code })
    });
    if (res.ok) {
      setQText('');
      showToast('Question posted live!');
    }
  };

  const handleUpvote = async (questionId) => {
    await authFetch(`${API_URL}/api/questions/${questionId}/upvote`, {
      method: 'PATCH',
      body: JSON.stringify({ eventCode: code })
    });
  };

  const handleMarkAnswered = async (questionId) => {
    const res = await authFetch(`${API_URL}/api/questions/${questionId}/answer`, {
      method: 'PATCH',
      body: JSON.stringify({ eventCode: code })
    });
    if (res.ok) showToast('Question status updated');
  };

  const handleCreatePoll = async (e) => {
    e.preventDefault();
    const validOptions = pollOptions.filter((o) => o.trim() !== '');
    if (!pollQuestion.trim() || validOptions.length < 2) {
      return showError('Incomplete Poll', 'Enter a question and at least 2 options.');
    }

    const res = await authFetch(`${API_URL}/api/polls/${event._id}`, {
      method: 'POST',
      body: JSON.stringify({ question: pollQuestion, options: validOptions, eventCode: code })
    });
    if (res.ok) {
      setPollQuestion('');
      setPollOptions(['', '']);
      showToast('Live poll launched!');
    }
  };

  const handleVote = async (pollId, optionIndex) => {
    const res = await authFetch(`${API_URL}/api/polls/${pollId}/vote`, {
      method: 'PATCH',
      body: JSON.stringify({ optionIndex, eventCode: code })
    });
    if (res.ok) showToast('Vote recorded!');
  };

  const displayedQuestions = questions
    .filter((q) => {
      if (sortBy === 'unanswered' && q.isAnswered) return false;
      if (searchQuery.trim() && !q.text.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'recent') return new Date(b.createdAt) - new Date(a.createdAt);
      return b.upvotes.length - a.upvotes.length;
    });

  if (!event) return <div className="container">Loading Seminar Room...</div>;

  return (
    <div className="container">
      <header className="topbar">
        <div>
          <h2>
            {event.title}
            <span className="copy-badge" onClick={handleCopyCode} title="Click to copy room link">
              #{event.code} 📋
            </span>
            <span className="live-dot">● LIVE</span>
          </h2>
          <small>Host: {event.host?.name} • Signed in as {user?.name} ({user?.role})</small>
        </div>
        <div className="topbar-actions">
          <button type="button" onClick={toggleTheme} className="btn-secondary">
            {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
          <button onClick={() => navigate('/dashboard')} className="btn-secondary">
            Back to Dashboard
          </button>
        </div>
      </header>

      {/* Color-Coded Engagement Stats Strip (MongoDB Aggregation) */}
      <div className="stats-bar">
        <div className="stat-box stat-indigo">
          <h3>{stats.totalQuestions}</h3>
          <small>Total Questions</small>
        </div>
        <div className="stat-box stat-emerald">
          <h3>{stats.answeredQuestions}</h3>
          <small>Answered</small>
        </div>
        <div className="stat-box stat-sky">
          <h3>{stats.totalUpvotes}</h3>
          <small>Total Upvotes</small>
        </div>
        <div className="stat-box stat-violet">
          <h3>{stats.totalPolls}</h3>
          <small>Live Polls</small>
        </div>
      </div>

      {/* Top Keywords Panel */}
      <div className="card">
        <h4 style={{ margin: '0 0 8px 0' }}>Top Keywords in Q&A</h4>
        {topKeywords.length === 0 ? (
          <small style={{ color: 'var(--text-muted)' }}>No keywords yet. Ask a question to populate trends!</small>
        ) : (
          <div className="keyword-tags">
            {topKeywords.map(([word, count], idx) => (
              <span key={word} className={`keyword-chip chip-${idx % 6}`}>
                {word} ({count})
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="room-layout">
        {/* Left Column: Live Q&A */}
        <div>
          <div className="card card-accent">
            <h3 style={{ marginTop: 0 }}>Ask the Speaker</h3>
            <form onSubmit={handleAskQuestion}>
              <textarea
                rows="2"
                placeholder="Type your question for the speaker..."
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                required
              />
              <div className="form-row">
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '14px' }}>
                  <input
                    type="checkbox"
                    style={{ width: 'auto', margin: 0 }}
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                  />
                  Ask anonymously
                </label>
                <button type="submit">Send Question</button>
              </div>
            </form>
          </div>

          <div className="section-header">
            <h3 style={{ margin: 0 }}>Live Questions ({displayedQuestions.length})</h3>
            <div className="tab-group">
              <button
                type="button"
                className={`tab-btn ${sortBy === 'popular' ? 'active' : ''}`}
                onClick={() => setSortBy('popular')}
              >
                Popular
              </button>
              <button
                type="button"
                className={`tab-btn ${sortBy === 'recent' ? 'active' : ''}`}
                onClick={() => setSortBy('recent')}
              >
                Recent
              </button>
              <button
                type="button"
                className={`tab-btn ${sortBy === 'unanswered' ? 'active' : ''}`}
                onClick={() => setSortBy('unanswered')}
              >
                Unanswered
              </button>
            </div>
          </div>

          <div className="filter-bar">
            <input
              type="text"
              placeholder="Search questions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {displayedQuestions.length === 0 ? (
            <div className="empty-state">
              No matching questions yet. Ask a question above to start the discussion!
            </div>
          ) : (
            displayedQuestions.map((q) => {
              const hasUpvoted = q.upvotes.includes(user?.id);
              const initial = q.authorName ? q.authorName[0].toUpperCase() : 'A';
              return (
                <div key={q._id} className={`card question-card ${q.isAnswered ? 'answered' : ''}`}>
                  <div className="q-header">
                    <div className="author-info">
                      <div className="avatar-circle">{initial}</div>
                      <strong>{q.authorName}</strong>
                    </div>
                    {q.isAnswered && <span className="answered-badge">✓ Answered</span>}
                  </div>
                  <p style={{ fontSize: '15px', lineHeight: '1.5', margin: '12px 0' }}>{q.text}</p>
                  <div className="q-actions">
                    <button
                      onClick={() => handleUpvote(q._id)}
                      className={hasUpvoted ? 'btn-upvoted' : 'btn-outline'}
                    >
                      ▲ Upvote ({q.upvotes.length})
                    </button>
                    {isHostOrAdmin && (
                      <button onClick={() => handleMarkAnswered(q._id)} className="btn-secondary">
                        {q.isAnswered ? 'Unmark Answered' : 'Mark Answered'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Live Polls */}
        <div>
          {isHostOrAdmin && (
            <div className="card card-accent">
              <h3 style={{ marginTop: 0 }}>Launch a Live Poll</h3>
              <form onSubmit={handleCreatePoll}>
                <input
                  type="text"
                  placeholder="Poll Question"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  required
                />
                {pollOptions.map((opt, idx) => (
                  <input
                    key={idx}
                    type="text"
                    placeholder={`Option ${idx + 1}`}
                    value={opt}
                    onChange={(e) => {
                      const updated = [...pollOptions];
                      updated[idx] = e.target.value;
                      setPollOptions(updated);
                    }}
                    required={idx < 2}
                  />
                ))}
                <div className="form-row">
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => setPollOptions([...pollOptions, ''])}
                  >
                    + Add Option
                  </button>
                  <button type="submit">Create Poll</button>
                </div>
              </form>
            </div>
          )}

          <div className="section-header">
            <h3 style={{ margin: 0 }}>Live Polls ({polls.length})</h3>
          </div>

          {polls.length === 0 ? (
            <div className="empty-state">
              {isHostOrAdmin
                ? 'Launch a poll above to gather instant audience votes!'
                : 'No live polls active right now. Stay tuned!'}
            </div>
          ) : (
            polls.map((poll) => {
              const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes.length, 0);
              return (
                <div key={poll._id} className="card">
                  <h4 style={{ marginTop: 0, marginBottom: '12px' }}>{poll.question}</h4>
                  {poll.options.map((opt, idx) => {
                    const pct = totalVotes === 0 ? 0 : Math.round((opt.votes.length / totalVotes) * 100);
                    const userVoted = opt.votes.includes(user?.id);
                    return (
                      <div
                        key={idx}
                        className={`poll-option ${userVoted ? 'voted' : ''}`}
                        onClick={() => handleVote(poll._id, idx)}
                      >
                        <div className="poll-label">
                          <span>{userVoted ? '✓ ' : ''}{opt.text}</span>
                          <span><strong>{pct}%</strong> ({opt.votes.length})</span>
                        </div>
                        <div className="poll-bar-bg">
                          <div className="poll-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                  <small style={{ color: 'var(--text-muted)' }}>Total votes: {totalVotes}</small>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}