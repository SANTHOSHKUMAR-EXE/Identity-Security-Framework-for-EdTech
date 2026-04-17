import React from 'react';

export default function TestLogin() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      padding: '2rem'
    }}>
      <div style={{
        background: '#161616',
        padding: '3rem',
        borderRadius: '8px',
        color: 'white',
        textAlign: 'center'
      }}>
        <h1 style={{ color: '#4facfe' }}>✅ React is Working!</h1>
        <p>If you see this, React is loading correctly.</p>
        <p>The issue is with the login component imports.</p>
      </div>
    </div>
  );
}
