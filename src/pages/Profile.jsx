import React, { useEffect, useState } from 'react';
import {
  Tile,
  Button,
  TextInput,
  Form,
  InlineNotification,
  Modal,
  Tag
} from '@carbon/react';
import { User, Locked, CheckmarkFilled, WarningAlt } from '@carbon/icons-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { userAPI, mfaAPI } from '../services/api';

function Profile() {
  const navigate = useNavigate();
  const { user: storeUser, updateUser } = useAuthStore();
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ name: '' });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [showDisableMFA, setShowDisableMFA] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const response = await userAPI.getMe();
      setUser(response.data.user);
      setFormData({ name: response.data.user.name });
    } catch (error) {
      setError('Failed to load profile');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await userAPI.update(user.id, formData);
      setUser(response.data.user);
      updateUser(response.data.user);
      setSuccess('Profile updated successfully');
      setEditMode(false);
    } catch (err) {
      setError('Failed to update profile');
    }
  };

  const handleDisableMFA = async () => {
    try {
      await mfaAPI.disable();
      setUser({ ...user, mfaEnabled: false });
      setSuccess('MFA disabled successfully');
      setShowDisableMFA(false);
    } catch (err) {
      setError('Failed to disable MFA');
    }
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
          <User size={32} style={{ marginRight: '0.5rem' }} />
          Profile Settings
        </h1>
        <p style={{ color: '#c6c6c6' }}>
          Manage your account information and security settings
        </p>
      </div>

      {success && (
        <InlineNotification
          kind="success"
          title="Success"
          subtitle={success}
          onCloseButtonClick={() => setSuccess('')}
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

      <Tile style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '1.5rem' }}>Account Information</h3>
        
        {editMode ? (
          <Form onSubmit={handleUpdate}>
            <div className="form-group">
              <TextInput
                id="name"
                labelText="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <Button type="submit" size="sm">Save Changes</Button>
              <Button kind="secondary" size="sm" onClick={() => setEditMode(false)}>
                Cancel
              </Button>
            </div>
          </Form>
        ) : (
          <>
            <div style={{ marginBottom: '1rem' }}>
              <p style={{ color: '#c6c6c6', fontSize: '0.875rem' }}>Name</p>
              <p style={{ fontSize: '1.1rem' }}>{user.name}</p>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <p style={{ color: '#c6c6c6', fontSize: '0.875rem' }}>Email</p>
              <p style={{ fontSize: '1.1rem' }}>{user.email}</p>
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <p style={{ color: '#c6c6c6', fontSize: '0.875rem' }}>Role</p>
              <Tag type="blue" style={{ marginTop: '0.5rem', textTransform: 'capitalize' }}>
                {user.role}
              </Tag>
            </div>
            <Button size="sm" onClick={() => setEditMode(true)}>
              Edit Profile
            </Button>
          </>
        )}
      </Tile>

      <Tile>
        <h3 style={{ marginBottom: '1.5rem' }}>
          <Locked size={24} style={{ marginRight: '0.5rem' }} />
          Security Settings
        </h3>
        
        <div style={{ marginBottom: '1.5rem' }}>
          <p style={{ color: '#c6c6c6', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            Multi-Factor Authentication
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {user.mfaEnabled ? (
              <>
                <Tag type="green">
                  <CheckmarkFilled size={16} /> Enabled
                </Tag>
                <Button size="sm" kind="danger--tertiary" onClick={() => setShowDisableMFA(true)}>
                  Disable MFA
                </Button>
              </>
            ) : (
              <>
                <Tag type="red">
                  <WarningAlt size={16} /> Disabled
                </Tag>
                <Button size="sm" onClick={() => navigate('/mfa-setup')}>
                  Enable MFA
                </Button>
              </>
            )}
          </div>
        </div>

        <div>
          <p style={{ color: '#c6c6c6', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
            Account Created
          </p>
          <p>{new Date(user.createdAt).toLocaleString()}</p>
        </div>
      </Tile>

      <Modal
        open={showDisableMFA}
        danger
        modalHeading="Disable Multi-Factor Authentication"
        primaryButtonText="Disable MFA"
        secondaryButtonText="Cancel"
        onRequestClose={() => setShowDisableMFA(false)}
        onRequestSubmit={handleDisableMFA}
      >
        <p>
          Are you sure you want to disable MFA? This will reduce your account security.
        </p>
      </Modal>
    </div>
  );
}

export default Profile;
