'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, MapPin, User, CreditCard, Hash, Loader2, AlertCircle } from 'lucide-react';
import AuthGuard from '@/components/AuthGuard';
import Navbar from '@/components/Navbar';
import { bookingAPI, Reservation } from '@/services/api';

export default function BookingDetailPage() {
    const router = useRouter();
    const params = useParams();
    const bookingId = params.id as string;

    const [booking, setBooking] = useState<Reservation | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [cancelling, setCancelling] = useState(false);

    useEffect(() => {
        if (bookingId) {
            fetchBooking();
        }
    }, [bookingId]);

    const fetchBooking = async () => {
        try {
            setLoading(true);
            const response = await bookingAPI.getBookingById(bookingId);
            setBooking(response.data);
        } catch (err: any) {
            setError(err.message || 'Failed to load booking');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelBooking = async () => {
        if (!booking || !confirm('Are you sure you want to cancel this booking?')) return;
        try {
            setCancelling(true);
            await bookingAPI.cancelBooking(bookingId);
            alert('Booking cancelled successfully');
            router.push('/bookings');
        } catch (err: any) {
            alert(err.message || 'Failed to cancel booking');
        } finally {
            setCancelling(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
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
                <div className="max-w-3xl mx-auto px-4 py-24">
                    <button
                        onClick={() => router.push('/bookings')}
                        className="flex items-center gap-2 text-[var(--muted)] hover:text-[var(--foreground)] mb-6 transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Back to Bookings
                    </button>

                    {loading && (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
                            <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-600" />
                            <h3 className="text-xl font-semibold text-red-900 mb-2">Error Loading Booking</h3>
                            <p className="text-red-600 mb-6">{error}</p>
                            <button onClick={() => router.push('/bookings')} className="btn-primary">
                                Back to Bookings
                            </button>
                        </div>
                    )}

                    {!loading && !error && booking && (
                        <div className="bg-white rounded-2xl border border-[var(--card-border)] overflow-hidden">
                            <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--primary-dark)] p-8 text-white">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h1 className="text-3xl font-bold mb-2">Booking Details</h1>
                                        <p className="opacity-90">Booking #{booking.id}</p>
                                    </div>
                                    <span className={`px-4 py-2 rounded-full text-sm font-medium border bg-white ${getStatusColor(booking.payment_status)}`}>
                                        {booking.payment_status}
                                    </span>
                                </div>
                            </div>

                            <div className="p-8 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-[var(--sage)] rounded-lg">
                                            <Calendar className="w-6 h-6 text-[var(--primary-dark)]" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-[var(--muted)] mb-1">Date</p>
                                            <p className="text-lg font-semibold text-[var(--foreground)]">{formatDate(booking.date.date)}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-[var(--sage)] rounded-lg">
                                            <Clock className="w-6 h-6 text-[var(--primary-dark)]" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-[var(--muted)] mb-1">Time</p>
                                            <p className="text-lg font-semibold text-[var(--foreground)]">{booking.timeslot.start_time} - {booking.timeslot.end_time}</p>
                                            <p className="text-sm text-[var(--muted)]">{booking.timeslot.period}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-[var(--sage)] rounded-lg">
                                            <MapPin className="w-6 h-6 text-[var(--primary-dark)]" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-[var(--muted)] mb-1">Court</p>
                                            <p className="text-lg font-semibold text-[var(--foreground)]">{booking.court.name}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-[var(--sage)] rounded-lg">
                                            <User className="w-6 h-6 text-[var(--primary-dark)]" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-[var(--muted)] mb-1">Booked By</p>
                                            <p className="text-lg font-semibold text-[var(--foreground)]">{booking.user_name}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-[var(--sage)] rounded-lg">
                                            <CreditCard className="w-6 h-6 text-[var(--primary-dark)]" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-[var(--muted)] mb-1">Payment Status</p>
                                            <p className="text-lg font-semibold text-[var(--foreground)]">{booking.payment_status}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4">
                                        <div className="p-3 bg-[var(--sage)] rounded-lg">
                                            <Hash className="w-6 h-6 text-[var(--primary-dark)]" />
                                        </div>
                                        <div>
                                            <p className="text-sm text-[var(--muted)] mb-1">Booking ID</p>
                                            <p className="text-lg font-semibold text-[var(--foreground)]">{booking.id}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-[var(--card-border)]">
                                    <p className="text-sm text-[var(--muted)]">
                                        Booked on {new Date(booking.created_at).toLocaleDateString('en-US', {
                                            month: 'long',
                                            day: 'numeric',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </p>
                                </div>

                                <div className="flex gap-4 pt-6 border-t border-[var(--card-border)]">
                                    {booking.payment_status.toLowerCase() === 'pending' && (
                                        <button
                                            onClick={handleCancelBooking}
                                            disabled={cancelling}
                                            className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
                                        >
                                            {cancelling ? 'Cancelling...' : 'Cancel Booking'}
                                        </button>
                                    )}
                                    <button
                                        onClick={() => router.push('/bookings')}
                                        className="flex-1 px-6 py-3 border border-[var(--card-border)] text-[var(--foreground)] rounded-lg font-medium hover:bg-gray-50 transition-colors"
                                    >
                                        Back to All Bookings
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthGuard>
    );
}
