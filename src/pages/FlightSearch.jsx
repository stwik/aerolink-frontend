import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function FlightSearch() {
  const navigate = useNavigate();
  const [searchData, setSearchData] = useState({
    source: '', destination: '', departureDate: '', airline: '',
  });
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState('');
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchData.source) params.append('source', searchData.source);
      if (searchData.destination) params.append('destination', searchData.destination);
      if (searchData.airline) params.append('airline', searchData.airline);
      if (sortBy) params.append('sortBy', sortBy);

      const { data } = await axios.get(
        `http://localhost:8082/api/flights/public/filter?${params.toString()}`
      );
      setFlights(data);
      setSearched(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchData.source) params.append('source', searchData.source);
      if (searchData.destination) params.append('destination', searchData.destination);
      if (searchData.airline) params.append('airline', searchData.airline);
      if (sortBy) params.append('sortBy', sortBy);

      const { data } = await axios.get(
        `http://localhost:8082/api/flights/public/filter?${params.toString()}`
      );
      setFlights(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleShowAll = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(
        'http://localhost:8082/api/flights/public/all'
      );
      setFlights(data);
      setSearched(true);
      setSortBy('');
      setSearchData({ source: '', destination: '', departureDate: '', airline: '' });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.searchBox}>
        <h2 style={styles.title}>Search Flights</h2>

        <div style={styles.formRow}>
          <div style={styles.field}>
            <label style={styles.label}>From</label>
            <input
              style={styles.input}
              placeholder="Source city"
              value={searchData.source}
              onChange={(e) => setSearchData({ ...searchData, source: e.target.value })}
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>To</label>
            <input
              style={styles.input}
              placeholder="Destination city"
              value={searchData.destination}
              onChange={(e) => setSearchData({ ...searchData, destination: e.target.value })}
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Date</label>
            <input
              style={styles.input}
              type="date"
              value={searchData.departureDate}
              onChange={(e) => setSearchData({ ...searchData, departureDate: e.target.value })}
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Airline</label>
            <input
              style={styles.input}
              placeholder="Airline name"
              value={searchData.airline}
              onChange={(e) => setSearchData({ ...searchData, airline: e.target.value })}
            />
          </div>
        </div>

        <div style={styles.btnRow}>
          <button style={styles.searchBtn} onClick={handleSearch} disabled={loading}>
            {loading ? 'Searching...' : 'Search Flights'}
          </button>
          <button style={styles.allBtn} onClick={handleShowAll} disabled={loading}>
            Show All Flights
          </button>
        </div>
      </div>

      {searched && (
        <div style={styles.resultsSection}>
          <div style={styles.filterRow}>
            <span style={styles.resultsCount}>{flights.length} flights found</span>
            <select
              style={styles.select}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="">All Flights</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="departure_asc">Departure: Earliest</option>
              <option value="departure_desc">Departure: Latest</option>
            </select>
            <button style={styles.filterBtn} onClick={handleFilter}>Apply</button>
          </div>

          {flights.length === 0 ? (
            <div style={styles.noResults}>
              No flights found. Try different search criteria or click Show All Flights.
            </div>
          ) : (
            flights.map((flight) => (
              <div key={flight.id} style={styles.flightCard}>
                <div style={styles.flightInfo}>
                  <div style={styles.airline}>{flight.airline}</div>
                  <div style={styles.flightNumber}>{flight.flightNumber}</div>
                  <div style={styles.route}>
                    <span style={styles.city}>{flight.source}</span>
                    <span style={styles.arrow}>→</span>
                    <span style={styles.city}>{flight.destination}</span>
                  </div>
                  <div style={styles.times}>
                    {flight.departureTime} → {flight.arrivalTime}
                  </div>
                  <div style={styles.date}>📅 {flight.departureDate}</div>
                </div>
                <div style={styles.flightRight}>
                  <div style={styles.price}>${flight.price}</div>
                  <div style={styles.seats}>💺 {flight.availableSeats} seats left</div>
                  <div style={{
                    ...styles.statusBadge,
                    backgroundColor: flight.status === 'SCHEDULED' ? '#e0f5e9' : '#ffe0e0',
                    color: flight.status === 'SCHEDULED' ? '#2d6a4f' : '#e63946',
                  }}>
                    {flight.status}
                  </div>
                  <button
                    style={styles.bookBtn}
                    onClick={() => navigate('/seat-selection', { state: { flight } })}
                    disabled={flight.availableSeats === 0}
                  >
                    {flight.availableSeats === 0 ? 'Full' : 'Book Now'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', backgroundColor: '#f0f2f5', padding: '2rem' },
  searchBox: {
    backgroundColor: 'white', borderRadius: '12px',
    padding: '2rem', boxShadow: '0 4px 15px rgba(0,0,0,0.08)', marginBottom: '2rem',
  },
  title: { color: '#1a1a2e', marginBottom: '1.5rem' },
  formRow: { display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' },
  field: { flex: '1', minWidth: '180px' },
  label: { display: 'block', marginBottom: '0.4rem', color: '#333', fontSize: '0.9rem', fontWeight: '500' },
  input: { width: '100%', padding: '0.7rem', border: '1px solid #ddd', borderRadius: '6px', fontSize: '0.95rem', boxSizing: 'border-box' },
  btnRow: { display: 'flex', gap: '1rem' },
  searchBtn: { backgroundColor: '#1a1a2e', color: 'white', border: 'none', padding: '0.8rem 2rem', borderRadius: '6px', fontSize: '1rem', cursor: 'pointer' },
  allBtn: { backgroundColor: '#457b9d', color: 'white', border: 'none', padding: '0.8rem 2rem', borderRadius: '6px', fontSize: '1rem', cursor: 'pointer' },
  resultsSection: { backgroundColor: 'white', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 4px 15px rgba(0,0,0,0.08)' },
  filterRow: { display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' },
  resultsCount: { color: '#666', fontSize: '0.9rem' },
  select: { padding: '0.5rem', border: '1px solid #ddd', borderRadius: '6px', fontSize: '0.9rem' },
  filterBtn: { backgroundColor: '#1a1a2e', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer' },
  noResults: { textAlign: 'center', color: '#666', padding: '2rem' },
  flightCard: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem', border: '1px solid #eee', borderRadius: '8px', marginBottom: '1rem' },
  flightInfo: { flex: 1 },
  airline: { fontWeight: 'bold', color: '#1a1a2e', fontSize: '1.1rem' },
  flightNumber: { color: '#666', fontSize: '0.85rem', marginBottom: '0.5rem' },
  route: { display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' },
  city: { fontWeight: '500', fontSize: '1rem' },
  arrow: { color: '#666' },
  times: { color: '#666', fontSize: '0.9rem', marginBottom: '0.3rem' },
  date: { color: '#666', fontSize: '0.85rem' },
  flightRight: { textAlign: 'right' },
  price: { fontSize: '1.5rem', fontWeight: 'bold', color: '#1a1a2e', marginBottom: '0.3rem' },
  seats: { color: '#666', fontSize: '0.85rem', marginBottom: '0.5rem' },
  statusBadge: { display: 'inline-block', padding: '0.2rem 0.7rem', borderRadius: '12px', fontSize: '0.8rem', marginBottom: '0.8rem' },
  bookBtn: { backgroundColor: '#e63946', color: 'white', border: 'none', padding: '0.6rem 1.5rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.95rem' },
};