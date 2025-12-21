import React from 'react';
import DonationPage from './Donation';
import Analysis from './Analysis';

export default function App(){
  const [page, setPage] = React.useState('home');
  return (
    <div style={{ fontFamily: 'system-ui, Arial', padding: 20 }}>
      <h1>Acasa — Donation Demo (ACT)</h1>
      <nav style={{ marginBottom: 16 }}>
        <button onClick={() => setPage('home')}>Home</button>
        <button onClick={() => setPage('donate')}>Donate</button>
        <button onClick={() => setPage('analysis')}>Analysis</button>
      </nav>
      {page === 'home' && (
        <div>
          <p>Acasa Crypto Token (ACT) is a non-financial donation receipt. It does not convey ownership, dividends, or voting rights.</p>
          <p>LLC: Valley View Real Estate LLC — will hold property. Nonprofit: ACASA Community Housing Foundation — intended recipient for donations.</p>
        </div>
      )}
      {page === 'donate' && <DonationPage />}
      {page === 'analysis' && <Analysis />}
    </div>
  );
}
