import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Form,
  TextInput,
  Button,
  InlineNotification,
  PasswordInput
} from '@carbon/react';
import { Login as LoginIcon } from '@carbon/icons-react';
import { authAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';

function Login() {
  const navigate = useNavigate();
  const { setAuth, setMFARequired } = useAuthStore();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const loginContext = {
        ipAddress: { isProxy: false },
        userAgent: navigator.userAgent,
        location: { isUnusual: false },
        timeOfDay: new Date().toISOString(),
        deviceFingerprint: { isNew: false }
      };

      const response = await authAPI.login({ ...formData, loginContext });

      if (response.data.mfaRequired) {
        setMFARequired(response.data.tempToken);
        navigate('/mfa-verify', { 
          state: { 
            mfaMethod: response.data.mfaMethod,
            email: formData.email 
          } 
        });
      } else {
        setAuth(response.data.token, response.data.user);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <LoginIcon size={48} style={{ marginBottom: '1rem' }} />
          <h1>Sign In</h1>
          <p>Access your EdTech Identity Security account</p>
        </div>

        {error && (
          <InlineNotification
            kind="error"
            title="Error"
            subtitle={error}
            onCloseButtonClick={() => setError('')}
            style={{ marginBottom: '1rem' }}
          />
        )}

        <Form onSubmit={handleSubmit}>
          <div className="form-group">
            <TextInput
              id="email"
              labelText="Email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <PasswordInput
              id="password"
              labelText="Password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
          </div>

          <Button
            type="submit"
            kind="primary"
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>

          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <p style={{ color: '#c6c6c6' }}>
              Don't have an account?{' '}
              <Link to="/register" style={{ color: '#0f62fe' }}>
                Register here
              </Link>
            </p>
          </div>
        </Form>
      </div>
    </div>
  );
}

export default Login;
