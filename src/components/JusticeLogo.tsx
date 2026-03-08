interface JusticeLogoProps {
    className?: string;
    size?: number;
}

export function JusticeLogo({ className = "", size = 28 }: JusticeLogoProps) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 64 64"
            width={size}
            height={size}
            className={className}
            aria-label="AranNeethi Justice Scale Logo"
        >
            <defs>
                <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFD700" />
                    <stop offset="50%" stopColor="#DAA520" />
                    <stop offset="100%" stopColor="#B8860B" />
                </linearGradient>
                <linearGradient id="goldGradLight" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFE44D" />
                    <stop offset="50%" stopColor="#FFD700" />
                    <stop offset="100%" stopColor="#DAA520" />
                </linearGradient>
                <filter id="glow">
                    <feGaussianBlur stdDeviation="0.5" result="blur" />
                    <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>

            {/* Central pillar / stand */}
            <rect x="30" y="18" width="4" height="30" rx="1" fill="url(#goldGrad)" />

            {/* Base */}
            <path
                d="M22 48 h20 c1 0 2 0.5 2 1.5 v1 c0 1 -1 1.5 -2 1.5 H22 c-1 0 -2 -0.5 -2 -1.5 v-1 c0 -1 1 -1.5 2 -1.5z"
                fill="url(#goldGrad)"
            />
            {/* Base top decoration */}
            <path
                d="M26 46 h12 c1 0 1.5 0.5 1.5 1 v1 H24.5 v-1 c0 -0.5 0.5 -1 1.5 -1z"
                fill="url(#goldGradLight)"
            />

            {/* Top crossbeam / balance arm */}
            <rect x="8" y="16" width="48" height="3" rx="1.5" fill="url(#goldGrad)" filter="url(#glow)" />

            {/* Center ornament (circle at top of pillar) */}
            <circle cx="32" cy="15" r="4" fill="url(#goldGradLight)" stroke="url(#goldGrad)" strokeWidth="1" />
            <circle cx="32" cy="15" r="2" fill="url(#goldGrad)" />

            {/* Left chain / strings */}
            <line x1="12" y1="19" x2="10" y2="32" stroke="url(#goldGrad)" strokeWidth="1.2" />
            <line x1="12" y1="19" x2="14" y2="32" stroke="url(#goldGrad)" strokeWidth="1.2" />

            {/* Right chain / strings */}
            <line x1="52" y1="19" x2="50" y2="32" stroke="url(#goldGrad)" strokeWidth="1.2" />
            <line x1="52" y1="19" x2="54" y2="32" stroke="url(#goldGrad)" strokeWidth="1.2" />

            {/* Left pan */}
            <path
                d="M5 32 Q5 36 12 36 Q19 36 19 32 Z"
                fill="url(#goldGradLight)"
                stroke="url(#goldGrad)"
                strokeWidth="0.8"
            />

            {/* Right pan */}
            <path
                d="M45 32 Q45 36 52 36 Q59 36 59 32 Z"
                fill="url(#goldGradLight)"
                stroke="url(#goldGrad)"
                strokeWidth="0.8"
            />

            {/* Small decorative dots on the crossbeam */}
            <circle cx="12" cy="17.5" r="1.5" fill="url(#goldGradLight)" />
            <circle cx="52" cy="17.5" r="1.5" fill="url(#goldGradLight)" />
        </svg>
    );
}
