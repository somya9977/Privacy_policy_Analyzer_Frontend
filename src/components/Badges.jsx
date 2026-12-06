const STATUS_STYLES = {
    processing: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
    failed: "bg-red-100 text-red-700",
}

const RISK_STYLES = {
    Low: "bg-green-100 text-green-700",
    Medium: "bg-amber-100 text-amber-700",
    High: "bg-red-100 text-red-700",
}

export function StatusBadge({ status }) {
    return (
        <span className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${STATUS_STYLES[status] || "bg-gray-100 text-gray-700"}`}>
            {status === "processing" ? "Scanning..." : status}
        </span>
    )
}

export function RiskBadge({ level, score }) {
    if (!level) return null
    return (
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${RISK_STYLES[level]}`}>
            {level} risk · {score}/100
        </span>
    )
}