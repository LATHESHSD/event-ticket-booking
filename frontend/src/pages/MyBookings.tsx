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
                    <div key={b.id} className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:shadow-lg transition-shadow">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">{b.event.name}</h3>
                            <p className="text-gray-500 text-sm">{new Date(b.event.dateTime).toLocaleString()}</p>
                            <div className="flex gap-4 mt-2 text-sm font-medium">
                                <span className="text bg-blue-100 px-2 py-1 rounded-md">Tickets: {b.tickets}</span>
                                <span className="text-gray-700 bg-gray-200 px-2 py-1 rounded-md">Total: ${b.totalPrice}</span>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                            <span className={`text-xs font-bold px-3 py-1 rounded-full ${b.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {b.status}
                            </span>
                            {b.status === 'CONFIRMED' && (
                                <button
                                    onClick={() => handleCancel(b.id)}
                                    className="text-sm font-semibold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-lg transition-colors"
                                >
                                    Cancel Booking
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}