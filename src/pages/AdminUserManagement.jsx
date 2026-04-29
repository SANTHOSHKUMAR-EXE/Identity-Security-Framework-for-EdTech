import React, { useState, useEffect } from 'react';
import {
  DataTable,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
  Button,
  Modal,
  TextInput,
  Select,
  SelectItem,
  InlineNotification,
  Stack,
  Tag,
  PasswordInput
} from '@carbon/react';
import { Add, Edit, TrashCan } from '@carbon/icons-react';
import api from '../services/api';

export default function AdminUserManagement() {
  const [users, setUsers] = useState([]);
  const [pendingTeachers, setPendingTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student'
  });

  const headers = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    { key: 'role', header: 'Role' },
    { key: 'status', header: 'Status' },
    { key: 'createdAt', header: 'Created' },
    { key: 'actions', header: 'Actions' }
  ];

  useEffect(() => {
    fetchUsers();
    fetchPendingTeachers();
  }, []);

  const fetchUsers = async () => {
    try {
      console.log('Fetching users...');
      const response = await api.get('/users');
      console.log('Users response:', response.data);
      setUsers(response.data.users);
    } catch (err) {
      console.error('Failed to load users:', err);
      setError('Failed to load users: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingTeachers = async () => {
    try {
      const response = await api.get('/users/pending/teachers');
      setPendingTeachers(response.data.teachers);
    } catch (err) {
      console.error('Failed to load pending teachers:', err);
    }
  };

  const handleApproveTeacher = async (userId) => {
    try {
      await api.post(`/users/${userId}/approve`);
      setSuccess('Teacher approved successfully!');
      fetchUsers();
      fetchPendingTeachers();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to approve teacher');
    }
  };

  const handleCreate = () => {
    setEditingUser(null);
    setFormData({ name: '', email: '', password: '', role: 'student' });
    setModalOpen(true);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({ name: user.name, email: user.email, password: '', role: user.role });
    setModalOpen(true);
  };

  const handleDelete = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    try {
      await api.delete(`/users/${userId}`);
      setSuccess('User deleted successfully');
      fetchUsers();
    } catch (err) {
      setError('Failed to delete user');
    }
  };

  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    try {
      if (editingUser) {
        await api.put(`/users/${editingUser.id}`, formData);
        setSuccess('User updated successfully');
      } else {
        await api.post('/auth/register', formData);
        setSuccess('User created successfully');
      }
      setModalOpen(false);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'red';
      case 'teacher': return 'purple';
      case 'student': return 'blue';
      default: return 'gray';
    }
  };

  const rows = users.map(user => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: <Tag type={getRoleColor(user.role)}>{user.role}</Tag>,
    status: user.role === 'teacher' ? (
      user.approved ? (
        <Tag type="green">Approved</Tag>
      ) : (
        <Tag type="yellow">Pending</Tag>
      )
    ) : (
      <span style={{ color: '#8d8d8d' }}>-</span>
    ),
    createdAt: new Date(user.createdAt).toLocaleDateString(),
    actions: (
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <Button
          kind="ghost"
          size="sm"
          renderIcon={Edit}
          iconDescription="Edit"
          hasIconOnly
          onClick={() => handleEdit(user)}
        />
        <Button
          kind="danger--ghost"
          size="sm"
          renderIcon={TrashCan}
          iconDescription="Delete"
          hasIconOnly
          onClick={() => handleDelete(user.id)}
        />
      </div>
    )
  }));

  if (loading) {
    return <div style={{ padding: '2rem', color: 'white' }}>Loading...</div>;
  }

  if (error && users.length === 0) {
    return (
      <div style={{ padding: '2rem', color: 'white' }}>
        <h2>Error Loading Users</h2>
        <p>{error}</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', minHeight: '100vh', backgroundColor: '#161616' }}>
      <Stack gap={6}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>User Management</h2>
          <Button renderIcon={Add} onClick={handleCreate}>
            Create User
          </Button>
        </div>

        {error && (
          <InlineNotification
            kind="error"
            title="Error"
            subtitle={error}
            onCloseButtonClick={() => setError('')}
          />
        )}

        {success && (
          <InlineNotification
            kind="success"
            title="Success"
            subtitle={success}
            onCloseButtonClick={() => setSuccess('')}
          />
        )}

        {/* Pending Teachers Section */}
        {pendingTeachers.length > 0 && (
          <div style={{ 
            padding: '1.5rem', 
            backgroundColor: '#393939', 
            borderRadius: '4px',
            border: '1px solid #525252'
          }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Tag type="yellow">{pendingTeachers.length}</Tag>
              <span>Teacher Accounts Awaiting Approval</span>
            </h3>
            <Stack gap={4}>
              {pendingTeachers.map(teacher => (
                <div 
                  key={teacher.id} 
                  style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    padding: '1rem',
                    backgroundColor: '#262626',
                    borderRadius: '4px'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>{teacher.name}</div>
                    <div style={{ color: '#c6c6c6', fontSize: '0.875rem' }}>{teacher.email}</div>
                    <div style={{ color: '#8d8d8d', fontSize: '0.75rem', marginTop: '0.25rem' }}>
                      Registered: {new Date(teacher.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <Button
                    kind="primary"
                    size="sm"
                    onClick={() => handleApproveTeacher(teacher.id)}
                  >
                    Approve Teacher
                  </Button>
                </div>
              ))}
            </Stack>
          </div>
        )}

        <DataTable rows={rows} headers={headers}>
          {({ rows, headers, getTableProps, getHeaderProps, getRowProps }) => (
            <TableContainer>
              <Table {...getTableProps()}>
                <TableHead>
                  <TableRow>
                    {headers.map(header => (
                      <TableHeader {...getHeaderProps({ header })} key={header.key}>
                        {header.header}
                      </TableHeader>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {rows.map(row => (
                    <TableRow {...getRowProps({ row })} key={row.id}>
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

        <Modal
          open={modalOpen}
          modalHeading={editingUser ? 'Edit User' : 'Create User'}
          primaryButtonText={editingUser ? 'Update' : 'Create'}
          secondaryButtonText="Cancel"
          onRequestClose={() => setModalOpen(false)}
          onRequestSubmit={handleSubmit}
        >
          <Stack gap={5}>
            <TextInput
              id="name"
              labelText="Full Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />

            <TextInput
              id="email"
              labelText="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              disabled={!!editingUser}
            />

            {!editingUser && (
              <PasswordInput
                id="password"
                labelText="Password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            )}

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
          </Stack>
        </Modal>
      </Stack>
    </div>
  );
}
