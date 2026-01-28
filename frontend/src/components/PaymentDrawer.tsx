'use client';

import { useState } from 'react';
import { Reservation } from '@/types';

interface PaymentDrawerProps {
    isOpen: boolean;
    reservation: Reservation | null;
    onClose: () => void;
    onProcessPayment: () => Promise<void>;
    isProcessing: boolean;
}

export function PaymentDrawer({
    isOpen,
    reservation,
    onClose,
    onProcessPayment,
    isProcessing,
}: PaymentDrawerProps) {
    const [userName, setUserName] = useState('');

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
            <div
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
                onClick={onClose}
            />

            {/* Drawer */}
            <div className="fixed bottom-0 left-0 right-0 z-50 animate-fade-in">
                <div className="glass-card rounded-t-3xl p-6 max-w-lg mx-auto">
                    {/* Handle */}
                    <div className="w-12 h-1.5 bg-[var(--muted)] rounded-full mx-auto mb-6" />

                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                        💳 Payment Details
                    </h2>

                    {/* Booking Summary */}
                    <div className="bg-[var(--card-bg)] rounded-xl p-4 mb-6 space-y-3">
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
                        <hr className="border-[var(--card-border)]" />
                        <div className="flex justify-between text-lg font-bold">
                            <span>Total</span>
                            <span className="text-[var(--accent)]">Rp 150.000</span>
                        </div>
                    </div>

                    {/* Mock Payment Info */}
                    <div className="bg-[var(--primary)]/10 border border-[var(--primary)]/30 rounded-xl p-4 mb-6">
                        <p className="text-sm text-[var(--primary)] flex items-center gap-2">
                            <span>ℹ️</span>
                            This is a mock payment. Click below to simulate a successful payment.
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            disabled={isProcessing}
                            className="flex-1 py-4 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] font-semibold hover:bg-[var(--card-border)] transition-colors disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={onProcessPayment}
                            disabled={isProcessing}
                            className="flex-1 py-4 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {isProcessing ? (
                                <>
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    Processing...
                                </>
                            ) : (
                                <>Pay Now</>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
