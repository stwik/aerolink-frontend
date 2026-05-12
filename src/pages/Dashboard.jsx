import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={styles.page}>
      <div style={styles.hero}>
        <h1 style={styles.heroTitle}>Welcome back, {user?.fullName}! ✈</h1>
        <p style={styles.heroSubtitle}>Where would you like to fly today?</p>
        <button style={styles.searchBtn} onClick={() => navigate('/search')}>
          Search Flights
        </button>
      </div>

      <div style={styles.cardsRow}>
        <div style={styles.card} onClick={() => navigate('/search')}>
          <div style={styles.cardIcon}>🔍</div>
          <h3 style={styles.cardTitle}>Search Flights</h3>
          <p style={styles.cardText}>Find flights by source, destination and date</p>
        </div>

        <div style={styles.card} onClick={() => navigate('/my-bookings')}>
          <div style={styles.cardIcon}>🎫</div>
          <h3 style={styles.cardTitle}>My Bookings</h3>
          <p style={styles.cardText}>View and manage your flight bookings</p>
        </div>

        <div style={styles.card} onClick={() => navigate('/search')}>
          <div style={styles.cardIcon}>💺</div>
          <h3 style={styles.cardTitle}>Book a Seat</h3>
          <p style={styles.cardText}>Select your preferred seat and book instantly</p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#f0f2f5',
  },
  hero: {
    backgroundColor: '#1a1a2e',
    color: 'white',
    padding: '4rem 2rem',
    textAlign: 'center',
  },
  heroTitle: {
    fontSize: '2rem',
    marginBottom: '0.5rem',
  },
  heroSubtitle: {
    fontSize: '1.1rem',
    color: '#a0a0b0',
    marginBottom: '2rem',
  },
  searchBtn: {
    backgroundColor: '#e63946',
    color: 'white',
    border: 'none',
    padding: '0.8rem 2.5rem',
    borderRadius: '30px',
    fontSize: '1rem',
    cursor: 'pointer',
  },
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
    transition: 'transform 0.2s',
  },
  cardIcon: {
    fontSize: '2.5rem',
    marginBottom: '1rem',
  },
  cardTitle: {
    color: '#1a1a2e',
    marginBottom: '0.5rem',
  },
  cardText: {
    color: '#666',
    fontSize: '0.9rem',
  },
};