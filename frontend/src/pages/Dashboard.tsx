import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const [events, setEvents] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const { user } = useAuth();

  // Admin form state
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    eventCode: '', name: '', venue: '', category: 'concert', 
    dateTime: '', price: '', seats: ''
  });

  const fetchEvents = async (query = '') => {
    try {
      const res = await api.get(query ? `/events/search?name=${query}` : '/events');
      setEvents(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { fetchEvents(); }, []);

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/events', {
        ...formData,
        price: Number(formData.price),
        seats: Number(formData.seats),
        dateTime: new Date(formData.dateTime).toISOString()
      });
      setShowForm(false);
      fetchEvents();
      alert('Event created!');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to create event');
    }
  };

  const handleBook = async (eventId: string) => {
    const tickets = prompt('How many tickets?');
    if (!tickets) return;
    try {
      await api.post(`/events/${eventId}/book`, { tickets: Number(tickets) });
      alert('Booked successfully!');
      fetchEvents(search);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Booking failed');
    }
  };

  const handleDelete = async (eventId: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    try {
      await api.delete(`/events/${eventId}`);
      fetchEvents(search);
      alert('Event deleted');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Delete failed');
    }
  };

  const handleAddSeats = async (eventId: string) => {
    const seats = prompt('How many seats to add?');
    if (!seats) return;
    try {
      await api.post(`/events/${eventId}/add-seats`, { seats: Number(seats) });
      fetchEvents(search);
      alert('Seats added');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to add seats');
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Upcoming Events</h1>
        
        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Search by name..."
            className="border p-2 rounded"
            onChange={(e) => { setSearch(e.target.value); fetchEvents(e.target.value); }}
          />
          {user?.role === 'ADMIN' && (
            <button 
              onClick={() => setShowForm(!showForm)}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              {showForm ? 'Cancel' : '+ Add Event'}
            </button>
          )}
        </div>
      </div>

      {showForm && user?.role === 'ADMIN' && (
        <form onSubmit={handleCreateEvent} className="bg-white p-6 rounded shadow-md mb-8 grid grid-cols-2 gap-4">
          <input required placeholder="Event Code (e.g., EVT-001)" className="border p-2 rounded" onChange={e => setFormData({...formData, eventCode: e.target.value})} />
          <input required placeholder="Name" className="border p-2 rounded" onChange={e => setFormData({...formData, name: e.target.value})} />
          <input required placeholder="Venue" className="border p-2 rounded" onChange={e => setFormData({...formData, venue: e.target.value})} />
          <select className="border p-2 rounded" onChange={e => setFormData({...formData, category: e.target.value})}>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
          <input required type="datetime-local" className="border p-2 rounded" onChange={e => setFormData({...formData, dateTime: e.target.value})} />
          <input required type="number" placeholder="Price" className="border p-2 rounded" onChange={e => setFormData({...formData, price: e.target.value})} />
          <input required type="number" placeholder="Seats" className="border p-2 rounded" onChange={e => setFormData({...formData, seats: e.target.value})} />
          <button type="submit" className="bg-green-600 text-white p-2 rounded col-span-2 hover:bg-green-700">Save Event</button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event) => {
          const isSoldOut = event.seats <= 0;
          const isPast = new Date(event.dateTime) < new Date();
          
          return (
            <div key={event.id} className="bg-white p-6 rounded shadow-md flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold">{event.name}</h3>
                <p className="text-gray-600">{event.venue} | {event.category}</p>
                <p className="text-sm text-gray-500 mt-2">{new Date(event.dateTime).toLocaleString()}</p>
                <p className="text-lg font-semibold text-blue-600 mt-2">${event.price}</p>
                <p className="text-sm font-medium mt-2">Seats: {event.seats}</p>
              </div>
              
              <div>
                <button
                  onClick={() => handleBook(event.id)}
                  disabled={isSoldOut || isPast}
                  className={`mt-4 w-full p-2 rounded text-white font-medium 
                    ${isSoldOut || isPast ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'}`}
                >
                  {isSoldOut ? 'Sold Out' : isPast ? 'Event Started' : 'Book Tickets'}
                </button>

                {user?.role === 'ADMIN' && (
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => handleAddSeats(event.id)} className="w-1/2 bg-yellow-500 text-white p-2 rounded hover:bg-yellow-600 text-sm font-medium">Add Seats</button>
                    <button onClick={() => handleDelete(event.id)} className="w-1/2 bg-red-500 text-white p-2 rounded hover:bg-red-600 text-sm font-medium">Delete</button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}