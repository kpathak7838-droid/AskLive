import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { showSuccess, showError } from '../utils/alert';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { loginUser, theme, toggleTheme } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (!res.ok) {
      return showError('Login Failed', data.message);
    }

    loginUser(data);
    await showSuccess('Welcome Back!', `Logged in as ${data.user.name}`);
    navigate('/dashboard');
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-split">
        <div className="auth-banner">
          <div>
            <span className="live-dot">● LIVE AUDIENCE PLATFORM</span>
            <h1>Turn Every Seminar Into a Two-Way Conversation.</h1>
            <p style={{ color: '#94a3b8', fontSize: '14px' }}>
              Real-time Q&A, anonymous questions, instant upvoting, and live multi-option polls.
            </p>
          </div>
          <ul>
            <li>Instant WebSocket room sync</li>
            <li>Live keyword & engagement analytics</li>
            <li>Role-based Host & Audience moderation</li>
          </ul>
        </div>

        <div className="auth-form-side">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h2 style={{ margin: 0 }}>AskLive Login</h2>
            <button type="button" onClick={toggleTheme} className="btn-secondary">
              {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
            </button>
          </div>
          <small style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
            Sign in to host or join a live seminar room
          </small>
          <form onSubmit={handleSubmit}>
            <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="submit" style={{ width: '100%', marginTop: '8px' }}>Sign In</button>
          </form>
          <p style={{ fontSize: '14px', marginTop: '18px' }}>
            New to AskLive? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}