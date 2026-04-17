import React, { useEffect, useState } from 'react';
import {
  Tile,
  Button,
  TextInput,
  Form,
  InlineNotification,
  Modal,
  Tag,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  DataTable,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
  FileUploader,
  PasswordInput
} from '@carbon/react';
import { 
  User, 
  Locked, 
  CheckmarkFilled, 
  WarningAlt,
  Activity,
  Devices,
  Camera,
  Password,
  TrashCan,
  Logout
} from '@carbon/icons-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { userAPI, mfaAPI, profileAPI } from '../services/api';

function ProfileEnhanced() {
  const navigate = useNavigate();
  const { user: storeUser, updateUser } = useAuthStore();
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ name: '' });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  // Password change
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  // Profile picture
  const [showPictureModal, setShowPictureModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  
  // Activity logs
  const [activityLogs, setActivityLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  
  // Sessions
  const [sessions, setSessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  
  // MFA
  const [showDisableMFA, setShowDisableMFA] = useState(false);

  useEffect(() => {
    loadUserData();
    loadActivityLogs();
    loadSessions();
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

  const loadActivityLogs = async () => {
    try {
      setLoadingLogs(true);
      const response = await profileAPI.getActivityLogs(50);
      setActivityLogs(response.data.logs);
    } catch (error) {
      console.error('Failed to load activity logs:', error);
    } finally {
      setLoadingLogs(false);
    }
  };

  const loadSessions = async () => {
    try {
      setLoadingSessions(true);
      const response = await profileAPI.getSessions();
      setSessions(response.data.sessions);
    } catch (error) {
      console.error('Failed to load sessions:', error);
    } finally {
      setLoadingSessions(false);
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

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setError('');
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    try {
      await profileAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      
      setSuccess('Password changed successfully. Other sessions have been logged out.');
      setShowPasswordModal(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      loadSessions(); // Refresh sessions
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to change password');
    }
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedImage(reader.result);
      setImagePreview(reader.result);
      setShowPictureModal(true);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadPicture = async () => {
    try {
      const response = await profileAPI.uploadPicture({ image: selectedImage });
      setUser(response.data.user);
      updateUser(response.data.user);
      setSuccess('Profile picture updated successfully');
      setShowPictureModal(false);
      setSelectedImage(null);
      setImagePreview(null);
    } catch (err) {
      setError('Failed to upload picture');
    }
  };

  const handleDeletePicture = async () => {
    try {
      const response = await profileAPI.deletePicture();
      setUser(response.data.user);
      updateUser(response.data.user);
      setSuccess('Profile picture deleted successfully');
    } catch (err) {
      setError('Failed to delete picture');
    }
  };

  const handleDeleteSession = async (sessionId) => {
    try {
      await profileAPI.deleteSession(sessionId);
      setSuccess('Session deleted successfully');
      loadSessions();
    } catch (err) {
      setError('Failed to delete session');
    }
  };

  const handleDeleteAllSessions = async () => {
    try {
      const response = await profileAPI.deleteAllSessions();
      setSuccess(response.data.message);
      loadSessions();
    } catch (err) {
      setError('Failed to delete sessions');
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

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getActionLabel = (action) => {
    const labels = {
      'login_success': 'Login',
      'account_created': 'Account Created',
      'password_changed': 'Password Changed',
      'password_change_failed': 'Password Change Failed',
      'profile_picture_updated': 'Profile Picture Updated',
      'profile_picture_deleted': 'Profile Picture Deleted',
      'session_deleted': 'Session Deleted',
      'all_sessions_deleted': 'All Sessions Deleted',
      'mfa_enabled': 'MFA Enabled',
      'mfa_disabled': 'MFA Disabled'
    };
    return labels[action] || action;
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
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

      <Tabs>
        <TabList aria-label="Profile tabs">
          <Tab>Account</Tab>
          <Tab>Security</Tab>
          <Tab>Activity</Tab>
          <Tab>Sessions</Tab>
        </TabList>
        <TabPanels>
          {/* Account Tab */}
          <TabPanel>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem', marginTop: '2rem' }}>
              {/* Profile Picture */}
              <Tile>
                <h3 style={{ marginBottom: '1.5rem' }}>
                  <Camera size={24} style={{ marginRight: '0.5rem' }} />
                  Profile Picture
                </h3>
                <div style={{ textAlign: 'center' }}>
                  {user.profilePicture ? (
                    <img 
                      src={user.profilePicture} 
                      alt="Profile" 
                      style={{ 
                        width: '150px', 
                        height: '150px', 
                        borderRadius: '50%', 
                        objectFit: 'cover',
                        marginBottom: '1rem'
                      }} 
                    />
                  ) : (
                    <div style={{
                      width: '150px',
                      height: '150px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #0f62fe 0%, #8a3ffc 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '3rem',
                      color: 'white',
                      margin: '0 auto 1rem'
                    }}>
                      {getInitials(user.name)}
                    </div>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label htmlFor="file-upload">
                      <Button size="sm" as="span" style={{ cursor: 'pointer' }}>
                        Upload Picture
                      </Button>
                      <input
                        id="file-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        style={{ display: 'none' }}
                      />
                    </label>
                    {user.profilePicture && (
                      <Button 
                        size="sm" 
                        kind="danger--tertiary"
                        onClick={handleDeletePicture}
                        renderIcon={TrashCan}
                      >
                        Delete Picture
                      </Button>
                    )}
                  </div>
                </div>
              </Tile>

              {/* Account Information */}
              <Tile>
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
                    <div style={{ marginBottom: '1rem' }}>
                      <p style={{ color: '#c6c6c6', fontSize: '0.875rem' }}>Account Created</p>
                      <p>{formatDate(user.createdAt)}</p>
                    </div>
                    <Button size="sm" onClick={() => setEditMode(true)}>
                      Edit Profile
                    </Button>
                  </>
                )}
              </Tile>
            </div>
          </TabPanel>

          {/* Security Tab */}
          <TabPanel>
            <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {/* Password */}
              <Tile>
                <h3 style={{ marginBottom: '1.5rem' }}>
                  <Password size={24} style={{ marginRight: '0.5rem' }} />
                  Password
                </h3>
                <p style={{ color: '#c6c6c6', marginBottom: '1rem' }}>
                  Change your password regularly to keep your account secure
                </p>
                <Button 
                  size="sm" 
                  onClick={() => setShowPasswordModal(true)}
                  renderIcon={Password}
                >
                  Change Password
                </Button>
              </Tile>

              {/* MFA */}
              <Tile>
                <h3 style={{ marginBottom: '1.5rem' }}>
                  <Locked size={24} style={{ marginRight: '0.5rem' }} />
                  Multi-Factor Authentication
                </h3>
                
                <div style={{ marginBottom: '1.5rem' }}>
                  <p style={{ color: '#c6c6c6', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                    Status
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {user.mfaEnabled ? (
                      <>
                        <Tag type="green">
                          <CheckmarkFilled size={16} /> Enabled ({user.mfaMethod?.toUpperCase()})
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
              </Tile>
            </div>
          </TabPanel>

          {/* Activity Tab */}
          <TabPanel>
            <Tile style={{ marginTop: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem' }}>
                <Activity size={24} style={{ marginRight: '0.5rem' }} />
                Recent Activity
              </h3>
              
              {loadingLogs ? (
                <p>Loading activity logs...</p>
              ) : activityLogs.length === 0 ? (
                <p style={{ color: '#c6c6c6' }}>No activity logs yet</p>
              ) : (
                <DataTable
                  rows={activityLogs.map(log => ({
                    id: log.id,
                    action: getActionLabel(log.action),
                    timestamp: formatDate(log.timestamp),
                    ip: log.ip,
                    device: log.userAgent.includes('Mobile') ? 'Mobile' : 'Desktop'
                  }))}
                  headers={[
                    { key: 'action', header: 'Action' },
                    { key: 'timestamp', header: 'Date & Time' },
                    { key: 'ip', header: 'IP Address' },
                    { key: 'device', header: 'Device' }
                  ]}
                >
                  {({ rows, headers, getTableProps, getHeaderProps, getRowProps }) => (
                    <TableContainer>
                      <Table {...getTableProps()}>
                        <TableHead>
                          <TableRow>
                            {headers.map(header => (
                              <TableHeader {...getHeaderProps({ header })}>
                                {header.header}
                              </TableHeader>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {rows.map(row => (
                            <TableRow {...getRowProps({ row })}>
                              {row.cells.map(cell => (
                                <TableCell key={cell.id}>{cell.value}</TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </DataTable>
              )}
            </Tile>
          </TabPanel>

          {/* Sessions Tab */}
          <TabPanel>
            <Tile style={{ marginTop: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3>
                  <Devices size={24} style={{ marginRight: '0.5rem' }} />
                  Active Sessions
                </h3>
                {sessions.length > 1 && (
                  <Button 
                    size="sm" 
                    kind="danger--tertiary"
                    onClick={handleDeleteAllSessions}
                    renderIcon={Logout}
                  >
                    Logout All Other Devices
                  </Button>
                )}
              </div>
              
              {loadingSessions ? (
                <p>Loading sessions...</p>
              ) : sessions.length === 0 ? (
                <p style={{ color: '#c6c6c6' }}>No active sessions</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {sessions.map(session => (
                    <Tile key={session.id} style={{ background: session.isCurrent ? '#1e1e1e' : '#262626' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                            <h4>{session.device.browser} on {session.device.os}</h4>
                            {session.isCurrent && (
                              <Tag type="green" size="sm">Current</Tag>
                            )}
                          </div>
                          <p style={{ color: '#c6c6c6', fontSize: '0.875rem' }}>
                            IP: {session.ip}
                          </p>
                          <p style={{ color: '#c6c6c6', fontSize: '0.875rem' }}>
                            Last active: {formatDate(session.lastActive)}
                          </p>
                          <p style={{ color: '#c6c6c6', fontSize: '0.875rem' }}>
                            Created: {formatDate(session.createdAt)}
                          </p>
                        </div>
                        {!session.isCurrent && (
                          <Button
                            size="sm"
                            kind="danger--ghost"
                            onClick={() => handleDeleteSession(session.id)}
                            renderIcon={TrashCan}
                          >
                            Logout
                          </Button>
                        )}
                      </div>
                    </Tile>
                  ))}
                </div>
              )}
            </Tile>
          </TabPanel>
        </TabPanels>
      </Tabs>

      {/* Password Change Modal */}
      <Modal
        open={showPasswordModal}
        modalHeading="Change Password"
        primaryButtonText="Change Password"
        secondaryButtonText="Cancel"
        onRequestClose={() => {
          setShowPasswordModal(false);
          setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        }}
        onRequestSubmit={handlePasswordChange}
      >
        <Form>
          <div style={{ marginBottom: '1rem' }}>
            <PasswordInput
              id="current-password"
              labelText="Current Password"
              value={passwordData.currentPassword}
              onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
            />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <PasswordInput
              id="new-password"
              labelText="New Password"
              value={passwordData.newPassword}
              onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
            />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <PasswordInput
              id="confirm-password"
              labelText="Confirm New Password"
              value={passwordData.confirmPassword}
              onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
            />
          </div>
          <p style={{ color: '#c6c6c6', fontSize: '0.875rem' }}>
            Password must be at least 8 characters long
          </p>
        </Form>
      </Modal>

      {/* Profile Picture Modal */}
      <Modal
        open={showPictureModal}
        modalHeading="Upload Profile Picture"
        primaryButtonText="Upload"
        secondaryButtonText="Cancel"
        onRequestClose={() => {
          setShowPictureModal(false);
          setSelectedImage(null);
          setImagePreview(null);
        }}
        onRequestSubmit={handleUploadPicture}
      >
        {imagePreview && (
          <div style={{ textAlign: 'center' }}>
            <img 
              src={imagePreview} 
              alt="Preview" 
              style={{ 
                maxWidth: '100%', 
                maxHeight: '400px',
                borderRadius: '8px'
              }} 
            />
          </div>
        )}
      </Modal>

      {/* Disable MFA Modal */}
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

export default ProfileEnhanced;
