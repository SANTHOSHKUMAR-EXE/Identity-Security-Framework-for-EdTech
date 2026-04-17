import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Form,
  TextInput,
  Button,
  InlineNotification,
  Stack
} from '@carbon/react';
import { Education, Password } from '@carbon/icons-react';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';

export default function TeacherLogin() {
  const navigate = useNavigate();
  const { setToken, setUser } = useAuthStore();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', {
        ...formData,
        role: 'teacher'
      });

      if (response.data.mfaRequired) {
        const { setMFARequired } = useAuthStore.getState();
        setMFARequired(response.data.tempToken);
        navigate('/mfa-verify', { 
          state: { 
            mfaMethod: response.data.mfaMethod,
            email: formData.email 
          } 
        });
      } else {
        setToken(response.data.token);
        setUser(response.data.user);
        navigate('/dashboard');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Login failed';
      setError(errorMessage);
      console.error('Teacher login error:', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      padding: '2rem'
    }}>
      <div style={{
        background: '#161616',
        padding: '3rem',
        borderRadius: '8px',
        width: '100%',
        maxWidth: '450px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        <Stack gap={6}>
          <div style={{ textAlign: 'center' }}>
            <Education size={48} style={{ color: '#f093fb', marginBottom: '1rem' }} />
            <h2 style={{ marginBottom: '0.5rem', color: 'white' }}>Teacher Portal</h2>
            <p style={{ color: '#8d8d8d' }}>Sign in to manage your students</p>
          </div>

          {error && (
            <InlineNotification
              kind="error"
              title="Error"
              subtitle={error}
              onCloseButtonClick={() => setError('')}
            />
          )}

          <Form onSubmit={handleSubmit}>
            <Stack gap={5}>
              <TextInput
                id="email"
                labelText="Email"
                placeholder="teacher@edtech.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />

              <TextInput.PasswordInput
                id="password"
                labelText="Password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />

              <Button
                type="submit"
                renderIcon={Password}
                disabled={loading}
                style={{ width: '100%' }}
              >
                {loading ? 'Signing in...' : 'Sign In as Teacher'}
              </Button>

              <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                <Link to="/login/admin" style={{ color: '#78a9ff', marginRight: '1rem' }}>
                  Admin Login
                </Link>
                <Link to="/login/student" style={{ color: '#78a9ff' }}>
                  Student Login
                </Link>
              </div>
            </Stack>
          </Form>
        </Stack>
      </div>
    </div>
  );
}
