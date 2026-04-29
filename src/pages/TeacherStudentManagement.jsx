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
  InlineNotification,
  Stack,
  Tag,
  PasswordInput
} from '@carbon/react';
import { Add, Edit, TrashCan } from '@carbon/icons-react';
import api from '../services/api';

export default function TeacherStudentManagement() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const headers = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    { key: 'mfaEnabled', header: 'MFA Status' },
    { key: 'createdAt', header: 'Created' },
    { key: 'actions', header: 'Actions' }
  ];

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await api.get('/users');
      const allStudents = response.data.users.filter(u => u.role === 'student');
      setStudents(allStudents);
    } catch (err) {
      setError('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingStudent(null);
    setFormData({ name: '', email: '', password: '' });
    setModalOpen(true);
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setFormData({ name: student.name, email: student.email, password: '' });
    setModalOpen(true);
  };

  const handleDelete = async (studentId) => {
    if (!confirm('Are you sure you want to delete this student?')) return;

    try {
      await api.delete(`/users/${studentId}`);
      setSuccess('Student deleted successfully');
      fetchStudents();
    } catch (err) {
      setError('Failed to delete student');
    }
  };

  const handleSubmit = async () => {
    setError('');
    setSuccess('');

    try {
      if (editingStudent) {
        await api.put(`/users/${editingStudent.id}`, formData);
        setSuccess('Student updated successfully');
      } else {
        await api.post('/auth/register', { ...formData, role: 'student' });
        setSuccess('Student created successfully');
      }
      setModalOpen(false);
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    }
  };

  const rows = students.map(student => ({
    id: student.id,
    name: student.name,
    email: student.email,
    mfaEnabled: student.mfaEnabled ? (
      <Tag type="green">Enabled</Tag>
    ) : (
      <Tag type="gray">Disabled</Tag>
    ),
    createdAt: new Date(student.createdAt).toLocaleDateString(),
    actions: (
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <Button
          kind="ghost"
          size="sm"
          renderIcon={Edit}
          iconDescription="Edit"
          hasIconOnly
          onClick={() => handleEdit(student)}
        />
        <Button
          kind="danger--ghost"
          size="sm"
          renderIcon={TrashCan}
          iconDescription="Delete"
          hasIconOnly
          onClick={() => handleDelete(student.id)}
        />
      </div>
    )
  }));

  return (
    <div style={{ padding: '2rem' }}>
      <Stack gap={6}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>Student Management</h2>
          <Button renderIcon={Add} onClick={handleCreate}>
            Add Student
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
          modalHeading={editingStudent ? 'Edit Student' : 'Add Student'}
          primaryButtonText={editingStudent ? 'Update' : 'Add'}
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
              disabled={!!editingStudent}
            />

            {!editingStudent && (
              <PasswordInput
                id="password"
                labelText="Password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            )}
          </Stack>
        </Modal>
      </Stack>
    </div>
  );
}
