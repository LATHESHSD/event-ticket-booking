import { useEffect, useState } from 'react';
import api from '../api';

export default function MyBookings() {
  const [bookings, setBookings] = useState<any[]>([]);

  const fetchBookings = async () => {
    try {
      const res = await api.get('/bookings/me');
      setBookings(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleCancel = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel?')) return;
    try {
      await api.post(`/bookings/${bookingId}/cancel`);
      fetchBookings();
      alert('Cancelled successfully');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Cancellation failed');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">My Bookings</h1>
      {bookings.length === 0 && <p>No bookings found.</p>}
      <div className="space-y-4">
        {bookings.map((b) => (
          <div key={b.id} className="bg-white p-4 rounded shadow flex justify-between items-center">
            <div>
              <h3 className="font-bold">{b.event.name}</h3>
              <p className="text-sm">Tickets: {b.tickets} | Total: ${b.totalPrice}</p>
              <p className="text-sm text-gray-500">Status: {b.status}</p>
            </div>
            {b.status === 'CONFIRMED' && (
              <button 
                onClick={() => handleCancel(b.id)}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
              >
                Cancel
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}