import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Form,
  TextInput,
  Button,
  InlineNotification,
  PasswordInput,
  Select,
  SelectItem
} from '@carbon/react';
import { UserAvatar } from '@carbon/icons-react';
import { authAPI } from '../services/api';

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    adminSecretKey: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('Attempting registration...', { email: formData.email, name: formData.name });
      const response = await authAPI.register(formData);
      console.log('Registration successful:', response.data);
      
      // Show success message
      alert('Registration successful! Please login with your credentials.');
      navigate('/login');
    } catch (err) {
      console.error('Registration error:', err);
      const errorMessage = err.response?.data?.error || err.message || 'Registration failed';
      setError(errorMessage);
      
      // Show more details in console
      if (err.response) {
        console.error('Server response:', err.response.data);
        console.error('Status code:', err.response.status);
      } else if (err.request) {
        console.error('No response from server. Is the backend running?');
        setError('Cannot connect to server. Please make sure the backend is running.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <UserAvatar size={48} style={{ marginBottom: '1rem' }} />
          <h1>Create Account</h1>
          <p>Join the EdTech Identity Security platform</p>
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
              id="name"
              labelText="Full Name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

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
              placeholder="Create a password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <Select
              id="role"
              labelText="Role"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <SelectItem value="student" text="Student" />
              <SelectItem value="teacher" text="Teacher" />
              <SelectItem value="admin" text="Administrator" />
            </Select>
          </div>

          {formData.role === 'admin' && (
            <div className="form-group">
              <TextInput
                id="adminSecretKey"
                labelText="Admin Secret Key"
                placeholder="Enter admin secret key"
                type="password"
                value={formData.adminSecretKey}
                onChange={(e) => setFormData({ ...formData, adminSecretKey: e.target.value })}
                required
                helperText="Required for administrator registration"
              />
            </div>
          )}

          {formData.role === 'teacher' && (
            <div style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: '#393939', borderRadius: '4px' }}>
              <p style={{ color: '#c6c6c6', fontSize: '0.875rem', margin: 0 }}>
                ℹ️ Teacher accounts require admin approval before you can login.
              </p>
            </div>
          )}

          <Button
            type="submit"
            kind="primary"
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>

          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <p style={{ color: '#c6c6c6' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#0f62fe' }}>
                Sign in here
              </Link>
            </p>
          </div>
        </Form>
      </div>
    </div>
  );
}

export default Register;
