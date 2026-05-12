import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>
        <Link to="/" style={styles.brandLink}>
          ✈ AeroLink
        </Link>
        <span style={styles.tagline}>Connecting Destinations Seamlessly</span>
      </div>

      <div style={styles.links}>
        {user ? (
          <>
            <Link to="/dashboard" style={styles.link}>Home</Link>
            <Link to="/search" style={styles.link}>Search Flights</Link>
            <Link to="/my-bookings" style={styles.link}>My Bookings</Link>
            {user.role === 'ADMIN' && (
              <Link to="/admin" style={styles.link}>Admin</Link>
            )}
            <span style={styles.userName}>Hi, {user.fullName}</span>
            <button onClick={handleLogout} style={styles.logoutBtn}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={styles.link}>Login</Link>
            <Link to="/register" style={styles.link}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 2rem',
    backgroundColor: '#1a1a2e',
    color: 'white',
    boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
  },
  brand: {
    display: 'flex',
    flexDirection: 'column',
  },
  brandLink: {
    color: 'white',
    textDecoration: 'none',
    fontSize: '1.5rem',
    fontWeight: 'bold',
  },
  tagline: {
    fontSize: '0.7rem',
    color: '#a0a0b0',
    marginTop: '2px',
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
  },
  link: {
    color: 'white',
    textDecoration: 'none',
    fontSize: '0.95rem',
  },
  userName: {
    color: '#a0c4ff',
    fontSize: '0.9rem',
  },
  logoutBtn: {
    backgroundColor: '#e63946',
    color: 'white',
    border: 'none',
    padding: '0.4rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
};