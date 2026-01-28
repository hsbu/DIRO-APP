'use client';

import { AvailableTimeslot } from '@/types';

interface TimeslotGridProps {
    timeslots: AvailableTimeslot[];
    selectedTimeslot: AvailableTimeslot | null;
    onSelectTimeslot: (timeslot: AvailableTimeslot) => void;
    isLoading?: boolean;
}

export function TimeslotGrid({
    timeslots,
    selectedTimeslot,
    onSelectTimeslot,
    isLoading,
}: TimeslotGridProps) {
    const groupByPeriod = (slots: AvailableTimeslot[]) => {
        return {
            Morning: slots.filter((s) => s.period === 'Morning'),
            Afternoon: slots.filter((s) => s.period === 'Afternoon'),
            Evening: slots.filter((s) => s.period === 'Evening'),
        };
    };

    const getPeriodIcon = (period: string) => {
        switch (period) {
            case 'Morning':
                return '🌅';
            case 'Afternoon':
                return '☀️';
            case 'Evening':
                return '🌙';
            default:
                return '⏰';
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-6">
                {['Morning', 'Afternoon', 'Evening'].map((period) => (
                    <div key={period} className="space-y-3">
                        <div className="h-6 w-24 bg-[var(--card-bg)] rounded animate-pulse" />
                        <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
                            {[...Array(4)].map((_, i) => (
                                <div
                                    key={i}
                                    className="h-16 rounded-xl bg-[var(--card-bg)] animate-pulse"
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    const grouped = groupByPeriod(timeslots);

    return (
        <div className="space-y-6">
            {Object.entries(grouped).map(([period, slots]) => (
                <div key={period} className="space-y-3 animate-fade-in">
                    <h3 className="text-sm font-semibold text-[var(--muted)] flex items-center gap-2">
                        <span>{getPeriodIcon(period)}</span>
                        {period}
                    </h3>
                    <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
                        {slots.map((slot) => {
                            const isSelected = selectedTimeslot?.id === slot.id;
                            const isAvailable = slot.available_courts > 0;

                            return (
                                <button
                                    key={slot.id}
                                    onClick={() => isAvailable && onSelectTimeslot(slot)}
                                    disabled={!isAvailable}
                                    className={`
                    relative p-3 rounded-xl flex flex-col items-center justify-center
                    transition-all duration-300 border-2
                    ${isSelected
                                            ? 'bg-[var(--primary)] border-[var(--primary)] glow-primary scale-105'
                                            : isAvailable
                                                ? 'bg-[var(--card-bg)] border-[var(--card-border)] hover:border-[var(--primary)] cursor-pointer'
                                                : 'bg-[var(--card-bg)]/50 border-[var(--card-border)]/50 cursor-not-allowed opacity-50'
                                        }
                  `}
                                >
                                    <span className={`text-sm font-bold ${isSelected ? 'text-white' : 'text-[var(--foreground)]'}`}>
                                        {slot.start_time}
                                    </span>
                                    <span className={`text-xs ${isSelected ? 'text-white/80' : 'text-[var(--muted)]'}`}>
                                        {slot.end_time}
                                    </span>
                                    <span
                                        className={`
                      mt-1 text-xs px-2 py-0.5 rounded-full
                      ${isSelected
                                                ? 'bg-white/20 text-white'
                                                : isAvailable
                                                    ? 'bg-[var(--accent)]/20 text-[var(--accent)]'
                                                    : 'bg-[var(--error)]/20 text-[var(--error)]'
                                            }
                    `}
                                    >
                                        {isAvailable ? `${slot.available_courts} left` : 'Full'}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
}
