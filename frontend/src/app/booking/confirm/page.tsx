'use client';

import { useState, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { createReservation, processPayment } from '@/lib/api';
import { ChevronLeft, User, CheckCircle, CreditCard } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Suspense } from 'react';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';

function ConfirmationContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const dateId = searchParams.get('date_id');
    const dateStr = searchParams.get('date');
    const timeslotId = searchParams.get('timeslot_id');
    const timeStr = searchParams.get('time');
    const courtId = searchParams.get('court_id');
    const courtName = searchParams.get('court');

    const [userName, setUserName] = useState('');
    const [error, setError] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);
    const [reservationId, setReservationId] = useState<number | null>(null);

    // Auto-fill user name from localStorage
    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            try {
                const user = JSON.parse(userData);
                setUserName(user.name);
            } catch (e) {
                console.error('Failed to parse user data');
            }
        }
    }, []);

    const createMutation = useMutation({
        mutationFn: () => createReservation({
            date_id: Number(dateId),
            timeslot_id: Number(timeslotId),
            court_id: Number(courtId),
            user_name: userName, // Backend will use this as fallback, but gets name from JWT
        }, uuidv4()),
        onSuccess: (response) => {
            setReservationId(response.data.id);
            paymentMutation.mutate(response.data.id);
        },
        onError: (err: Error) => {
            setError(err.message || 'Failed to create reservation');
        },
    });

    const paymentMutation = useMutation({
        mutationFn: (id: number) => processPayment(id),
        onSuccess: () => {
            setShowSuccess(true);
        },
        onError: (err: Error) => {
            setError(err.message || 'Payment failed');
        },
    });

    const handleConfirm = () => {
        if (!userName.trim()) {
            setError('Please log in to continue');
            return;
        }
        setError('');
        createMutation.mutate();
    };

    const formatSelectedDate = () => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    };

    const isLoading = createMutation.isPending || paymentMutation.isPending;

    if (showSuccess) {
        return (
            <div className="booking-page flex items-center justify-center p-4">
                <div className="step-card max-w-md w-full text-center animate-slide-up">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center animate-checkmark">
                        <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
                    <p className="text-gray-500 mb-6">Your Pilates session has been reserved.</p>

                    <div className="bg-gray-50 rounded-xl p-4 text-left space-y-3 mb-6">
                        <div className="flex justify-between">
                            <span className="text-gray-500">Reservation ID</span>
                            <span className="font-mono font-bold text-[var(--primary)]">#{reservationId}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Date</span>
                            <span className="font-medium">{formatSelectedDate()}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Time</span>
                            <span className="font-medium">{timeStr?.replace('-', ' - ')}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Court</span>
                            <span className="font-medium">{courtName}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Name</span>
                            <span className="font-medium">{userName}</span>
                        </div>
                        <hr className="border-gray-200" />
                        <div className="flex justify-between">
                            <span className="text-gray-500">Status</span>
                            <span className="font-bold text-green-600">✓ Paid</span>
                        </div>
                    </div>

                    <button onClick={() => router.push('/booking/date')} className="btn-primary">
                        Make Another Booking
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="booking-page">
            {/* Navigation */}
            <Navbar />

            <main className="max-w-4xl mx-auto px-4 py-8 pt-24">
                {/* Progress Steps */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    {['Date', 'Time', 'Court', 'Confirm'].map((step, index) => (
                        <div key={step} className="flex items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${index <= 3 ? 'bg-[var(--primary)] text-white' : 'bg-gray-100 text-gray-400'
                                }`}>
                                {index < 3 ? '✓' : index + 1}
                            </div>
                            {index < 3 && <div className="w-8 h-0.5 mx-1 bg-[var(--primary)]" />}
                        </div>
                    ))}
                </div>

                {/* Title */}
                <div className="text-center mb-8 animate-fade-in">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-50 mb-4">
                        <CreditCard className="w-8 h-8 text-purple-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Complete Your Booking</h2>
                    <p className="text-gray-500 mt-2">Review details and proceed to payment</p>
                </div>

                {/* Booking Summary */}
                <div className="step-card animate-slide-up mb-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Booking Summary</h3>
                    <div className="space-y-3">
                        <div className="flex justify-between">
                            <span className="text-gray-500">Date</span>
                            <span className="font-medium">{formatSelectedDate()}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Time</span>
                            <span className="font-medium">{timeStr?.replace('-', ' - ')}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500">Court</span>
                            <span className="font-medium">{courtName}</span>
                        </div>
                        <hr className="border-gray-200" />
                        <div className="flex justify-between text-lg font-bold">
                            <span>Total</span>
                            <span className="text-[var(--primary)]">Rp 150.000</span>
                        </div>
                    </div>
                </div>

                {/* Name Input */}
                <div className="step-card animate-slide-up mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Name</label>
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                            <User className="h-5 w-5 text-gray-400" />
                        </span>
                        <input
                            type="text"
                            value={userName}
                            readOnly
                            disabled
                            className="input-field bg-gray-100 cursor-not-allowed"
                            placeholder="Loading user name..."
                        />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Auto-filled from your account</p>
                </div>

                {error && (
                    <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                {/* Payment Info */}
                <div className="step-card animate-slide-up mb-6 bg-blue-50 border-blue-100">
                    <p className="text-sm text-blue-600 flex items-center gap-2">
                        <span>ℹ️</span>
                        This is a mock payment. Click below to simulate a successful payment.
                    </p>
                </div>

                {/* Confirm Button */}
                <button onClick={handleConfirm} disabled={isLoading} className="btn-primary">
                    {isLoading ? (
                        <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                            </svg>
                            Processing...
                        </span>
                    ) : (
                        'Confirm & Pay'
                    )}
                </button>
            </main>
        </div>
    );
}

export default function ConfirmationPage() {
    return (
        <AuthGuard>
            <Suspense fallback={<div className="booking-page flex items-center justify-center">Loading...</div>}>
                <ConfirmationContent />
            </Suspense>
        </AuthGuard>
    );
}

