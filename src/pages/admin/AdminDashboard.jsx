import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>Admin Dashboard</h1>
        <p style={styles.subtitle}>Welcome, {user?.fullName} — AeroLink Control Center</p>
      </div>

      <div style={styles.cardsRow}>
        <div style={styles.card} onClick={() => navigate('/admin/flights')}>
          <div style={styles.cardIcon}>✈</div>
          <h3 style={styles.cardTitle}>Manage Flights</h3>
          <p style={styles.cardText}>Add, update or delete flights</p>
          <button style={styles.cardBtn}>Go →</button>
        </div>

        <div style={styles.card} onClick={() => navigate('/search')}>
          <div style={styles.cardIcon}>🔍</div>
          <h3 style={styles.cardTitle}>Search Flights</h3>
          <p style={styles.cardText}>Search and view all flights</p>
          <button style={styles.cardBtn}>Go →</button>
        </div>

        <div style={styles.card} onClick={() => navigate('/my-bookings')}>
          <div style={styles.cardIcon}>🎫</div>
          <h3 style={styles.cardTitle}>View Bookings</h3>
          <p style={styles.cardText}>View all booking records</p>
          <button style={styles.cardBtn}>Go →</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', backgroundColor: '#f0f2f5' },
  header: {
    backgroundColor: '#1a1a2e',
    color: 'white',
    padding: '3rem 2rem',
    textAlign: 'center',
  },
  title: { fontSize: '2rem', marginBottom: '0.5rem' },
  subtitle: { color: '#a0a0b0', fontSize: '1rem' },
  cardsRow: {
    display: 'flex',
    justifyContent: 'center',
    gap: '1.5rem',
    padding: '3rem 2rem',
    flexWrap: 'wrap',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: '2rem',
    width: '250px',
    textAlign: 'center',
    boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
    cursor: 'pointer',
  },
  cardIcon: { fontSize: '2.5rem', marginBottom: '1rem' },
  cardTitle: { color: '#1a1a2e', marginBottom: '0.5rem' },
  cardText: { color: '#666', fontSize: '0.9rem', marginBottom: '1.5rem' },
  cardBtn: {
    backgroundColor: '#1a1a2e',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1.5rem',
    borderRadius: '6px',
    cursor: 'pointer',
  },
};