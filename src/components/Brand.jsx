export default function Brand() {
    return (
        <div className="flex items-center gap-2.5">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
                <rect x="4.5" y="3.5" width="19" height="21" rx="3" stroke="white" strokeOpacity="0.85" />
                <path d="M9 10h10M9 20h6" stroke="white" strokeOpacity="0.55" strokeLinecap="round" />
                <path d="M9 15h10" stroke="#ffd95a" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <span className="text-lg font-semibold tracking-tight text-white">PrivyScan AI</span>
        </div>
    )
}