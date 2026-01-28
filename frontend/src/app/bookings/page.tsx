'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, Clock, MapPin, Loader2 } from 'lucide-react';
import AuthGuard from '@/components/AuthGuard';
import Navbar from '@/components/Navbar';
import { bookingAPI, Reservation } from '@/services/api';

type FilterType = 'all' | 'upcoming' | 'past';

export default function BookingsPage() {
    const router = useRouter();
    const [bookings, setBookings] = useState<Reservation[]>([]);
    const [filteredBookings, setFilteredBookings] = useState<Reservation[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState<FilterType>('all');

    useEffect(() => {
        fetchBookings();
    }, []);

    useEffect(() => {
        filterBookings();
    }, [bookings, filter]);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const response = await bookingAPI.getUserBookings();
            setBookings(response.data);
        } catch (err: any) {
            setError(err.message || 'Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    const filterBookings = () => {
        const now = new Date();
        if (filter === 'all') {
            setFilteredBookings(bookings);
        } else if (filter === 'upcoming') {
            setFilteredBookings(bookings.filter(booking => new Date(booking.date.date) >= now));
        } else {
            setFilteredBookings(bookings.filter(booking => new Date(booking.date.date) < now));
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'success': return 'bg-green-100 text-green-800 border-green-200';
            case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'failed': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <AuthGuard>
            <div className="min-h-screen bg-[var(--background)]">
                <Navbar />
                <div className="max-w-6xl mx-auto px-4 py-24">
                    <div className="mb-8">
                        <h1 className="text-4xl font-bold text-[var(--foreground)] mb-2">My Bookings</h1>
                        <p className="text-[var(--muted)]">View and manage your Pilates session bookings</p>
                    </div>

                    <div className="flex gap-2 mb-6 border-b border-[var(--card-border)]">
                        {(['all', 'upcoming', 'past'] as FilterType[]).map((filterType) => (
                            <button
                                key={filterType}
                                onClick={() => setFilter(filterType)}
                                className={`px-6 py-3 font-medium capitalize transition-colors ${filter === filterType
                                        ? 'text-[var(--primary)] border-b-2 border-[var(--primary)]'
                                        : 'text-[var(--muted)] hover:text-[var(--foreground)]'
                                    }`}
                            >
                                {filterType}
                            </button>
                        ))}
                    </div>

                    {loading && (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
                            {error}
                        </div>
                    )}

                    {!loading && !error && filteredBookings.length === 0 && (
                        <div className="text-center py-20">
                            <Calendar className="w-16 h-16 mx-auto mb-4 text-[var(--muted)]" />
                            <h3 className="text-xl font-semibold text-[var(--foreground)] mb-2">No bookings found</h3>
                            <p className="text-[var(--muted)] mb-6">
                                {filter === 'all' ? "You haven't made any bookings yet" : `No ${filter} bookings`}
                            </p>
                            <button onClick={() => router.push('/booking/date')} className="btn-primary">
                                Book a Session
                            </button>
                        </div>
                    )}

                    {!loading && !error && filteredBookings.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredBookings.map((booking) => (
                                <div
                                    key={booking.id}
                                    onClick={() => router.push(`/bookings/${booking.id}`)}
                                    className="bg-white rounded-2xl border border-[var(--card-border)] p-6 cursor-pointer transition-all hover:shadow-lg hover:scale-[1.02] hover:border-[var(--primary)]"
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <span className="text-sm text-[var(--muted)]">Booking #{booking.id}</span>
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(booking.payment_status)}`}>
                                            {booking.payment_status}
                                        </span>
                                    </div>

                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <Calendar className="w-5 h-5 text-[var(--primary)]" />
                                            <span className="text-[var(--foreground)] font-medium">{formatDate(booking.date.date)}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <Clock className="w-5 h-5 text-[var(--primary)]" />
                                            <span className="text-[var(--foreground)]">{booking.timeslot.start_time} - {booking.timeslot.end_time}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <MapPin className="w-5 h-5 text-[var(--primary)]" />
                                            <span className="text-[var(--foreground)]">{booking.court.name}</span>
                                        </div>
                                    </div>

                                    <div className="mt-6 pt-4 border-t border-[var(--card-border)]">
                                        <span className="text-[var(--primary)] text-sm font-medium">View Details →</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AuthGuard>
    );
}
