'use client';

import { Reservation } from '@/types';

interface SuccessModalProps {
    isOpen: boolean;
    reservation: Reservation | null;
    onClose: () => void;
}

export function SuccessModal({ isOpen, reservation, onClose }: SuccessModalProps) {
    if (!isOpen || !reservation) return null;

    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <>
            {/* Backdrop */}
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                {/* Modal */}
                <div className="glass-card rounded-3xl p-8 max-w-md w-full text-center animate-fade-in">
                    {/* Success Animation */}
                    <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-[var(--success)] flex items-center justify-center animate-checkmark">
                        <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>

                    <h2 className="text-2xl font-bold mb-2 text-[var(--success)]">
                        Successfully Booked!
                    </h2>
                    <p className="text-[var(--muted)] mb-6">
                        Your Pilates session has been reserved.
                    </p>

                    {/* Booking Details */}
                    <div className="bg-[var(--card-bg)] rounded-xl p-4 mb-6 text-left space-y-2">
                        <div className="flex justify-between">
                            <span className="text-[var(--muted)]">Reservation ID</span>
                            <span className="font-mono font-bold text-[var(--accent)]">#{reservation.id}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-[var(--muted)]">Date</span>
                            <span className="font-medium">{formatDate(reservation.date.date)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-[var(--muted)]">Time</span>
                            <span className="font-medium">
                                {reservation.timeslot.start_time} - {reservation.timeslot.end_time}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-[var(--muted)]">Court</span>
                            <span className="font-medium">{reservation.court.name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-[var(--muted)]">Name</span>
                            <span className="font-medium">{reservation.user_name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-[var(--muted)]">Status</span>
                            <span className="font-bold text-[var(--success)]">✓ Paid</span>
                        </div>
                    </div>

                    {/* Action Button */}
                    <button
                        onClick={onClose}
                        className="w-full py-4 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] font-semibold hover:opacity-90 transition-opacity"
                    >
                        Make Another Booking
                    </button>
                </div>
            </div>
        </>
    );
}
