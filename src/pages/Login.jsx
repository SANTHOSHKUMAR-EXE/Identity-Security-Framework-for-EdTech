import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Tile } from '@carbon/react';
import { UserAvatar, Education, Login as LoginIcon } from '@carbon/icons-react';

function Login() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f62fe 0%, #8a3ffc 100%)',
      padding: '2rem'
    }}>
      <div style={{
        background: '#161616',
        padding: '3rem',
        borderRadius: '8px',
        width: '100%',
        maxWidth: '500px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <LoginIcon size={48} style={{ color: '#0f62fe', marginBottom: '1rem' }} />
          <h2 style={{ color: 'white', marginBottom: '0.5rem' }}>EdTech Identity Security</h2>
          <p style={{ color: '#8d8d8d' }}>Select your portal to sign in</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Tile
            style={{ cursor: 'pointer', background: '#262626', border: '1px solid #393939' }}
            onClick={() => navigate('/login/student')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <UserAvatar size={32} style={{ color: '#4facfe' }} />
              <div>
                <p style={{ color: 'white', fontWeight: 600, margin: 0 }}>Student Portal</p>
                <p style={{ color: '#8d8d8d', fontSize: '0.875rem', margin: 0 }}>Access your courses and learning materials</p>
              </div>
            </div>
          </Tile>

          <Tile
            style={{ cursor: 'pointer', background: '#262626', border: '1px solid #393939' }}
            onClick={() => navigate('/login/teacher')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Education size={32} style={{ color: '#f093fb' }} />
              <div>
                <p style={{ color: 'white', fontWeight: 600, margin: 0 }}>Teacher Portal</p>
                <p style={{ color: '#8d8d8d', fontSize: '0.875rem', margin: 0 }}>Manage your courses and students</p>
              </div>
            </div>
          </Tile>

          <Tile
            style={{ cursor: 'pointer', background: '#262626', border: '1px solid #393939' }}
            onClick={() => navigate('/login/admin')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <LoginIcon size={32} style={{ color: '#667eea' }} />
              <div>
                <p style={{ color: 'white', fontWeight: 600, margin: 0 }}>Admin Portal</p>
                <p style={{ color: '#8d8d8d', fontSize: '0.875rem', margin: 0 }}>Manage the platform and users</p>
              </div>
            </div>
          </Tile>
        </div>

        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <p style={{ color: '#8d8d8d', fontSize: '0.875rem' }}>
            Don't have an account?{' '}
            <span
              style={{ color: '#0f62fe', cursor: 'pointer' }}
              onClick={() => navigate('/register')}
            >
              Register here
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
