import { useState, useEffect } from 'react';
import axiosInstance from '../../api/axiosInstance';

export default function ManageFlights() {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editFlight, setEditFlight] = useState(null);
  const [formData, setFormData] = useState({
    flightNumber: '',
    airline: '',
    source: '',
    destination: '',
    departureDate: '',
    departureTime: '',
    arrivalTime: '',
    totalSeats: '',
    price: '',
  });

  useEffect(() => {
    fetchFlights();
  }, []);

  const fetchFlights = async () => {
    try {
      const { data } = await axiosInstance.get(
        'http://localhost:8082/api/flights/public/all'
      );
      setFlights(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editFlight) {
        await axiosInstance.put(
          `http://localhost:8082/api/flights/admin/update/${editFlight.id}`,
          formData
        );
      } else {
        await axiosInstance.post(
          'http://localhost:8082/api/flights/admin/add',
          formData
        );
      }
      resetForm();
      fetchFlights();
    } catch (err) {
      alert(err.response?.data?.message || 'Operation failed.');
    }
  };

  const handleEdit = (flight) => {
    setEditFlight(flight);
    setFormData({
      flightNumber: flight.flightNumber,
      airline: flight.airline,
      source: flight.source,
      destination: flight.destination,
      departureDate: flight.departureDate,
      departureTime: flight.departureTime,
      arrivalTime: flight.arrivalTime,
      totalSeats: flight.totalSeats,
      price: flight.price,
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this flight?')) return;
    try {
      await axiosInstance.delete(
        `http://localhost:8082/api/flights/admin/delete/${id}`
      );
      fetchFlights();
    } catch (err) {
      alert('Delete failed.');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axiosInstance.patch(
        `http://localhost:8082/api/flights/admin/status/${id}?status=${status}`
      );
      fetchFlights();
    } catch (err) {
      alert('Status update failed.');
    }
  };

  const resetForm = () => {
    setShowForm(false);
    setEditFlight(null);
    setFormData({
      flightNumber: '', airline: '', source: '', destination: '',
      departureDate: '', departureTime: '', arrivalTime: '',
      totalSeats: '', price: '',
    });
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading flights...</div>;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.topRow}>
          <h2 style={styles.title}>Manage Flights</h2>
          <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Flight'}
          </button>
        </div>

        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>
              {editFlight ? 'Edit Flight' : 'Add New Flight'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div style={styles.formGrid}>
                {[
                  { key: 'flightNumber', label: 'Flight Number', type: 'text', placeholder: 'AL101' },
                  { key: 'airline', label: 'Airline', type: 'text', placeholder: 'AeroLink Air' },
                  { key: 'source', label: 'Source', type: 'text', placeholder: 'New York' },
                  { key: 'destination', label: 'Destination', type: 'text', placeholder: 'London' },
                  { key: 'departureDate', label: 'Departure Date', type: 'date', placeholder: '' },
                  { key: 'departureTime', label: 'Departure Time', type: 'time', placeholder: '' },
                  { key: 'arrivalTime', label: 'Arrival Time', type: 'time', placeholder: '' },
                  { key: 'totalSeats', label: 'Total Seats', type: 'number', placeholder: '150' },
                  { key: 'price', label: 'Price ($)', type: 'number', placeholder: '599' },
                ].map(({ key, label, type, placeholder }) => (
                  <div style={styles.field} key={key}>
                    <label style={styles.label}>{label}</label>
                    <input
                      style={styles.input}
                      type={type}
                      placeholder={placeholder}
                      value={formData[key]}
                      onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                      required
                    />
                  </div>
                ))}
              </div>
              <div style={styles.formBtns}>
                <button type="submit" style={styles.submitBtn}>
                  {editFlight ? 'Update Flight' : 'Add Flight'}
                </button>
                <button type="button" style={styles.cancelBtn} onClick={resetForm}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeader}>
                <th style={styles.th}>Flight</th>
                <th style={styles.th}>Airline</th>
                <th style={styles.th}>Route</th>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Time</th>
                <th style={styles.th}>Seats</th>
                <th style={styles.th}>Price</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {flights.map((flight) => (
                <tr key={flight.id} style={styles.tableRow}>
                  <td style={styles.td}>{flight.flightNumber}</td>
                  <td style={styles.td}>{flight.airline}</td>
                  <td style={styles.td}>{flight.source} → {flight.destination}</td>
                  <td style={styles.td}>{flight.departureDate}</td>
                  <td style={styles.td}>{flight.departureTime}</td>
                  <td style={styles.td}>{flight.availableSeats}/{flight.totalSeats}</td>
                  <td style={styles.td}>${flight.price}</td>
                  <td style={styles.td}>
                    <select
                      style={styles.statusSelect}
                      value={flight.status}
                      onChange={(e) => handleStatusChange(flight.id, e.target.value)}
                    >
                      <option value="SCHEDULED">SCHEDULED</option>
                      <option value="DELAYED">DELAYED</option>
                      <option value="CANCELLED">CANCELLED</option>
                      <option value="COMPLETED">COMPLETED</option>
                    </select>
                  </td>
                  <td style={styles.td}>
                    <button style={styles.editBtn} onClick={() => handleEdit(flight)}>
                      Edit
                    </button>
                    <button style={styles.deleteBtn} onClick={() => handleDelete(flight.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', backgroundColor: '#f0f2f5', padding: '2rem' },
  container: { maxWidth: '1100px', margin: '0 auto' },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  title: { color: '#1a1a2e' },
  addBtn: { backgroundColor: '#1a1a2e', color: 'white', border: 'none', padding: '0.7rem 1.5rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.95rem' },
  formCard: { backgroundColor: 'white', borderRadius: '12px', padding: '2rem', marginBottom: '1.5rem', boxShadow: '0 4px 15px rgba(0,0,0,0.08)' },
  formTitle: { color: '#1a1a2e', marginBottom: '1.5rem' },
  formGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' },
  field: {},
  label: { display: 'block', marginBottom: '0.4rem', color: '#333', fontSize: '0.85rem', fontWeight: '500' },
  input: { width: '100%', padding: '0.6rem', border: '1px solid #ddd', borderRadius: '6px', fontSize: '0.9rem', boxSizing: 'border-box' },
  formBtns: { display: 'flex', gap: '1rem' },
  submitBtn: { backgroundColor: '#1a1a2e', color: 'white', border: 'none', padding: '0.7rem 2rem', borderRadius: '6px', cursor: 'pointer' },
  cancelBtn: { backgroundColor: '#666', color: 'white', border: 'none', padding: '0.7rem 2rem', borderRadius: '6px', cursor: 'pointer' },
  tableCard: { backgroundColor: 'white', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 4px 15px rgba(0,0,0,0.08)', overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  tableHeader: { backgroundColor: '#f8f9fa' },
  th: { padding: '0.8rem', textAlign: 'left', color: '#333', fontSize: '0.85rem', fontWeight: '600', borderBottom: '2px solid #eee' },
  tableRow: { borderBottom: '1px solid #eee' },
  td: { padding: '0.8rem', fontSize: '0.9rem', color: '#333' },
  statusSelect: { padding: '0.3rem', border: '1px solid #ddd', borderRadius: '4px', fontSize: '0.8rem' },
  editBtn: { backgroundColor: '#457b9d', color: 'white', border: 'none', padding: '0.3rem 0.8rem', borderRadius: '4px', cursor: 'pointer', marginRight: '0.5rem', fontSize: '0.8rem' },
  deleteBtn: { backgroundColor: '#e63946', color: 'white', border: 'none', padding: '0.3rem 0.8rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' },
};