'use client';

import { AvailableCourt } from '@/types';

interface CourtFloorPlanProps {
    courts: AvailableCourt[];
    selectedCourt: AvailableCourt | null;
    onSelectCourt: (court: AvailableCourt) => void;
    isLoading?: boolean;
}

export function CourtFloorPlan({
    courts,
    selectedCourt,
    onSelectCourt,
    isLoading,
}: CourtFloorPlanProps) {
    if (isLoading) {
        return (
            <div className="glass-card p-6">
                <div className="grid grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => (
                        <div
                            key={i}
                            className="aspect-square rounded-2xl bg-[var(--card-bg)] animate-pulse"
                        />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="glass-card p-6 animate-fade-in">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[var(--muted)]">
                    🏢 Studio Floor Plan
                </h3>
                <div className="flex gap-4 text-xs">
                    <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded bg-[var(--accent)]" />
                        Available
                    </span>
                    <span className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded bg-[var(--error)]/50" />
                        Booked
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
                {courts.map((court) => {
                    const isSelected = selectedCourt?.id === court.id;
                    const isAvailable = court.is_available;

                    return (
                        <button
                            key={court.id}
                            onClick={() => isAvailable && onSelectCourt(court)}
                            disabled={!isAvailable}
                            className={`
                relative aspect-square rounded-2xl flex flex-col items-center justify-center
                transition-all duration-300 border-2
                ${isSelected
                                    ? 'bg-[var(--accent)] border-[var(--accent)] glow-accent scale-105'
                                    : isAvailable
                                        ? 'bg-[var(--card-bg)] border-[var(--card-border)] hover:border-[var(--accent)] cursor-pointer hover:scale-102'
                                        : 'bg-[var(--error)]/10 border-[var(--error)]/30 cursor-not-allowed'
                                }
              `}
                        >
                            {/* Court visualization */}
                            <div
                                className={`
                  w-3/4 h-3/4 rounded-lg border-2 border-dashed flex items-center justify-center
                  ${isSelected
                                        ? 'border-white/50 bg-white/10'
                                        : isAvailable
                                            ? 'border-[var(--muted)]/30 bg-[var(--muted)]/5'
                                            : 'border-[var(--error)]/20 bg-[var(--error)]/5'
                                    }
                `}
                            >
                                <span
                                    className={`
                    text-2xl font-bold
                    ${isSelected
                                            ? 'text-white'
                                            : isAvailable
                                                ? 'text-[var(--foreground)]'
                                                : 'text-[var(--error)]/50'
                                        }
                  `}
                                >
                                    {court.name.split(' ')[1]}
                                </span>
                            </div>

                            <span
                                className={`
                  absolute bottom-2 text-xs font-medium
                  ${isSelected
                                        ? 'text-white'
                                        : isAvailable
                                            ? 'text-[var(--muted)]'
                                            : 'text-[var(--error)]/50'
                                    }
                `}
                            >
                                {court.name}
                            </span>

                            {/* Status indicator */}
                            <span
                                className={`
                  absolute top-2 right-2 w-3 h-3 rounded-full
                  ${isSelected
                                        ? 'bg-white'
                                        : isAvailable
                                            ? 'bg-[var(--accent)]'
                                            : 'bg-[var(--error)]'
                                    }
                `}
                            />

                            {!isAvailable && (
                                <span className="absolute top-2 left-2 text-xs bg-[var(--error)]/80 text-white px-2 py-0.5 rounded">
                                    Booked
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
