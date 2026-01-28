'use client';

interface ProgressBarProps {
    currentStep: 1 | 2 | 3 | 4;
}

const steps = [
    { step: 1, label: 'Date' },
    { step: 2, label: 'Time' },
    { step: 3, label: 'Court' },
    { step: 4, label: 'Confirm' },
];

export function ProgressBar({ currentStep }: ProgressBarProps) {
    const percentage = ((currentStep - 1) / (steps.length - 1)) * 100;

    return (
        <div className="w-full mb-8">
            {/* Progress bar */}
            <div className="relative h-2 bg-[var(--card-bg)] rounded-full overflow-hidden">
                <div
                    className="absolute left-0 top-0 h-full bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] transition-all duration-500 ease-out"
                    style={{ width: `${percentage}%` }}
                />
            </div>

            {/* Step indicators */}
            <div className="flex justify-between mt-4">
                {steps.map((s) => (
                    <div key={s.step} className="flex flex-col items-center">
                        <div
                            className={`
                w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
                transition-all duration-300
                ${currentStep >= s.step
                                    ? 'bg-[var(--primary)] text-white'
                                    : 'bg-[var(--card-bg)] text-[var(--muted)]'
                                }
                ${currentStep === s.step ? 'animate-pulse-glow scale-110' : ''}
              `}
                        >
                            {currentStep > s.step ? (
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                            ) : (
                                s.step
                            )}
                        </div>
                        <span
                            className={`
                mt-2 text-xs font-medium
                ${currentStep >= s.step ? 'text-[var(--foreground)]' : 'text-[var(--muted)]'}
              `}
                        >
                            {s.label}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
