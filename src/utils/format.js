export function hostOf(url) {
    try {
        return new URL(url).hostname.replace(/^www\./, "")
    } catch {
        return url
    }
}

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" })

export function timeAgo(dateStr) {
    const diff = (new Date(dateStr).getTime() - Date.now()) / 1000
    const abs = Math.abs(diff)
    if (abs < 60) return "just now"
    if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute")
    if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour")
    if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), "day")
    return new Date(dateStr).toLocaleDateString("en-IN", { dateStyle: "medium" })
}

export function fullDate(dateStr) {
    return new Date(dateStr).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
}