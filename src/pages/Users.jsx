import React, { useEffect, useState } from 'react';
import {
  DataTable,
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
  Tag,
  Tile
} from '@carbon/react';
import { UserMultiple, CheckmarkFilled, WarningAlt } from '@carbon/icons-react';
import { userAPI } from '../services/api';

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const response = await userAPI.getAll();
      setUsers(response.data.users);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  const headers = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    { key: 'role', header: 'Role' },
    { key: 'mfaEnabled', header: 'MFA Status' },
    { key: 'createdAt', header: 'Created' }
  ];

  const rows = users.map(user => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    mfaEnabled: user.mfaEnabled,
    createdAt: new Date(user.createdAt).toLocaleDateString()
  }));

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
          <UserMultiple size={32} style={{ marginRight: '0.5rem' }} />
          User Management
        </h1>
        <p style={{ color: '#c6c6c6' }}>
          View and manage all users in the system
        </p>
      </div>

      <Tile>
        {loading ? (
          <p>Loading users...</p>
        ) : (
          <DataTable rows={rows} headers={headers}>
            {({ rows, headers, getTableProps, getHeaderProps, getRowProps }) => (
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
                        <TableCell key={cell.id}>
                          {cell.info.header === 'role' ? (
                            <Tag type="blue" style={{ textTransform: 'capitalize' }}>
                              {cell.value}
                            </Tag>
                          ) : cell.info.header === 'mfaEnabled' ? (
                            cell.value ? (
                              <Tag type="green">
                                <CheckmarkFilled size={16} /> Enabled
                              </Tag>
                            ) : (
                              <Tag type="red">
                                <WarningAlt size={16} /> Disabled
                              </Tag>
                            )
                          ) : (
                            cell.value
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </DataTable>
        )}
      </Tile>
    </div>
  );
}

export default Users;
