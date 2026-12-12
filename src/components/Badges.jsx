const STATUS = {
    processing: { label: "Scanning", dot: "bg-blue-500 motion-safe:animate-pulse", text: "text-blue-700" },
    completed: { label: "Completed", dot: "bg-emerald-500", text: "text-emerald-700" },
    failed: { label: "Failed", dot: "bg-red-500", text: "text-red-700" },
}

const RISK = {
    Low: { bar: "bg-emerald-500", text: "text-emerald-700" },
    Medium: { bar: "bg-amber-500", text: "text-amber-700" },
    High: { bar: "bg-red-500", text: "text-red-700" },
}

export function StatusBadge({ status }) {
    const s = STATUS[status] || { label: status, dot: "bg-slate-400", text: "text-slate-600" }
    return (
        <span className={`inline-flex items-center gap-1.5 text-sm font-medium ${s.text}`}>
            <span className={`h-2 w-2 rounded-full ${s.dot}`} aria-hidden="true" />
            {s.label}
        </span>
    )
}

export function RiskMeter({ level, score }) {
    if (!level) return <span className="text-slate-400">—</span>
    const c = RISK[level] || RISK.Medium
    return (
        <div className="flex items-center gap-3">
            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                <div className={`h-full rounded-full ${c.bar}`} style={{ width: `${score}%` }} />
            </div>
            <span className={`text-sm font-semibold tabular-nums ${c.text}`}>{score}</span>
            <span className="text-xs text-slate-500">{level}</span>
        </div>
    )
}