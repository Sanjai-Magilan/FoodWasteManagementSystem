import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleCopy = {
  hotel: {
    title: 'Hotel Login',
    subtitle: 'Sign in to upload surplus food and track donations.',
    demo: 'hotel@demo.com / hotel123'
  },
  ngo: {
    title: 'NGO Login',
    subtitle: 'Sign in to view food donations and manage pickups.',
    demo: 'ngo@demo.com / ngo123'
  },
  admin: {
    title: 'Admin Login',
    subtitle: 'Sign in to monitor users, activity, and analytics.',
    demo: 'admin@demo.com / admin123'
  }
};

function RoleLoginPage({ role }) {
  const navigate = useNavigate();
  const { login, register, getDefaultPath } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const copy = roleCopy[role];

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'register') {
        await register({
          name: form.name,
          email: form.email,
          password: form.password,
          role
        });
      } else {
        await login({
          email: form.email,
          password: form.password,
          role
        });
      }

      navigate(getDefaultPath(role), { replace: true });
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <article className="auth-card">
        <p className="auth-role-tag">{role.toUpperCase()} PORTAL</p>
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>

        <form className="form-card" onSubmit={handleSubmit}>
          {mode === 'register' ? (
            <label>
              Name
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Organization name"
                required
              />
            </label>
          ) : null}

          <label>
            Email
            <input name="email" type="email" value={form.email} onChange={handleChange} required />
          </label>

          <label>
            Password
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </label>

          <button className="primary-btn" type="submit" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'register' ? 'Register' : 'Login'}
          </button>

          {error ? <p className="inline-error">{error}</p> : null}
        </form>

        {role !== 'admin' ? (
          <p className="auth-switch">
            {mode === 'login' ? 'New account?' : 'Already have an account?'}{' '}
            <button type="button" onClick={() => setMode((prev) => (prev === 'login' ? 'register' : 'login'))}>
              {mode === 'login' ? 'Register' : 'Login'}
            </button>
          </p>
        ) : null}

        <div className="demo-cred-box">
          <p className="demo-cred-title">🔑 Demo Credentials</p>
          <p className="demo-cred-value">{copy.demo}</p>
        </div>

        <p className="auth-links">
          <Link to="/login/hotel">Hotel</Link>
          <Link to="/login/ngo">NGO</Link>
          <Link to="/login/admin">Admin</Link>
        </p>
      </article>
    </section>
  );
}

export default RoleLoginPage;
