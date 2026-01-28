'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { getTimeslots } from '@/lib/api';
import { AvailableTimeslot } from '@/types';
import { Clock, Sun, Sunset, Moon } from 'lucide-react';
import { Suspense } from 'react';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';

function TimeSelectionContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const dateId = searchParams.get('date_id');
    const dateStr = searchParams.get('date');

    const { data: timeslots = [], isLoading } = useQuery({
        queryKey: ['timeslots', dateId],
        queryFn: () => getTimeslots(Number(dateId)),
        enabled: !!dateId,
    });

    const availableTimeslots = timeslots.filter(slot => {
        if (!dateStr) return true;

        const selectedDate = new Date(dateStr);
        const now = new Date();

        if (selectedDate.toDateString() === now.toDateString()) {
            const [hours, minutes] = slot.start_time.split(':').map(Number);

            const currentHours = now.getHours();
            const currentMinutes = now.getMinutes();

            if (hours < currentHours) {
                return false; // Past hour
            } else if (hours === currentHours && minutes <= currentMinutes) {
                return false; // Same hour but past or current minute
            }

            return true; // Future timeslot
        }

        return true; // Future dates show all slots
    });

    const handleSelectTimeslot = (timeslot: AvailableTimeslot) => {
        if (timeslot.available_courts > 0) {
            router.push(`/booking/court?date_id=${dateId}&date=${dateStr}&timeslot_id=${timeslot.id}&time=${timeslot.start_time}-${timeslot.end_time}`);
        }
    };

    const formatSelectedDate = () => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    };

    const groupByPeriod = (slots: AvailableTimeslot[]) => ({
        Morning: slots.filter((s) => s.period === 'Morning'),
        Afternoon: slots.filter((s) => s.period === 'Afternoon'),
        Evening: slots.filter((s) => s.period === 'Evening'),
    });

    const getPeriodIcon = (period: string) => {
        switch (period) {
            case 'Morning': return <Sun className="w-5 h-5 text-yellow-500" />;
            case 'Afternoon': return <Sunset className="w-5 h-5 text-orange-500" />;
            case 'Evening': return <Moon className="w-5 h-5 text-indigo-500" />;
            default: return <Clock className="w-5 h-5" />;
        }
    };

    const grouped = groupByPeriod(availableTimeslots);

    return (
        <div className="booking-page">
            <Navbar />

            <main className="max-w-5xl mx-auto px-4 py-8 pt-24">
                {/* Progress Steps */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    {['Date', 'Time', 'Court', 'Confirm'].map((step, index) => (
                        <div key={step} className="flex items-center">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${index <= 1 ? 'bg-[var(--primary)] text-white scale-110' : 'bg-gray-100 text-gray-400'
                                }`}>
                                {index < 1 ? '✓' : index + 1}
                            </div>
                            {index < 3 && <div className={`w-12 h-1 mx-1 rounded ${index < 1 ? 'bg-[var(--primary)]' : 'bg-gray-200'}`} />}
                        </div>
                    ))}
                </div>

                {/* Title */}
                <div className="text-center mb-10 animate-fade-in">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-50 to-purple-50 mb-4">
                        <Clock className="w-10 h-10 text-[var(--primary)]" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Select a Time</h2>
                    <p className="text-gray-600">{formatSelectedDate()}</p>
                </div>

                {/* Timeslot Grid */}
                <div className="animate-slide-up space-y-8">
                    {isLoading ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {[...Array(12)].map((_, i) => (
                                <div key={i} className="animate-pulse bg-gray-100 h-28 rounded-2xl" />
                            ))}
                        </div>
                    ) : (
                        Object.entries(grouped).map(([period, slots]) => (
                            slots.length > 0 && (
                                <div key={period}>
                                    <div className="flex items-center gap-2 mb-4">
                                        {getPeriodIcon(period)}
                                        <h3 className="text-lg font-semibold text-gray-900">{period}</h3>
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                        {slots.map((slot) => {
                                            const isAvailable = slot.available_courts > 0;
                                            return (
                                                <button
                                                    key={slot.id}
                                                    onClick={() => handleSelectTimeslot(slot)}
                                                    disabled={!isAvailable}
                                                    className={`group relative p-5 rounded-2xl border-2 transition-all duration-300 ${isAvailable
                                                        ? 'border-gray-200 hover:border-[var(--primary)] hover:scale-105 hover:shadow-xl bg-white cursor-pointer'
                                                        : 'border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed'
                                                        }`}
                                                >
                                                    <div className="text-center">
                                                        <p className={`text-2xl font-bold mb-1 ${isAvailable ? 'text-gray-900' : 'text-gray-400'}`}>
                                                            {slot.start_time}
                                                        </p>
                                                        <p className={`text-sm mb-2 ${isAvailable ? 'text-gray-500' : 'text-gray-400'}`}>
                                                            to {slot.end_time}
                                                        </p>
                                                        <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${isAvailable
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-red-100 text-red-700'
                                                            }`}>
                                                            {isAvailable ? `${slot.available_courts} courts left` : 'Fully booked'}
                                                        </div>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )
                        ))
                    )}
                </div>
            </main>
        </div>
    );
}

export default function TimeSelectionPage() {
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
                <TimeSelectionContent />
            </Suspense>
        </AuthGuard>
    );
}
