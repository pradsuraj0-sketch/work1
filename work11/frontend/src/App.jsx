import { useState, useEffect } from 'react';
import './App.css';

const API_BASE = 'http://localhost:5000/api';

function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all users
  const fetchUsers = async () => {
    try {
      setError(null);
      const res = await fetch(`${API_BASE}/users`);
      if (!res.ok) throw new Error('Failed to retrieve users');
      const data = await res.json();
      setUsers(data);
      setConnected(true);
    } catch (err) {
      console.error('API Error:', err);
      setError('Could not connect to database server. Make sure your backend API is running.');
      setConnected(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // Poll the backend connection status every 10 seconds
    const interval = setInterval(fetchUsers, 10000);
    return () => clearInterval(interval);
  }, []);

  // Submit new user
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !age) return;

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: name.trim(), age: parseInt(age) }),
      });

      if (!res.ok) throw new Error('Failed to create user');
      const newUser = await res.json();
      
      // Update local state by prepending the new user
      setUsers((prev) => [newUser, ...prev]);
      
      // Reset form
      setName('');
      setAge('');
      setConnected(true);
    } catch (err) {
      console.error('Submit Error:', err);
      alert('Error registering user. Please check your backend connection.');
    } finally {
      setSubmitting(false);
    }
  };

  // Helper to categorize age groups
  const getAgeCategory = (age) => {
    if (age <= 19) return { label: 'Youth', className: 'youth' };
    if (age >= 60) return { label: 'Senior', className: 'senior' };
    return { label: 'Adult', className: 'adult' };
  };

  return (
    <>
      {/* App Header */}
      <header className="app-header">
        <div className="brand-section">
          <h1>User Registry</h1>
          <p>Manage and track system users in real-time</p>
        </div>
        <div className="status-indicator">
          <span className={`status-dot ${connected ? 'connected' : 'disconnected'}`}></span>
          <span>{connected ? 'Server Connected' : 'Server Offline'}</span>
        </div>
      </header>

      {/* Main Layout Grid */}
      <main className="app-grid">
        {/* Form Column */}
        <section className="glass-panel">
          <h2 className="panel-title">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <line x1="19" y1="8" x2="19" y2="14" />
              <line x1="16" y1="11" x2="22" y2="11" />
            </svg>
            Register User
          </h2>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name-input" className="form-label">Full Name</label>
              <input
                id="name-input"
                type="text"
                className="form-input"
                placeholder="e.g. John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="age-input" className="form-label">Age</label>
              <input
                id="age-input"
                type="number"
                min="0"
                max="125"
                className="form-input"
                placeholder="e.g. 28"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                required
                disabled={submitting}
              />
            </div>

            <button type="submit" className="btn-primary" disabled={submitting || !name.trim() || !age}>
              {submitting ? 'Registering...' : 'Register User'}
            </button>
          </form>
        </section>

        {/* List Column */}
        <section className="glass-panel">
          <h2 className="panel-title">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            Registered Directory
          </h2>

          {/* Error / Offline Alert */}
          {error && (
            <div className="empty-state" style={{ borderColor: 'var(--accent-red)' }}>
              <svg className="empty-icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--accent-red)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.8 }}>
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <p style={{ color: 'var(--accent-red)', fontWeight: 600 }}>Connection Offline</p>
              <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', color: 'var(--text-secondary)' }}>{error}</p>
              <button 
                onClick={fetchUsers} 
                className="btn-primary" 
                style={{ width: 'auto', display: 'inline-flex', margin: '1rem auto 0', padding: '0.5rem 1.5rem', fontSize: '0.9rem' }}
              >
                Retry Connection
              </button>
            </div>
          )}

          {/* Loading Skeletons */}
          {loading && !error && (
            <div className="user-list">
              <div className="skeleton-card"></div>
              <div className="skeleton-card"></div>
              <div className="skeleton-card"></div>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && users.length === 0 && (
            <div className="empty-state">
              <svg className="empty-icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
                <line x1="7" y1="2" x2="7" y2="22" />
                <line x1="17" y1="2" x2="17" y2="22" />
                <line x1="2" y1="12" x2="22" y2="12" />
              </svg>
              <p>No registered users found</p>
              <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Create a user to populate the directory</p>
            </div>
          )}

          {/* User Cards List */}
          {!loading && !error && users.length > 0 && (
            <div className="user-list">
              {users.map((user) => {
                const ageCat = getAgeCategory(user.age);
                return (
                  <div key={user.id || `${user.name}-${user.age}`} className="user-card">
                    <div className="user-info">
                      <div className="user-avatar">
                        {user.name ? user.name.charAt(0).toUpperCase() : '?'}
                      </div>
                      <div className="user-details">
                        <h3>{user.name}</h3>
                        <p>{user.age} years old</p>
                      </div>
                    </div>
                    <span className={`age-badge ${ageCat.className}`}>
                      {ageCat.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </>
  );
}

export default App;
