import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { showSuccess, showError } from '../utils/alert';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('audience');
  const { loginUser, theme, toggleTheme } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role })
    });
    const data = await res.json();

    if (!res.ok) {
      return showError('Registration Failed', data.message);
    }

    loginUser(data);
    await showSuccess('Account Created!', 'Redirecting to dashboard...');
    navigate('/dashboard');
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-split">
        <div className="auth-banner">
          <div>
            <span className="live-dot">● ASK-LIVE CAPSTONE</span>
            <h1>Engage Your Audience in Seconds.</h1>
            <p style={{ color: '#94a3b8', fontSize: '14px' }}>
              Create a Host account to launch seminar rooms & live polls, or join as Audience to vote and ask questions.
            </p>
          </div>
          <ul>
            <li>One-click room codes (e.g. #AI2026)</li>
            <li>Anonymous Q&A mode for candid feedback</li>
            <li>Live animated poll results</li>
          </ul>
        </div>

        <div className="auth-form-side">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h2 style={{ margin: 0 }}>Create Account</h2>
            <button type="button" onClick={toggleTheme} className="btn-secondary">
              {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="audience">Join as Audience</option>
              <option value="host">Join as Seminar Host</option>
              <option value="admin">Join as Admin</option>
            </select>
            <button type="submit" style={{ width: '100%', marginTop: '8px' }}>Create Account</button>
          </form>
          <p style={{ fontSize: '14px', marginTop: '18px' }}>
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}