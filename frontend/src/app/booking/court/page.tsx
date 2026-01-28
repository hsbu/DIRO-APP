'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { getCourts } from '@/lib/api';
import { AvailableCourt } from '@/types';
import { MapPin, Check, X } from 'lucide-react';
import { Suspense } from 'react';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';

function CourtSelectionContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const dateId = searchParams.get('date_id');
    const dateStr = searchParams.get('date');
    const timeslotId = searchParams.get('timeslot_id');
    const timeStr = searchParams.get('time');

    const { data: courts = [], isLoading } = useQuery({
        queryKey: ['courts', dateId, timeslotId],
        queryFn: () => getCourts(Number(dateId), Number(timeslotId)),
        enabled: !!dateId && !!timeslotId,
    });

    const handleSelectCourt = (court: AvailableCourt) => {
        if (court.is_available) {
            router.push(`/booking/confirm?date_id=${dateId}&date=${dateStr}&timeslot_id=${timeslotId}&time=${timeStr}&court_id=${court.id}&court=${court.name}`);
        }
    };

    const formatSelectedDate = () => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    };

    return (
        <div className="booking-page">
            <Navbar />

            <main className="max-w-5xl mx-auto px-4 py-8 pt-24">
                {/* Progress Steps */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    {['Date', 'Time', 'Court', 'Confirm'].map((step, index) => (
                        <div key={step} className="flex items-center">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${index <= 2 ? 'bg-[var(--primary)] text-white scale-110' : 'bg-gray-100 text-gray-400'
                                }`}>
                                {index < 2 ? '✓' : index + 1}
                            </div>
                            {index < 3 && <div className={`w-12 h-1 mx-1 rounded ${index < 2 ? 'bg-[var(--primary)]' : 'bg-gray-200'}`} />}
                        </div>
                    ))}
                </div>

                {/* Title */}
                <div className="text-center mb-10 animate-fade-in">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-green-50 to-emerald-50 mb-4">
                        <MapPin className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Select a Court</h2>
                    <p className="text-gray-600">{formatSelectedDate()} • {timeStr?.replace('-', ' - ')}</p>
                </div>

                {/* Court Grid */}
                <div className="animate-slide-up">
                    <div className="flex items-center justify-between mb-6 px-2">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                            <span>🏢</span>
                            Studio Floor Plan
                        </h3>
                        <div className="flex gap-4 text-sm">
                            <span className="flex items-center gap-2">
                                <Check className="w-4 h-4 text-green-600" />
                                <span className="text-gray-600">Available</span>
                            </span>
                            <span className="flex items-center gap-2">
                                <X className="w-4 h-4 text-red-600" />
                                <span className="text-gray-600">Booked</span>
                            </span>
                        </div>
                    </div>

                    {isLoading ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="animate-pulse bg-gray-100 h-56 rounded-2xl" />
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {courts.map((court) => (
                                <button
                                    key={court.id}
                                    onClick={() => handleSelectCourt(court)}
                                    disabled={!court.is_available}
                                    className={`group relative rounded-2xl border-2 transition-all duration-300 overflow-hidden ${court.is_available
                                        ? 'border-gray-200 hover:border-green-500 hover:scale-105 hover:shadow-xl bg-white cursor-pointer'
                                        : 'border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed'
                                        }`}
                                >
                                    {/* Court Image */}
                                    <div className="relative h-32 w-full">
                                        <img
                                            src={`/court${court.id}.jpg`}
                                            alt={court.name}
                                            className="w-full h-full object-cover"
                                        />
                                        <div className={`absolute inset-0 ${court.is_available ? 'bg-black/10 group-hover:bg-black/0' : 'bg-black/40'} transition-all`} />
                                    </div>

                                    {/* Court Info */}
                                    <div className="p-4 text-center">
                                        <p className={`text-lg font-semibold mb-2 ${court.is_available ? 'text-gray-900' : 'text-gray-400'}`}>
                                            {court.name}
                                        </p>
                                        <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${court.is_available
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-red-100 text-red-700'
                                            }`}>
                                            {court.is_available ? (
                                                <>
                                                    <Check className="w-3 h-3" />
                                                    Available
                                                </>
                                            ) : (
                                                <>
                                                    <X className="w-3 h-3" />
                                                    Booked
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default function CourtSelectionPage() {
    return (
        <AuthGuard>
            <Suspense fallback={
                <div className="min-h-screen flex items-center justify-center">
                    <div className="text-center">
                        <div className="w-16 h-16 border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading...</p>
                    </div>
                </div>
            }>
                <CourtSelectionContent />
            </Suspense>
        </AuthGuard>
    );
}
