import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Form,
  TextInput,
  Button,
  InlineNotification,
  Tile,
  RadioButtonGroup,
  RadioButton
} from '@carbon/react';
import { Locked, CheckmarkFilled, Email } from '@carbon/icons-react';
import { mfaAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';

function MFASetup() {
  const navigate = useNavigate();
  const { isAuthenticated, user, token } = useAuthStore();
  const [method, setMethod] = useState('totp');
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [setupComplete, setSetupComplete] = useState(false);

  useEffect(() => {
    // Check if user is logged in
    if (!isAuthenticated || !token) {
      setError('You must be logged in to setup MFA. Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } else {
      console.log('✅ User authenticated:', user?.email);
    }
  }, [isAuthenticated, token, navigate, user]);

  const setupMFA = async (selectedMethod) => {
    try {
      setError('');
      setLoading(true);
      console.log('Setting up MFA method:', selectedMethod);
      console.log('User:', user?.email);
      console.log('Token exists:', !!token);
      
      const response = await mfaAPI.setup({ method: selectedMethod });
      console.log('MFA setup response:', response.data);
      
      if (selectedMethod === 'email') {
        if (response.data.requiresVerification) {
          // Email sent, need to verify
          setSetupComplete(true);
          setError('');
          // Don't redirect yet, wait for verification
        } else {
          setSuccess(true);
          setSetupComplete(true);
          setTimeout(() => navigate('/dashboard'), 2000);
        }
      } else {
        setQrCode(response.data.qrCode);
        setSecret(response.data.secret);
        setSetupComplete(true);
      }
    } catch (err) {
      console.error('MFA setup error:', err);
      const errorData = err.response?.data;
      let errorMessage = 'Failed to setup MFA';
      
      if (err.response?.status === 401) {
        errorMessage = 'You are not logged in. Please login first.';
        setTimeout(() => navigate('/login'), 2000);
      } else if (err.response?.status === 404 && errorData?.error === 'User not found') {
        errorMessage = 'User session expired. Please login again.';
        setTimeout(() => navigate('/login'), 2000);
      } else if (errorData?.details) {
        if (errorData.details.includes('ETIMEDOUT')) {
          errorMessage = 'Email server connection timed out. Your firewall may be blocking SMTP connections. Please use Authenticator App (TOTP) instead, or check EMAIL_TROUBLESHOOTING.md for solutions.';
        } else if (errorData.details.includes('ECONNREFUSED')) {
          errorMessage = 'Email server refused connection. Please use Authenticator App (TOTP) instead, or contact your email provider.';
        } else {
          errorMessage = `Email error: ${errorData.details}. Please use Authenticator App (TOTP) instead.`;
        }
      } else if (errorData?.error) {
        errorMessage = errorData.error;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('Verifying code:', tokenInput);
      await mfaAPI.verify({ token: tokenInput, method });
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      console.error('Verification error:', err);
      setError(err.response?.data?.error || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  // Show loading or redirect message if not authenticated
  if (!isAuthenticated || !token) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <InlineNotification
          kind="warning"
          title="Authentication Required"
          subtitle="You must be logged in to setup MFA. Redirecting to login..."
          hideCloseButton
        />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
          <Locked size={32} style={{ marginRight: '0.5rem' }} />
          Setup Multi-Factor Authentication
        </h1>
        <p style={{ color: '#c6c6c6' }}>
          Enhance your account security with MFA
        </p>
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

      {success && (
        <InlineNotification
          kind="success"
          title="Success"
          subtitle="MFA has been enabled successfully!"
          hideCloseButton
          style={{ marginBottom: '1rem' }}
        />
      )}

      {!setupComplete && (
        <Tile style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Choose MFA Method</h3>
          <RadioButtonGroup
            name="mfa-method"
            defaultSelected="totp"
            onChange={(value) => setMethod(value)}
            style={{ marginBottom: '1.5rem' }}
          >
            <RadioButton
              labelText="Authenticator App (TOTP)"
              value="totp"
              id="totp"
            />
            <RadioButton
              labelText="Email OTP"
              value="email"
              id="email"
            />
          </RadioButtonGroup>
          <Button onClick={() => setupMFA(method)}>
            Continue with {method === 'totp' ? 'Authenticator App' : 'Email OTP'}
          </Button>
        </Tile>
      )}

      {setupComplete && method === 'email' && (
        <Tile>
          <h3 style={{ marginBottom: '1rem' }}>📧 Verify Your Email</h3>
          <p style={{ color: '#c6c6c6', marginBottom: '1rem' }}>
            We've sent a 6-digit verification code to your email. Please check your inbox (and spam folder) and enter the code below.
          </p>
          
          <Form onSubmit={handleVerify}>
            <div className="form-group">
              <TextInput
                id="email-verify-token"
                labelText="Verification Code"
                placeholder="000000"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                maxLength={6}
                required
              />
            </div>

            <Button
              type="submit"
              kind="primary"
              style={{ width: '100%', marginTop: '1rem' }}
              disabled={loading || tokenInput.length !== 6 || success}
            >
              {loading ? 'Verifying...' : success ? 'Verified!' : 'Verify & Enable Email OTP'}
            </Button>
          </Form>
          
          <p style={{ color: '#c6c6c6', fontSize: '0.875rem', marginTop: '1rem' }}>
            Didn't receive the email? Check your spam folder or contact support.
          </p>
        </Tile>
      )}

      {setupComplete && method === 'totp' && (
        <>
          <Tile style={{ marginBottom: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Step 1: Scan QR Code</h3>
        <p style={{ color: '#c6c6c6', marginBottom: '1rem' }}>
          Use an authenticator app (Google Authenticator, Authy, etc.) to scan this QR code:
        </p>
        {qrCode && (
          <div className="qr-container">
            <img src={qrCode} alt="MFA QR Code" />
          </div>
        )}
        <p style={{ color: '#c6c6c6', fontSize: '0.875rem', marginTop: '1rem' }}>
          Or enter this secret key manually: <code style={{ background: '#393939', padding: '0.25rem 0.5rem', borderRadius: '2px' }}>{secret}</code>
        </p>
          </Tile>

          <Tile>
            <h3 style={{ marginBottom: '1rem' }}>Step 2: Verify Code</h3>
        <p style={{ color: '#c6c6c6', marginBottom: '1rem' }}>
          Enter the 6-digit code from your authenticator app:
        </p>
        <Form onSubmit={handleVerify}>
          <div className="form-group">
            <TextInput
              id="token"
              labelText="Authentication Code"
              placeholder="000000"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              maxLength={6}
              required
            />
          </div>

          <Button
            type="submit"
            kind="primary"
            style={{ width: '100%', marginTop: '1rem' }}
            disabled={loading || tokenInput.length !== 6 || success}
          >
            {loading ? 'Verifying...' : success ? 'Verified!' : 'Verify & Enable MFA'}
          </Button>
        </Form>
          </Tile>
        </>
      )}
    </div>
  );
}

export default MFASetup;
