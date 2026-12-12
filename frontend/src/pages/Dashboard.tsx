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
    <div className="max-w-6xl mx-auto p-6 mt-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Upcoming Events</h1>
          <p className="text-gray-500 mt-1">Discover and book your next experience</p>
        </div>
        
        <div className="flex gap-4 w-full md:w-auto">
          <input
            type="text"
            placeholder="Search events..."
            className="border border-gray-300 p-2.5 rounded-lg w-full md:w-64 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
            onChange={(e) => { setSearch(e.target.value); fetchEvents(e.target.value); }}
          />
          {user?.role === 'ADMIN' && (
            <button 
              onClick={() => setShowForm(!showForm)}
              className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold shadow-md hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              {showForm ? 'Cancel' : '+ Add Event'}
            </button>
          )}
        </div>
      </div>

      {showForm && user?.role === 'ADMIN' && (
        <form onSubmit={handleCreateEvent} className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100 mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Code</label>
            <input required placeholder="e.g., EVT-001" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" onChange={e => setFormData({...formData, eventCode: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Name</label>
            <input required placeholder="e.g., Music Fest" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Venue</label>
            <input required placeholder="e.g., Stadium" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" onChange={e => setFormData({...formData, venue: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" onChange={e => setFormData({...formData, category: e.target.value})}>
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
            <input required type="datetime-local" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" onChange={e => setFormData({...formData, dateTime: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
            <input required type="number" placeholder="50" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" onChange={e => setFormData({...formData, price: e.target.value})} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Total Seats</label>
            <input required type="number" placeholder="100" className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" onChange={e => setFormData({...formData, seats: e.target.value})} />
          </div>
          <div className="md:col-span-2 flex justify-end mt-2">
            <button type="submit" className="bg-green-600 text-white px-6 py-2.5 rounded-lg font-semibold shadow-md hover:bg-green-700 transition-colors">Save Event</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event) => {
          const isSoldOut = event.seats <= 0;
          const isPast = new Date(event.dateTime) < new Date();
          
          return (
            <div key={event.id} className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col justify-between border border-gray-100">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold text-gray-900 leading-tight">{event.name}</h3>
                  <span className="bg-blue-50 text-blue-600 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    {event.category}
                  </span>
                </div>
                <p className="text-gray-500 text-sm mb-2">📍 {event.venue}</p>
                <p className="text-gray-500 text-sm mb-4">📅 {new Date(event.dateTime).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                
                <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
                  <span className="text-2xl font-extrabold text-gray-900">${event.price}</span>
                  <span className={`text-sm font-semibold ${event.seats > 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {event.seats} seats left
                  </span>
                </div>
              </div>
              
              <div className="bg-gray-50 p-4 border-t border-gray-100">
                <button
                  onClick={() => handleBook(event.id)}
                  disabled={isSoldOut || isPast}
                  className={`w-full py-2.5 rounded-xl text-white font-bold text-sm shadow-md transition-all 
                    ${isSoldOut || isPast ? 'bg-gray-300 cursor-not-allowed shadow-none' : 'bg-blue-600 hover:bg-blue-700 hover:-translate-y-0.5'}`}
                >
                  {isSoldOut ? 'Sold Out' : isPast ? 'Event Started' : 'Book Now'}
                </button>

                {user?.role === 'ADMIN' && (
                  <div className="flex gap-2 mt-3">
                    <button onClick={() => handleAddSeats(event.id)} className="w-1/2 bg-yellow-100 text-yellow-700 hover:bg-yellow-200 py-2 rounded-lg text-xs font-bold transition-colors">+ Seats</button>
                    <button onClick={() => handleDelete(event.id)} className="w-1/2 bg-red-100 text-red-700 hover:bg-red-200 py-2 rounded-lg text-xs font-bold transition-colors">Delete</button>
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