'use client';

import { DateModel } from '@/types';

interface CalendarRibbonProps {
    dates: DateModel[];
    selectedDate: DateModel | null;
    onSelectDate: (date: DateModel) => void;
    isLoading?: boolean;
}

export function CalendarRibbon({
    dates,
    selectedDate,
    onSelectDate,
    isLoading,
}: CalendarRibbonProps) {
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return {
            day: date.toLocaleDateString('en-US', { weekday: 'short' }),
            date: date.getDate(),
            month: date.toLocaleDateString('en-US', { month: 'short' }),
        };
    };

    const isToday = (dateStr: string) => {
        const date = new Date(dateStr);
        const today = new Date();
        return date.toDateString() === today.toDateString();
    };

    if (isLoading) {
        return (
            <div className="flex gap-3 overflow-x-auto pb-4 px-2">
                {[...Array(7)].map((_, i) => (
                    <div
                        key={i}
                        className="flex-shrink-0 w-20 h-24 rounded-2xl bg-[var(--card-bg)] animate-pulse"
                    />
                ))}
            </div>
        );
    }

    return (
        <div className="flex gap-3 overflow-x-auto pb-4 px-2 scrollbar-thin">
            {dates.map((dateItem) => {
                const formatted = formatDate(dateItem.date);
                const isSelected = selectedDate?.id === dateItem.id;
                const today = isToday(dateItem.date);

                return (
                    <button
                        key={dateItem.id}
                        onClick={() => onSelectDate(dateItem)}
                        className={`
              flex-shrink-0 w-20 h-24 rounded-2xl flex flex-col items-center justify-center
              transition-all duration-300 cursor-pointer border-2
              ${isSelected
                                ? 'bg-[var(--primary)] border-[var(--primary)] glow-primary scale-105'
                                : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:border-[var(--primary)] hover:scale-102'
                            }
              ${today && !isSelected ? 'border-[var(--accent)]' : ''}
            `}
                    >
                        <span className={`text-xs font-medium ${isSelected ? 'text-white' : 'text-[var(--muted)]'}`}>
                            {formatted.day}
                        </span>
                        <span className={`text-2xl font-bold mt-1 ${isSelected ? 'text-white' : 'text-[var(--foreground)]'}`}>
                            {formatted.date}
                        </span>
                        <span className={`text-xs ${isSelected ? 'text-white/80' : 'text-[var(--muted)]'}`}>
                            {formatted.month}
                        </span>
                        {today && (
                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-[var(--accent)] rounded-full" />
                        )}
                    </button>
                );
            })}
        </div>
    );
}
