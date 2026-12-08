import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (token) {
    return (
      <Navigate
        to={role === 'doctor' ? '/doctor' : '/my-appointments'}
        replace
      />
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const endpoint = isRegisterMode ? '/auth/register' : '/auth/login';
      const payload = isRegisterMode
        ? { name, email, password, phone }
        : { email, password };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Authentication failed.');
        return;
      }

      if (isRegisterMode) {
        setSuccessMsg('Registration successful! Please log in.');
        setIsRegisterMode(false);
        setPassword('');
        return;
      }

      login(data.user, data.token);
      if (data.user.role === 'doctor') {
        navigate('/doctor');
      } else {
        navigate('/book');
      }
    } catch {
      setError('Unable to reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card auth-card">
      <div className="page-header">
        <h1>{isRegisterMode ? 'Patient Registration' : 'MediSlot Login'}</h1>
        <p>
          {isRegisterMode
            ? 'Create a patient account to book clinic appointments.'
            : 'Sign in to manage your MediSlot appointments.'}
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <form onSubmit={handleSubmit}>
        {isRegisterMode && (
          <>
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Aarav Mehta"
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone (10 digits)</label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                pattern="\d{10}"
                placeholder="9876543210"
              />
            </div>
          </>
        )}

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="patient@medislot.in"
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            placeholder="Enter password"
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading}
          style={{ width: '100%' }}
        >
          {loading
            ? 'Please wait...'
            : isRegisterMode
              ? 'Register'
              : 'Login'}
        </button>
      </form>

      <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.9rem' }}>
        {isRegisterMode ? 'Already have an account? ' : 'New patient? '}
        <button
          type="button"
          className="btn-link"
          onClick={() => {
            setIsRegisterMode((prev) => !prev);
            setError('');
            setSuccessMsg('');
          }}
        >
          {isRegisterMode ? 'Sign in here' : 'Register here'}
        </button>
      </div>
    </div>
  );
}
