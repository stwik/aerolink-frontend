import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';

const CLASS_OPTIONS = [
  { value: 'ECONOMY', label: 'Economy', multiplier: 1.0, icon: '💺' },
  { value: 'BUSINESS', label: 'Business', multiplier: 1.5, icon: '🛋' },
  { value: 'FIRST_CLASS', label: 'First Class', multiplier: 2.5, icon: '👑' },
];

const WINDOW_FEE = 30;

export default function BookingForm() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const flight = state?.flight;
  const seats = state?.seats || [];

  const [formData, setFormData] = useState({
    passengerName: '',
    passengerPhone: '',
    passengerEmail: '',
    seatClass: 'ECONOMY',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!flight || seats.length === 0) {
    navigate('/search');
    return null;
  }

  const selectedClass = CLASS_OPTIONS.find(c => c.value === formData.seatClass);

  const calculateSeatPrice = (seat) => {
    const base = flight.price * selectedClass.multiplier;
    const windowFee = seat.seatType === 'WINDOW' ? WINDOW_FEE : 0;
    return (base + windowFee).toFixed(2);
  };

  const calculateTotalPrice = () => {
    return seats.reduce((total, seat) => {
      return total + parseFloat(calculateSeatPrice(seat));
    }, 0).toFixed(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Create one booking per seat
      const bookingPromises = seats.map(seat =>
        axiosInstance.post('http://localhost:8083/api/bookings/create', {
          flightId: flight.id,
          passengerName: formData.passengerName,
          passengerPhone: formData.passengerPhone,
          passengerEmail: formData.passengerEmail,
          seatNumber: seat.seatNumber,
          seatClass: formData.seatClass,
          totalPrice: parseFloat(calculateSeatPrice(seat)),
        })
      );

      const responses = await Promise.all(bookingPromises);
      const bookings = responses.map(r => r.data);

      navigate('/payment', {
        state: {
          bookings,
          flight,
          totalPrice: calculateTotalPrice(),
        }
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Passenger Details</h2>

        {/* Flight Summary */}
        <div style={styles.summaryBox}>
          <h4 style={styles.summaryTitle}>Flight Summary</h4>
          <div style={styles.summaryGrid}>
            <div><span style={styles.summaryLabel}>Flight</span><span>{flight.flightNumber}</span></div>
            <div><span style={styles.summaryLabel}>Route</span><span>{flight.source} → {flight.destination}</span></div>
            <div><span style={styles.summaryLabel}>Date</span><span>{flight.departureDate}</span></div>
            <div><span style={styles.summaryLabel}>Time</span><span>{flight.departureTime} → {flight.arrivalTime}</span></div>
          </div>
        </div>

        {/* Selected Seats */}
        <div style={styles.seatsBox}>
          <h4 style={styles.seatsTitle}>Selected Seats ({seats.length})</h4>
          <div style={styles.seatsList}>
            {seats.map(seat => (
              <div key={seat.id} style={styles.seatItem}>
                <span style={styles.seatBadge}>{seat.seatNumber}</span>
                <span style={styles.seatType}>{seat.seatType}</span>
                {seat.seatType === 'WINDOW' && (
                  <span style={styles.windowTag}>+$30 window</span>
                )}
                <span style={styles.seatPrice}>${calculateSeatPrice(seat)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Class Selection */}
        <div style={styles.classSection}>
          <h4 style={styles.classSectionTitle}>Select Class</h4>
          <div style={styles.classGrid}>
            {CLASS_OPTIONS.map((cls) => (
              <div
                key={cls.value}
                style={{
                  ...styles.classCard,
                  borderColor: formData.seatClass === cls.value ? '#1a1a2e' : '#ddd',
                  backgroundColor: formData.seatClass === cls.value ? '#1a1a2e' : 'white',
                  color: formData.seatClass === cls.value ? 'white' : '#1a1a2e',
                }}
                onClick={() => setFormData({ ...formData, seatClass: cls.value })}
              >
                <div style={styles.classIcon}>{cls.icon}</div>
                <div style={styles.className}>{cls.label}</div>
                <div style={{
                  ...styles.classMultiplier,
                  color: formData.seatClass === cls.value ? '#a0c4ff' : '#999',
                }}>
                  {cls.value === 'ECONOMY' ? 'Standard' : cls.value === 'BUSINESS' ? '1.5x price' : '2.5x price'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Price Breakdown */}
        <div style={styles.priceBreakdown}>
          <h4 style={styles.priceTitle}>Price Breakdown</h4>
          {seats.map(seat => (
            <div key={seat.id} style={styles.priceRow}>
              <span>Seat {seat.seatNumber} ({seat.seatType}) — {formData.seatClass.replace('_', ' ')}</span>
              <span>${calculateSeatPrice(seat)}</span>
            </div>
          ))}
          <div style={styles.priceTotalRow}>
            <span>Total ({seats.length} seat{seats.length > 1 ? 's' : ''})</span>
            <span style={styles.totalPrice}>${calculateTotalPrice()}</span>
          </div>
        </div>

        {/* Passenger Form */}
        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Full Name</label>
            <input
              style={styles.input}
              type="text"
              placeholder="John Doe"
              value={formData.passengerName}
              onChange={(e) => setFormData({ ...formData, passengerName: e.target.value })}
              required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Phone Number</label>
            <input
              style={styles.input}
              type="tel"
              placeholder="9999999999"
              value={formData.passengerPhone}
              onChange={(e) => setFormData({ ...formData, passengerPhone: e.target.value })}
              required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              style={styles.input}
              type="email"
              placeholder="you@email.com"
              value={formData.passengerEmail}
              onChange={(e) => setFormData({ ...formData, passengerEmail: e.target.value })}
              required
            />
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? 'Processing...' : `Proceed to Payment → $${calculateTotalPrice()}`}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', backgroundColor: '#f0f2f5', padding: '2rem' },
  card: { backgroundColor: 'white', borderRadius: '12px', padding: '2rem', maxWidth: '600px', margin: '0 auto', boxShadow: '0 4px 15px rgba(0,0,0,0.08)' },
  title: { color: '#1a1a2e', marginBottom: '1.5rem' },
  summaryBox: { backgroundColor: '#f8f9fa', borderRadius: '8px', padding: '1.2rem', marginBottom: '1.5rem' },
  summaryTitle: { color: '#1a1a2e', marginBottom: '1rem', fontSize: '0.95rem' },
  summaryGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.7rem' },
  summaryLabel: { display: 'block', color: '#666', fontSize: '0.8rem', marginBottom: '0.2rem' },
  seatsBox: { backgroundColor: '#f0f7ff', borderRadius: '8px', padding: '1.2rem', marginBottom: '1.5rem' },
  seatsTitle: { color: '#1a1a2e', marginBottom: '1rem', fontSize: '0.95rem' },
  seatsList: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  seatItem: { display: 'flex', alignItems: 'center', gap: '0.8rem', fontSize: '0.9rem' },
  seatBadge: { backgroundColor: '#1a1a2e', color: 'white', padding: '0.2rem 0.7rem', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '600' },
  seatType: { color: '#666' },
  windowTag: { backgroundColor: '#fff8e1', color: '#5d4037', padding: '0.2rem 0.6rem', borderRadius: '10px', fontSize: '0.75rem', border: '1px solid #ffd54f' },
  seatPrice: { marginLeft: 'auto', fontWeight: 'bold', color: '#1a1a2e' },
  classSection: { marginBottom: '1.5rem' },
  classSectionTitle: { color: '#1a1a2e', marginBottom: '1rem' },
  classGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' },
  classCard: { border: '2px solid #ddd', borderRadius: '10px', padding: '1rem', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s' },
  classIcon: { fontSize: '1.8rem', marginBottom: '0.5rem' },
  className: { fontWeight: '600', fontSize: '0.95rem', marginBottom: '0.3rem' },
  classMultiplier: { fontSize: '0.75rem' },
  priceBreakdown: { backgroundColor: '#f8f9fa', borderRadius: '8px', padding: '1rem', marginBottom: '1.5rem' },
  priceTitle: { color: '#1a1a2e', marginBottom: '0.8rem', fontSize: '0.95rem' },
  priceRow: { display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#555', marginBottom: '0.4rem' },
  priceTotalRow: { display: 'flex', justifyContent: 'space-between', fontSize: '1rem', fontWeight: 'bold', color: '#1a1a2e', borderTop: '1px solid #ddd', paddingTop: '0.7rem', marginTop: '0.5rem' },
  totalPrice: { color: '#e63946', fontSize: '1.2rem' },
  field: { marginBottom: '1.2rem' },
  label: { display: 'block', marginBottom: '0.4rem', color: '#333', fontWeight: '500', fontSize: '0.9rem' },
  input: { width: '100%', padding: '0.7rem', border: '1px solid #ddd', borderRadius: '6px', fontSize: '0.95rem', boxSizing: 'border-box' },
  error: { backgroundColor: '#ffe0e0', color: '#e63946', padding: '0.7rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.9rem' },
  btn: { width: '100%', padding: '0.9rem', backgroundColor: '#1a1a2e', color: 'white', border: 'none', borderRadius: '6px', fontSize: '1rem', cursor: 'pointer' },
};