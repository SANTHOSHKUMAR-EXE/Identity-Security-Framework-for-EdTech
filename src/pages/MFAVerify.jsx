import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Form, TextInput, Button, InlineNotification, InlineLoading } from '@carbon/react';
import { Locked, Email } from '@carbon/icons-react';
import { useAuthStore } from '../store/authStore';
import axios from 'axios';

function MFAVerify() {
  const navigate = useNavigate();
  const location = useLocation();
  const { tempToken, setAuth } = useAuthStore();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendDone, setResendDone] = useState(false);
  const mfaMethod = location.state?.mfaMethod || 'totp';

  if (!tempToken) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <InlineNotification kind="error" title="Session expired" subtitle="Please log in again." hideCloseButton />
          <Button kind="primary" onClick={() => navigate('/login')} style={{ marginTop: '1rem', width: '100%' }}>
            Back to Login
          </Button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await axios.post('/api/mfa/verify', {
        token: code,
        tempToken,
        method: mfaMethod
      });
      setAuth(response.data.token, response.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Verification failed. Check your code and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');
    setResendDone(false);
    try {
      await axios.post('/api/mfa/send-email-otp', { tempToken });
      setResendDone(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to resend. Please try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          {mfaMethod === 'email'
            ? <Email size={48} style={{ marginBottom: '1rem' }} />
            : <Locked size={48} style={{ marginBottom: '1rem' }} />
          }
          <h1>Two-Factor Authentication</h1>
          <p style={{ color: '#c6c6c6' }}>
            {mfaMethod === 'email'
              ? 'Check your email for a 6-digit code and enter it below.'
              : 'Enter the 6-digit code from your authenticator app.'}
          </p>
        </div>

        {resendDone && (
          <InlineNotification
            kind="success"
            title="Code resent"
            subtitle="Check your email for the new code."
            hideCloseButton
            style={{ marginBottom: '1rem' }}
          />
        )}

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
              id="mfa-code"
              labelText={mfaMethod === 'email' ? 'Email OTP Code' : 'Authenticator Code'}
              placeholder="000000"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength={6}
              required
              autoFocus
            />
          </div>

          <Button
            type="submit"
            kind="primary"
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={loading || code.length !== 6}
          >
            {loading ? 'Verifying...' : 'Verify'}
          </Button>

          {mfaMethod === 'email' && (
            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
              {resending
                ? <InlineLoading description="Sending new code..." />
                : (
                  <Button kind="ghost" size="sm" type="button" onClick={handleResend}>
                    Didn't get the code? Resend
                  </Button>
                )
              }
            </div>
          )}

          <div style={{ marginTop: '1rem', textAlign: 'center' }}>
            <Button kind="ghost" size="sm" type="button" onClick={() => navigate('/login')}>
              ← Back to Login
            </Button>
          </div>
        </Form>
      </div>
    </div>
  );
}

export default MFAVerify;
