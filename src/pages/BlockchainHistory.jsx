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
  Tile,
  Button
} from '@carbon/react';
import { Blockchain, CheckmarkFilled } from '@carbon/icons-react';
import { blockchainAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';

function BlockchainHistory() {
  const { user } = useAuthStore();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const response = await blockchainAPI.getHistory(user.id);
      setHistory(response.data.history);
    } catch (error) {
      console.error('Failed to load blockchain history:', error);
    } finally {
      setLoading(false);
    }
  };

  const recordEvent = async () => {
    try {
      await blockchainAPI.record({
        eventType: 'login',
        metadata: {
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent
        }
      });
      loadHistory();
    } catch (error) {
      console.error('Failed to record event:', error);
    }
  };

  const headers = [
    { key: 'blockNumber', header: 'Block #' },
    { key: 'eventType', header: 'Event Type' },
    { key: 'hash', header: 'Hash' },
    { key: 'recordedAt', header: 'Timestamp' },
    { key: 'verified', header: 'Status' }
  ];

  const rows = history.map(record => ({
    id: record.id,
    blockNumber: record.blockNumber,
    eventType: record.eventType,
    hash: `${record.hash.substring(0, 16)}...`,
    recordedAt: new Date(record.recordedAt).toLocaleString(),
    verified: true
  }));

  return (
    <div>
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>
            <Blockchain size={32} style={{ marginRight: '0.5rem' }} />
            Blockchain Identity History
          </h1>
          <p style={{ color: '#c6c6c6' }}>
            Immutable record of your identity events
          </p>
        </div>
        <Button onClick={recordEvent}>
          Record New Event
        </Button>
      </div>

      <Tile>
        {loading ? (
          <p>Loading blockchain history...</p>
        ) : history.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem' }}>
            <Blockchain size={64} style={{ marginBottom: '1rem', opacity: 0.5 }} />
            <p style={{ color: '#c6c6c6' }}>No blockchain records yet</p>
            <Button size="sm" style={{ marginTop: '1rem' }} onClick={recordEvent}>
              Record Your First Event
            </Button>
          </div>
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
                          {cell.info.header === 'eventType' ? (
                            <Tag type="blue" style={{ textTransform: 'capitalize' }}>
                              {cell.value}
                            </Tag>
                          ) : cell.info.header === 'verified' ? (
                            <Tag type="green">
                              <CheckmarkFilled size={16} /> Verified
                            </Tag>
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

export default BlockchainHistory;
