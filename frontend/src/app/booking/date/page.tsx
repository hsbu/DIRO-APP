'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { getDates } from '@/lib/api';
import { DateModel } from '@/types';
import { Calendar } from 'lucide-react';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';

function DateSelectionContent() {
    const router = useRouter();

    const { data: dates = [], isLoading } = useQuery({
        queryKey: ['dates'],
        queryFn: getDates,
    });

    // Filter out past dates
    const availableDates = dates.filter(date => {
        const dateObj = new Date(date.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        dateObj.setHours(0, 0, 0, 0);
        return dateObj >= today;
    });

    const handleSelectDate = (date: DateModel) => {
        router.push(`/booking/time?date_id=${date.id}&date=${date.date}`);
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return {
            day: date.toLocaleDateString('en-US', { weekday: 'long' }),
            date: date.getDate(),
            month: date.toLocaleDateString('en-US', { month: 'long' }),
            year: date.getFullYear(),
        };
    };

    const isToday = (dateStr: string) => {
        const date = new Date(dateStr);
        const today = new Date();
        return date.toDateString() === today.toDateString();
    };

    return (
        <div className="booking-page">
            <Navbar />

            <main className="max-w-5xl mx-auto px-4 py-8 pt-24">
                {/* Progress Steps */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    {['Date', 'Time', 'Court', 'Confirm'].map((step, index) => (
                        <div key={step} className="flex items-center">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${index === 0 ? 'bg-[var(--primary)] text-white scale-110' : 'bg-gray-100 text-gray-400'
                                }`}>
                                {index + 1}
                            </div>
                            {index < 3 && <div className={`w-12 h-1 mx-1 rounded ${index === 0 ? 'bg-[var(--primary)]' : 'bg-gray-200'}`} />}
                        </div>
                    ))}
                </div>

                {/* Title */}
                <div className="text-center mb-10 animate-fade-in">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-blue-50 to-purple-50 mb-4">
                        <Calendar className="w-10 h-10 text-[var(--primary)]" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Select a Date</h2>
                    <p className="text-gray-600">Choose your preferred date for the Pilates session</p>
                </div>

                {/* Date Grid */}
                <div className="animate-slide-up">
                    {isLoading ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {[...Array(8)].map((_, i) => (
                                <div key={i} className="animate-pulse bg-gray-100 h-32 rounded-2xl" />
                            ))}
                        </div>
                    ) : availableDates.length === 0 ? (
                        <div className="text-center py-12">
                            <p className="text-gray-500 text-lg">No available dates at the moment</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {availableDates.map((date) => {
                                const formatted = formatDate(date.date);
                                const today = isToday(date.date);

                                return (
                                    <button
                                        key={date.id}
                                        onClick={() => handleSelectDate(date)}
                                        className={`group relative p-6 rounded-2xl border-2 transition-all duration-300 hover:scale-105 hover:shadow-xl ${today
                                                ? 'border-[var(--primary)] bg-gradient-to-br from-[var(--primary)]/5 to-[var(--primary)]/10'
                                                : 'border-gray-200 hover:border-[var(--primary)] bg-white'
                                            }`}
                                    >
                                        {today && (
                                            <span className="absolute top-2 right-2 px-2 py-1 bg-[var(--primary)] text-white text-xs font-semibold rounded-full">
                                                Today
                                            </span>
                                        )}
                                        <div className="text-center">
                                            <p className={`text-sm font-medium mb-1 ${today ? 'text-[var(--primary)]' : 'text-gray-500'}`}>
                                                {formatted.day}
                                            </p>
                                            <p className={`text-4xl font-bold mb-1 ${today ? 'text-[var(--primary)]' : 'text-gray-900'}`}>
                                                {formatted.date}
                                            </p>
                                            <p className={`text-sm ${today ? 'text-[var(--primary)]' : 'text-gray-600'}`}>
                                                {formatted.month} {formatted.year}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}

export default function DateSelectionPage() {
    return (
        <AuthGuard>
            <DateSelectionContent />
        </AuthGuard>
    );
}
