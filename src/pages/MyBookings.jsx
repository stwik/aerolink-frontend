import { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const { data } = await axiosInstance.get(
        'http://localhost:8083/api/bookings/my-bookings'
      );
      setBookings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setCancellingId(id);
    try {
      await axiosInstance.patch(`http://localhost:8083/api/bookings/cancel/${id}`);
      fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Cancellation failed.');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading bookings...</div>;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h2 style={styles.title}>My Bookings</h2>

        {bookings.length === 0 ? (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>🎫</div>
            <p>No bookings found. Search for flights to get started!</p>
          </div>
        ) : (
          bookings.map((booking) => (
            <div key={booking.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <div>
                  <span style={styles.pnr}>PNR: {booking.pnr}</span>
                  <span style={{
                    ...styles.statusBadge,
                    backgroundColor: booking.status === 'CONFIRMED' ? '#e0f5e9' : '#ffe0e0',
                    color: booking.status === 'CONFIRMED' ? '#2d6a4f' : '#e63946',
                  }}>
                    {booking.status}
                  </span>
                </div>
                <span style={styles.price}>${booking.totalPrice}</span>
              </div>

              <div style={styles.cardBody}>
                <div style={styles.infoGrid}>
                  <div>
                    <span style={styles.infoLabel}>Passenger</span>
                    <span style={styles.infoValue}>{booking.passengerName}</span>
                  </div>
                  <div>
                    <span style={styles.infoLabel}>Seat</span>
                    <span style={styles.infoValue}>{booking.seatNumber}</span>
                  </div>
                  <div>
                    <span style={styles.infoLabel}>Flight</span>
                    <span style={styles.infoValue}>#{booking.flightId}</span>
                  </div>
                  <div>
                    <span style={styles.infoLabel}>Booked At</span>
                    <span style={styles.infoValue}>
                      {new Date(booking.bookedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div>
                    <span style={styles.infoLabel}>Phone</span>
                    <span style={styles.infoValue}>{booking.passengerPhone}</span>
                  </div>
                  <div>
                    <span style={styles.infoLabel}>Email</span>
                    <span style={styles.infoValue}>{booking.passengerEmail}</span>
                  </div>
                </div>
              </div>

              {booking.status === 'CONFIRMED' && (
                <div style={styles.cardFooter}>
                  <button
                    style={styles.cancelBtn}
                    onClick={() => handleCancel(booking.id)}
                    disabled={cancellingId === booking.id}
                  >
                    {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', backgroundColor: '#f0f2f5', padding: '2rem' },
  container: { maxWidth: '700px', margin: '0 auto' },
  title: { color: '#1a1a2e', marginBottom: '1.5rem' },
  empty: { backgroundColor: 'white', borderRadius: '12px', padding: '3rem', textAlign: 'center', boxShadow: '0 4px 15px rgba(0,0,0,0.08)' },
  emptyIcon: { fontSize: '3rem', marginBottom: '1rem' },
  card: { backgroundColor: 'white', borderRadius: '12px', marginBottom: '1.5rem', boxShadow: '0 4px 15px rgba(0,0,0,0.08)', overflow: 'hidden' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', backgroundColor: '#f8f9fa', borderBottom: '1px solid #eee' },
  pnr: { fontWeight: 'bold', color: '#1a1a2e', fontSize: '1rem', marginRight: '1rem' },
  statusBadge: { padding: '0.2rem 0.8rem', borderRadius: '12px', fontSize: '0.8rem', fontWeight: '500' },
  price: { fontWeight: 'bold', color: '#e63946', fontSize: '1.2rem' },
  cardBody: { padding: '1.5rem' },
  infoGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  infoLabel: { display: 'block', color: '#666', fontSize: '0.8rem', marginBottom: '0.2rem' },
  infoValue: { color: '#1a1a2e', fontWeight: '500', fontSize: '0.95rem' },
  cardFooter: { padding: '1rem 1.5rem', borderTop: '1px solid #eee', textAlign: 'right' },
  cancelBtn: { backgroundColor: '#e63946', color: 'white', border: 'none', padding: '0.6rem 1.5rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.9rem' },
};