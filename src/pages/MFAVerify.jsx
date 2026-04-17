import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Form,
  TextInput,
  Button,
  InlineNotification,
  InlineLoading
} from '@carbon/react';
import { Locked, Email } from '@carbon/icons-react';
import { mfaAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';
import axios from 'axios';

function MFAVerify() {
  const navigate = useNavigate();
  const location = useLocation();
  const { tempToken, setAuth } = useAuthStore();
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sendingOTP, setSendingOTP] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const mfaMethod = location.state?.mfaMethod || 'totp';

  useEffect(() => {
    if (mfaMethod === 'email' && !otpSent) {
      sendEmailOTP();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mfaMethod, otpSent]);

  const sendEmailOTP = async () => {
    setSendingOTP(true);
    setError(''); // Clear any previous errors
    try {
      const response = await axios.post('/api/mfa/send-email-otp', { 
        tempToken,
        email: location.state?.email 
      });
      console.log('✅ OTP sent successfully:', response.data);
      setOtpSent(true);
    } catch (err) {
      console.error('❌ Failed to send OTP:', err);
      setError(err.response?.data?.error || 'Failed to send OTP. Please try again.');
      setOtpSent(false);
    } finally {
      setSendingOTP(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let response;
      if (mfaMethod === 'email') {
        response = await axios.post('/api/mfa/verify-email-otp', { 
          otp: token, 
          tempToken 
        });
      } else {
        response = await mfaAPI.verify({ token, tempToken });
      }
      
      setAuth(response.data.token, response.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          {mfaMethod === 'email' ? (
            <Email size={48} style={{ marginBottom: '1rem' }} />
          ) : (
            <Locked size={48} style={{ marginBottom: '1rem' }} />
          )}
          <h1>Two-Factor Authentication</h1>
          <p>
            {mfaMethod === 'email' 
              ? 'Enter the 6-digit code sent to your email'
              : 'Enter the 6-digit code from your authenticator app'}
          </p>
        </div>

        {sendingOTP && (
          <InlineLoading
            description="Sending OTP to your email..."
            style={{ marginBottom: '1rem' }}
          />
        )}

        {otpSent && mfaMethod === 'email' && (
          <InlineNotification
            kind="success"
            title="OTP Sent"
            subtitle="Check your email for the verification code"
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
              id="token"
              labelText={mfaMethod === 'email' ? 'Email OTP Code' : 'Authentication Code'}
              placeholder="000000"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              maxLength={6}
              required
            />
          </div>

          {mfaMethod === 'email' && (
            <Button
              kind="ghost"
              size="sm"
              onClick={sendEmailOTP}
              disabled={sendingOTP}
              style={{ marginTop: '0.5rem' }}
            >
              Resend OTP
            </Button>
          )}

          <Button
            type="submit"
            kind="primary"
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={loading || token.length !== 6}
          >
            {loading ? 'Verifying...' : 'Verify'}
          </Button>
        </Form>
      </div>
    </div>
  );
}

export default MFAVerify;
