import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';

export default function Payment() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const bookings = state?.bookings || [];
  const flight = state?.flight;
  const totalPrice = state?.totalPrice;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paid, setPaid] = useState(false);
  const [paymentResults, setPaymentResults] = useState([]);

  if (!bookings.length) {
    navigate('/search');
    return null;
  }

  const handlePayment = async () => {
    setLoading(true);
    setError('');
    try {
      const paymentPromises = bookings.map(booking =>
        axiosInstance.post('http://localhost:8083/api/payments/process', {
          bookingId: booking.id,
          pnr: booking.pnr,
          amount: booking.totalPrice,
        })
      );

      const responses = await Promise.all(paymentPromises);
      setPaymentResults(responses.map(r => r.data));
      setPaid(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (paid) {
    return (
      <div style={styles.page}>
        <div style={styles.card}>
          <div style={styles.successIcon}>✅</div>
          <h2 style={styles.successTitle}>All Bookings Confirmed!</h2>
          <p style={styles.successText}>
            Confirmation emails sent to <strong>{bookings[0]?.passengerEmail}</strong>
          </p>

          <div style={styles.ticketsBox}>
            <h4 style={styles.ticketsTitle}>🎫 Your E-Tickets</h4>
            {bookings.map((booking, index) => (
              <div key={booking.id} style={styles.ticketItem}>
                <div style={styles.ticketHeader}>
                  <span style={styles.pnr}>PNR: {booking.pnr}</span>
                  <span style={styles.ticketPrice}>${booking.totalPrice}</span>
                </div>
                <div style={styles.ticketDetails}>
                  <span>Seat: {booking.seatNumber}</span>
                  <span>Class: {booking.seatClass?.replace('_', ' ')}</span>
                  <span>TXN: {paymentResults[index]?.transactionId}</span>
                </div>
              </div>
            ))}
          </div>

          <div style={styles.totalPaidBox}>
            <span>Total Paid</span>
            <span style={styles.totalPaidAmount}>${totalPrice}</span>
          </div>

          <div style={styles.flightInfo}>
            <div><span style={styles.infoLabel}>Flight</span><span>{flight?.flightNumber}</span></div>
            <div><span style={styles.infoLabel}>Route</span><span>{flight?.source} → {flight?.destination}</span></div>
            <div><span style={styles.infoLabel}>Date</span><span>{flight?.departureDate}</span></div>
            <div><span style={styles.infoLabel}>Passenger</span><span>{bookings[0]?.passengerName}</span></div>
          </div>

          <button style={styles.btn} onClick={() => navigate('/my-bookings')}>
            View My Bookings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Complete Payment</h2>

        <div style={styles.summaryBox}>
          <h4 style={styles.summaryTitle}>Booking Summary</h4>
          {bookings.map(booking => (
            <div key={booking.id} style={styles.bookingRow}>
              <div style={styles.bookingLeft}>
                <span style={styles.pnr}>{booking.pnr}</span>
                <span style={styles.seatInfo}>
                  Seat {booking.seatNumber} — {booking.seatClass?.replace('_', ' ')}
                </span>
              </div>
              <span style={styles.bookingPrice}>${booking.totalPrice}</span>
            </div>
          ))}
        </div>

        <div style={styles.flightInfoBox}>
          <span>{flight?.source} → {flight?.destination}</span>
          <span>{flight?.departureDate}</span>
          <span>{flight?.departureTime}</span>
        </div>

        <div style={styles.amountBox}>
          <span style={styles.amountLabel}>
            Total Amount ({bookings.length} seat{bookings.length > 1 ? 's' : ''})
          </span>
          <span style={styles.amountValue}>${totalPrice}</span>
        </div>

        <div style={styles.mockCard}>
          <h4 style={styles.mockCardTitle}>💳 Card Details (Mock)</h4>
          <input style={styles.input} placeholder="Card Number: 4111 1111 1111 1111" disabled />
          <div style={styles.cardRow}>
            <input style={styles.input} placeholder="MM/YY: 12/26" disabled />
            <input style={styles.input} placeholder="CVV: 123" disabled />
          </div>
          <p style={styles.mockNote}>* This is a mock payment — no real card needed</p>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <button style={styles.payBtn} onClick={handlePayment} disabled={loading}>
          {loading ? 'Processing Payment...' : `Pay $${totalPrice}`}
        </button>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', backgroundColor: '#f0f2f5', padding: '2rem' },
  card: { backgroundColor: 'white', borderRadius: '12px', padding: '2rem', maxWidth: '550px', margin: '0 auto', boxShadow: '0 4px 15px rgba(0,0,0,0.08)' },
  title: { color: '#1a1a2e', marginBottom: '1.5rem' },
  summaryBox: { backgroundColor: '#f8f9fa', borderRadius: '8px', padding: '1.2rem', marginBottom: '1rem' },
  summaryTitle: { color: '#1a1a2e', marginBottom: '1rem', fontSize: '0.95rem' },
  bookingRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0', borderBottom: '1px solid #eee' },
  bookingLeft: { display: 'flex', flexDirection: 'column', gap: '0.2rem' },
  pnr: { fontWeight: 'bold', color: '#1a1a2e', fontSize: '0.95rem' },
  seatInfo: { color: '#666', fontSize: '0.82rem' },
  bookingPrice: { fontWeight: 'bold', color: '#e63946' },
  flightInfoBox: { display: 'flex', gap: '1.5rem', backgroundColor: '#f0f7ff', padding: '0.8rem 1rem', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem', color: '#333' },
  amountBox: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1a1a2e', color: 'white', padding: '1rem 1.5rem', borderRadius: '8px', marginBottom: '1.5rem' },
  amountLabel: { fontSize: '1rem' },
  amountValue: { fontSize: '1.5rem', fontWeight: 'bold' },
  mockCard: { backgroundColor: '#f8f9fa', borderRadius: '8px', padding: '1.2rem', marginBottom: '1.5rem' },
  mockCardTitle: { color: '#1a1a2e', marginBottom: '1rem', fontSize: '0.95rem' },
  input: { width: '100%', padding: '0.7rem', border: '1px solid #ddd', borderRadius: '6px', fontSize: '0.9rem', boxSizing: 'border-box', marginBottom: '0.7rem', backgroundColor: '#eee' },
  cardRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.7rem' },
  mockNote: { color: '#999', fontSize: '0.8rem', textAlign: 'center' },
  error: { backgroundColor: '#ffe0e0', color: '#e63946', padding: '0.7rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.9rem' },
  payBtn: { width: '100%', padding: '0.9rem', backgroundColor: '#e63946', color: 'white', border: 'none', borderRadius: '6px', fontSize: '1rem', cursor: 'pointer', fontWeight: 'bold' },
  successIcon: { fontSize: '4rem', textAlign: 'center', marginBottom: '1rem' },
  successTitle: { textAlign: 'center', color: '#2d6a4f', marginBottom: '0.5rem' },
  successText: { textAlign: 'center', color: '#666', marginBottom: '1.5rem', fontSize: '0.95rem' },
  ticketsBox: { backgroundColor: '#f8f9fa', borderRadius: '8px', padding: '1.2rem', marginBottom: '1rem' },
  ticketsTitle: { color: '#1a1a2e', marginBottom: '1rem' },
  ticketItem: { backgroundColor: 'white', borderRadius: '6px', padding: '0.8rem', marginBottom: '0.7rem', border: '1px solid #eee' },
  ticketHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' },
  ticketPrice: { fontWeight: 'bold', color: '#e63946' },
  ticketDetails: { display: 'flex', gap: '1rem', fontSize: '0.82rem', color: '#666' },
  totalPaidBox: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1a1a2e', color: 'white', padding: '0.8rem 1.2rem', borderRadius: '8px', marginBottom: '1rem' },
  totalPaidAmount: { fontSize: '1.3rem', fontWeight: 'bold', color: '#a0c4ff' },
  flightInfo: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.7rem', backgroundColor: '#f8f9fa', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' },
  infoLabel: { display: 'block', color: '#666', fontSize: '0.8rem', marginBottom: '0.2rem' },
  btn: { width: '100%', padding: '0.9rem', backgroundColor: '#1a1a2e', color: 'white', border: 'none', borderRadius: '6px', fontSize: '1rem', cursor: 'pointer' },
};