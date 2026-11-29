import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';
import { showSuccess, showError, showToast } from '../utils/alert';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function Dashboard() {
  const { user, logoutUser, authFetch, theme, toggleTheme } = useAuth();
  const [joinCode, setJoinCode] = useState('');
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [events, setEvents] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadEvents = async () => {
      const res = await authFetch(`${API_URL}/api/events`);
      if (res.ok) setEvents(await res.json());
    };
    loadEvents();
  }, []);

  const handleJoin = async (e) => {
    e.preventDefault();
    const formatted = joinCode.trim().toUpperCase();
    if (!formatted) return;

    const res = await authFetch(`${API_URL}/api/events/${formatted}`);
    if (!res.ok) {
      return showError('Invalid Code', `No active seminar found with code #${formatted}`);
    }

    showToast(`Joined #${formatted}`);
    navigate(`/event/${formatted}`);
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    const res = await authFetch(`${API_URL}/api/events`, {
      method: 'POST',
      body: JSON.stringify({ title, code })
    });
    const data = await res.json();

    if (res.ok) {
      await showSuccess('Seminar Launched!', `Room #${data.code} is now live.`);
      navigate(`/event/${data.code}`);
    } else {
      showError('Could Not Create Event', data.message);
    }
  };

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: 'Logout of AskLive?',
      icon: 'question',
      background: '#1e293b',
      color: '#f8fafc',
      showCancelButton: true,
      confirmButtonColor: '#6366f1',
      cancelButtonColor: '#475569',
      confirmButtonText: 'Yes, Logout'
    });

    if (result.isConfirmed) {
      logoutUser();
      navigate('/login');
    }
  };

  return (
    <div className="container">
      <header className="topbar">
        <div>
          <h2>AskLive</h2>
          <small>Dashboard • Live Seminar Q&A & Polls</small>
        </div>
        <div className="topbar-actions">
          <span>{user?.name} ({user?.role})</span>
          <button type="button" onClick={toggleTheme} className="btn-secondary">
            {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
          <button onClick={handleLogout} className="btn-secondary">Logout</button>
        </div>
      </header>

      <div className="grid-3">
        <div className="card card-accent">
          <h3>Join a Seminar</h3>
          <p><small>Enter a live session code to ask & upvote questions</small></p>
          <form onSubmit={handleJoin}>
            <input
              type="text"
              placeholder="Event Code (e.g. AI2026)"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              required
            />
            <button type="submit" style={{ width: '100%' }}>Join Room</button>
          </form>
        </div>

        {(user?.role === 'host' || user?.role === 'admin') ? (
          <div className="card card-accent">
            <h3>Create New Seminar</h3>
            <p><small>Launch a new room and host live audience polls</small></p>
            <form onSubmit={handleCreateEvent}>
              <input
                type="text"
                placeholder="Seminar Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Unique Code (e.g. WEB101)"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
              <button type="submit" style={{ width: '100%' }}>Create & Launch</button>
            </form>
          </div>
        ) : (
          <div className="card card-accent">
            <h3>Audience Mode</h3>
            <p><small>Signed in as audience. Join any active seminar below to ask questions or vote in polls.</small></p>
          </div>
        )}

        <div className="card card-accent">
          <h3>Live Highlights</h3>
          <div className="keyword-tags">
            <span className="keyword-chip chip-0">Real-Time Q&A</span>
            <span className="keyword-chip chip-1">Anonymous Mode</span>
            <span className="keyword-chip chip-2">Live Polls</span>
            <span className="keyword-chip chip-3">Keyword Trends</span>
            <span className="keyword-chip chip-4">Upvoting</span>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Active Seminars</h3>
        {events.length === 0 ? (
          <p><small>No active seminars right now.</small></p>
        ) : (
          events.map((ev) => (
            <div key={ev._id} className="event-item">
              <span><strong>{ev.title}</strong></span>
              <span className="status-pill">Live</span>
              <span className="code-text">#{ev.code}</span>
              <span>Host: {ev.host?.name}</span>
              <button onClick={() => navigate(`/event/${ev.code}`)}>Enter Room</button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}