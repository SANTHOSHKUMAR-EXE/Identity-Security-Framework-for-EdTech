import React, { useEffect, useState } from 'react';
import {
  Tile,
  Button,
  InlineNotification,
  Tag
} from '@carbon/react';
import { Security, Locked, CheckmarkFilled, WarningAlt } from '@carbon/icons-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { userAPI, blockchainAPI } from '../services/api';

function Dashboard() {
  const navigate = useNavigate();
  const { user: storeUser } = useAuthStore();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    mfaEnabled: false,
    loginCount: 0,
    lastLogin: null,
    securityScore: 0
  });

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const response = await userAPI.getMe();
      setUser(response.data.user);
      
      const historyResponse = await blockchainAPI.getHistory(response.data.user.id);
      const loginEvents = historyResponse.data.history.filter(h => h.eventType === 'login_success');
      
      let securityScore = 50;
      if (response.data.user.mfaEnabled) securityScore += 30;
      if (loginEvents.length > 0) securityScore += 20;

      setStats({
        mfaEnabled: response.data.user.mfaEnabled,
        loginCount: loginEvents.length,
        lastLogin: loginEvents[0]?.recordedAt || null,
        securityScore
      });
    } catch (error) {
      console.error('Failed to load user data:', error);
    }
  };

  const getSecurityLevel = (score) => {
    if (score >= 80) return { level: 'High', color: 'green' };
    if (score >= 50) return { level: 'Medium', color: 'yellow' };
    return { level: 'Low', color: 'red' };
  };

  const securityLevel = getSecurityLevel(stats.securityScore);

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
          Welcome back, {user?.name || storeUser?.name}!
        </h1>
        <p style={{ color: '#c6c6c6', fontSize: '1.1rem' }}>
          Your identity security dashboard
        </p>
      </div>

      {!stats.mfaEnabled && (
        <InlineNotification
          kind="warning"
          title="Security Recommendation"
          subtitle="Enable Multi-Factor Authentication to enhance your account security"
          actions={
            <Button size="sm" onClick={() => navigate('/mfa-setup')}>
              Enable MFA
            </Button>
          }
          style={{ marginBottom: '2rem' }}
        />
      )}

      <div className="dashboard-grid">
        <Tile className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
            <Security size={32} style={{ marginRight: '1rem', color: '#0f62fe' }} />
            <h3>Security Score</h3>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            {stats.securityScore}/100
          </div>
          <Tag type={securityLevel.color}>{securityLevel.level} Security</Tag>
        </Tile>

        <Tile className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
            <Locked size={32} style={{ marginRight: '1rem', color: '#0f62fe' }} />
            <h3>MFA Status</h3>
          </div>
          <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
            {stats.mfaEnabled ? (
              <span style={{ color: '#42be65' }}>
                <CheckmarkFilled size={24} /> Enabled
              </span>
            ) : (
              <span style={{ color: '#ff832b' }}>
                <WarningAlt size={24} /> Disabled
              </span>
            )}
          </div>
          {!stats.mfaEnabled && (
            <Button size="sm" onClick={() => navigate('/mfa-setup')}>
              Setup MFA
            </Button>
          )}
        </Tile>

        <Tile className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
            <CheckmarkFilled size={32} style={{ marginRight: '1rem', color: '#0f62fe' }} />
            <h3>Login Activity</h3>
          </div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            {stats.loginCount}
          </div>
          <p style={{ color: '#c6c6c6' }}>Total logins recorded</p>
        </Tile>

        <Tile className="stat-card">
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
            <Security size={32} style={{ marginRight: '1rem', color: '#0f62fe' }} />
            <h3>Account Type</h3>
          </div>
          <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem', textTransform: 'capitalize' }}>
            {user?.role || storeUser?.role}
          </div>
          <p style={{ color: '#c6c6c6' }}>
            Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
          </p>
        </Tile>
      </div>

      <div style={{ marginTop: '3rem' }}>
        <h2 style={{ marginBottom: '1rem' }}>Quick Actions</h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <Button onClick={() => navigate('/profile')}>
            View Profile
          </Button>
          <Button kind="secondary" onClick={() => navigate('/blockchain')}>
            View Blockchain History
          </Button>
          {!stats.mfaEnabled && (
            <Button kind="tertiary" onClick={() => navigate('/mfa-setup')}>
              Setup MFA
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
