import { useState } from "react"
import { Link } from "react-router-dom"
import api, { getErrorMessage } from "../api/axios"
import { useAuth } from "../context/AuthContext"
import useScans from "../hooks/useScans"
import ScanTable from "../components/ScanTable"

function Stat({ label, value, suffix }) {
    return (
        <div className="bg-white p-5">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="mt-1 font-serif text-3xl font-medium">
                {value}
                {suffix && <span className="text-base text-slate-400">{suffix}</span>}
            </p>
        </div>
    )
}

export default function Dashboard() {
    const { user } = useAuth()
    const { scans, loading, error, refresh } = useScans()
    const [url, setUrl] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState("")

    const scored = scans.filter((s) => typeof s.riskScore === "number")
    const avg = scored.length ? Math.round(scored.reduce((a, s) => a + s.riskScore, 0) / scored.length) : null
    const highRisk = scans.filter((s) => s.riskLevel === "High").length
    const inProgress = scans.filter((s) => s.status === "processing").length

    const handleSubmit = async (e) => {
        e.preventDefault()
        setFormError("")
        setSubmitting(true)
        try {
            await api.post("/scans/url", { url })
            setUrl("")
            await refresh()
        } catch (err) {
            setFormError(getErrorMessage(err))
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <>
            <header className="mb-8">
                <h1 className="font-serif text-3xl font-medium tracking-tight">
                    Hello, {user.firstname?.trim() || user.username}
                </h1>
                <p className="mt-1 text-slate-600">Scan a website and see what its privacy policy means for you.</p>
            </header>

            {/* Scan panel */}
            <section className="rounded-2xl bg-ink p-6 text-white sm:p-8">
                <h2 className="font-serif text-2xl font-medium">Scan a website</h2>
                <p className="mt-1 max-w-xl text-sm text-white/70">
                    We find the privacy policy, read it, and explain what it means. Most scans finish within a minute.
                </p>

                <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <label htmlFor="scan-url" className="sr-only">
                        Website address
                    </label>
                    <input
                        id="scan-url"
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="example.com"
                        required
                        className="min-w-0 flex-1 rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-white placeholder:text-white/40 focus:border-marker focus:outline-none focus:ring-4 focus:ring-marker/20"
                    />
                    <button
                        type="submit"
                        disabled={submitting}
                        className="rounded-lg bg-marker px-6 py-3 font-semibold text-ink transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-marker/40 disabled:opacity-60"
                    >
                        {submitting ? "Starting..." : "Scan website"}
                    </button>
                </form>

                {formError && (
                    <p role="alert" className="mt-3 rounded-lg bg-red-500/15 px-3 py-2 text-sm text-red-200">
                        {formError}
                    </p>
                )}
            </section>

            {/* Stats */}
            <section className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-slate-200 ring-1 ring-slate-200 lg:grid-cols-4">
                <Stat label="Scans" value={loading ? "—" : scans.length} />
                <Stat label="Average risk" value={loading || avg === null ? "—" : avg} suffix={avg === null ? "" : "/100"} />
                <Stat label="High risk" value={loading ? "—" : highRisk} />
                <Stat label="In progress" value={loading ? "—" : inProgress} />
            </section>

            {/* Recent scans */}
            <section className="mt-8">
                <div className="mb-3 flex items-baseline justify-between">
                    <h2 className="font-serif text-xl font-medium">Recent scans</h2>
                    {scans.length > 5 && (
                        <Link to="/scans" className="text-sm font-medium text-indigo-700 hover:underline">
                            View all
                        </Link>
                    )}
                </div>

                {error && (
                    <p role="alert" className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                        {error}
                    </p>
                )}

                {loading ? (
                    <p className="text-slate-500">Loading...</p>
                ) : scans.length === 0 ? (
                    <div className="rounded-2xl bg-white p-8 text-center ring-1 ring-slate-200">
                        <p className="font-medium">No scans yet</p>
                        <p className="mt-1 text-sm text-slate-500">
                            Enter a website above to get your first privacy report.
                        </p>
                    </div>
                ) : (
                    <ScanTable scans={scans.slice(0, 5)} />
                )}
            </section>
        </>
    )
}