import { useState } from 'react';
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
import { Locked } from '@carbon/icons-react';
import { mfaAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';

function MFASetup() {
  const navigate = useNavigate();
  const { isAuthenticated, token, updateUser } = useAuthStore();
  const [method, setMethod] = useState('totp');
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('choose'); // 'choose' | 'verify-email' | 'verify-totp'

  if (!isAuthenticated || !token) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <InlineNotification
          kind="warning"
          title="Authentication Required"
          subtitle="You must be logged in to setup MFA."
          hideCloseButton
        />
        <Button kind="primary" onClick={() => navigate('/login')} style={{ marginTop: '1rem' }}>
          Go to Login
        </Button>
      </div>
    );
  }

  const setupMFA = async () => {
    setError('');
    setLoading(true);
    try {
      const response = await mfaAPI.setup({ method });

      if (method === 'email') {
        // Email sent successfully, move to verify step
        setStep('verify-email');
      } else {
        // TOTP - show QR code
        setQrCode(response.data.qrCode);
        setSecret(response.data.secret);
        setStep('verify-totp');
      }
    } catch (err) {
      const data = err.response?.data;
      if (err.response?.status === 401) {
        setError('Session expired. Please log in again.');
        setTimeout(() => navigate('/login'), 2000);
      } else if (data?.details?.includes('ETIMEDOUT') || data?.details?.includes('ECONNREFUSED')) {
        setError('Email server unreachable. Try Authenticator App (TOTP) instead.');
      } else {
        setError(data?.error || data?.details || 'Failed to setup MFA. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await mfaAPI.verify({ token: tokenInput, method });
      // Update user in store so dashboard reflects mfaEnabled
      if (response.data.user) {
        updateUser(response.data.user);
      }
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Verification failed. Check the code and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Locked size={32} />
          Setup Multi-Factor Authentication
        </h1>
        <p style={{ color: '#c6c6c6' }}>Enhance your account security with MFA</p>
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
          title="MFA Enabled!"
          subtitle="Redirecting to dashboard..."
          hideCloseButton
          style={{ marginBottom: '1rem' }}
        />
      )}

      {/* Step 1: Choose method */}
      {step === 'choose' && (
        <Tile style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Choose MFA Method</h3>
          <RadioButtonGroup
            name="mfa-method"
            defaultSelected="totp"
            onChange={(value) => setMethod(value)}
            style={{ marginBottom: '1.5rem' }}
          >
            <RadioButton labelText="Authenticator App (TOTP)" value="totp" id="totp" />
            <RadioButton labelText="Email OTP" value="email" id="email" />
          </RadioButtonGroup>
          <Button onClick={setupMFA} disabled={loading}>
            {loading ? 'Setting up...' : `Continue with ${method === 'totp' ? 'Authenticator App' : 'Email OTP'}`}
          </Button>
        </Tile>
      )}

      {/* Step 2a: Verify Email OTP */}
      {step === 'verify-email' && (
        <Tile>
          <h3 style={{ marginBottom: '1rem' }}>📧 Verify Your Email</h3>
          <p style={{ color: '#c6c6c6', marginBottom: '1.5rem' }}>
            A 6-digit verification code was sent to your email. Enter it below to enable Email OTP.
          </p>
          <Form onSubmit={handleVerify}>
            <div className="form-group">
              <TextInput
                id="email-otp"
                labelText="Verification Code"
                placeholder="000000"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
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
              {loading ? 'Verifying...' : 'Verify & Enable Email OTP'}
            </Button>
          </Form>
          <Button
            kind="ghost"
            size="sm"
            style={{ marginTop: '1rem' }}
            onClick={() => { setStep('choose'); setTokenInput(''); setError(''); }}
          >
            ← Back
          </Button>
        </Tile>
      )}

      {/* Step 2b: Verify TOTP */}
      {step === 'verify-totp' && (
        <>
          <Tile style={{ marginBottom: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Step 1: Scan QR Code</h3>
            <p style={{ color: '#c6c6c6', marginBottom: '1rem' }}>
              Open Google Authenticator, Authy, or any TOTP app and scan this QR code:
            </p>
            {qrCode && (
              <div className="qr-container">
                <img src={qrCode} alt="MFA QR Code" />
              </div>
            )}
            <p style={{ color: '#c6c6c6', fontSize: '0.875rem', marginTop: '1rem' }}>
              Or enter manually: <code style={{ background: '#393939', padding: '0.25rem 0.5rem', borderRadius: '2px' }}>{secret}</code>
            </p>
          </Tile>

          <Tile>
            <h3 style={{ marginBottom: '1rem' }}>Step 2: Enter Code</h3>
            <p style={{ color: '#c6c6c6', marginBottom: '1rem' }}>
              Enter the 6-digit code shown in your authenticator app:
            </p>
            <Form onSubmit={handleVerify}>
              <div className="form-group">
                <TextInput
                  id="totp-code"
                  labelText="Authentication Code"
                  placeholder="000000"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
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
                {loading ? 'Verifying...' : 'Verify & Enable MFA'}
              </Button>
            </Form>
            <Button
              kind="ghost"
              size="sm"
              style={{ marginTop: '1rem' }}
              onClick={() => { setStep('choose'); setTokenInput(''); setError(''); }}
            >
              ← Back
            </Button>
          </Tile>
        </>
      )}
    </div>
  );
}

export default MFASetup;
