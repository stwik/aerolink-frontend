import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function SeatSelection() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const flight = state?.flight;

  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!flight) {
      navigate('/search');
      return;
    }
    fetchSeats();
  }, []);

  const fetchSeats = async () => {
    try {
      const { data } = await axios.get(
        `http://localhost:8083/api/seats/public/${flight.id}`
      );
      setSeats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getSeatColor = (seat) => {
    if (seat.status === 'BOOKED') return '#e63946';
    if (selectedSeats.find(s => s.id === seat.id)) return '#1a1a2e';
    if (seat.seatType === 'WINDOW') return '#a8dadc';
    if (seat.seatType === 'MIDDLE') return '#457b9d';
    return '#1d3557';
  };

  const handleSeatClick = (seat) => {
    if (seat.status === 'BOOKED') return;

    const isSelected = selectedSeats.find(s => s.id === seat.id);

    if (isSelected) {
      // Unselect seat
      setSelectedSeats(selectedSeats.filter(s => s.id !== seat.id));
    } else {
      // Max 6 seats at once
      if (selectedSeats.length >= 6) {
        alert('You can select a maximum of 6 seats at once.');
        return;
      }
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const handleProceed = () => {
    if (selectedSeats.length === 0) {
      alert('Please select at least one seat!');
      return;
    }
    navigate('/booking', { state: { flight, seats: selectedSeats } });
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading seats...</div>;

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Select Your Seat(s)</h2>

        <div style={styles.flightInfo}>
          <span>{flight?.source} → {flight?.destination}</span>
          <span>{flight?.departureDate}</span>
          <span>${flight?.price} per seat</span>
        </div>

        <div style={styles.legend}>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendBox, backgroundColor: '#a8dadc' }}></div>
            <span>Window</span>
          </div>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendBox, backgroundColor: '#457b9d' }}></div>
            <span>Middle</span>
          </div>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendBox, backgroundColor: '#1d3557' }}></div>
            <span>Aisle</span>
          </div>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendBox, backgroundColor: '#e63946' }}></div>
            <span>Booked</span>
          </div>
          <div style={styles.legendItem}>
            <div style={{ ...styles.legendBox, backgroundColor: '#1a1a2e' }}></div>
            <span>Selected</span>
          </div>
        </div>

        <div style={styles.seatGrid}>
          {seats.map((seat) => (
            <div
              key={seat.id}
              style={{
                ...styles.seat,
                backgroundColor: getSeatColor(seat),
                cursor: seat.status === 'BOOKED' ? 'not-allowed' : 'pointer',
                opacity: seat.status === 'BOOKED' ? 0.6 : 1,
              }}
              onClick={() => handleSeatClick(seat)}
              title={`${seat.seatNumber} - ${seat.seatType}`}
            >
              <span style={styles.seatNum}>{seat.seatNumber}</span>
            </div>
          ))}
        </div>

        {selectedSeats.length > 0 && (
          <div style={styles.selectedInfo}>
            <div style={styles.selectedTitle}>
              ✅ {selectedSeats.length} seat(s) selected:
            </div>
            <div style={styles.selectedList}>
              {selectedSeats.map(seat => (
                <span key={seat.id} style={styles.selectedBadge}>
                  {seat.seatNumber} ({seat.seatType})
                  <span
                    style={styles.removeSeat}
                    onClick={() => setSelectedSeats(selectedSeats.filter(s => s.id !== seat.id))}
                  >
                    ✕
                  </span>
                </span>
              ))}
            </div>
          </div>
        )}

        <button
          style={{
            ...styles.proceedBtn,
            backgroundColor: selectedSeats.length === 0 ? '#999' : '#1a1a2e',
          }}
          onClick={handleProceed}
          disabled={selectedSeats.length === 0}
        >
          {selectedSeats.length === 0
            ? 'Select at least one seat'
            : `Proceed with ${selectedSeats.length} seat(s) →`}
        </button>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', backgroundColor: '#f0f2f5', padding: '2rem' },
  card: { backgroundColor: 'white', borderRadius: '12px', padding: '2rem', maxWidth: '700px', margin: '0 auto', boxShadow: '0 4px 15px rgba(0,0,0,0.08)' },
  title: { color: '#1a1a2e', marginBottom: '1rem' },
  flightInfo: { display: 'flex', gap: '2rem', backgroundColor: '#f8f9fa', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.95rem', fontWeight: '500' },
  legend: { display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' },
  legendItem: { display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' },
  legendBox: { width: '20px', height: '20px', borderRadius: '4px' },
  seatGrid: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '8px', marginBottom: '1.5rem' },
  seat: { padding: '0.5rem', borderRadius: '6px', textAlign: 'center', color: 'white', transition: 'opacity 0.2s' },
  seatNum: { fontSize: '0.75rem', fontWeight: '500' },
  selectedInfo: { backgroundColor: '#e0f5e9', color: '#2d6a4f', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' },
  selectedTitle: { fontWeight: '600', marginBottom: '0.7rem' },
  selectedList: { display: 'flex', flexWrap: 'wrap', gap: '0.5rem' },
  selectedBadge: { backgroundColor: '#2d6a4f', color: 'white', padding: '0.3rem 0.7rem', borderRadius: '20px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' },
  removeSeat: { cursor: 'pointer', fontSize: '0.75rem', opacity: 0.8 },
  proceedBtn: { width: '100%', padding: '0.9rem', color: 'white', border: 'none', borderRadius: '6px', fontSize: '1rem', cursor: 'pointer' },
};