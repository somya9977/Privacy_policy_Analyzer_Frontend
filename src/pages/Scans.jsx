import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import useScans from "../hooks/useScans"
import ScanTable from "../components/ScanTable"
import { hostOf } from "../utils/format"

const FILTERS = [
    { value: "all", label: "All" },
    { value: "completed", label: "Completed" },
    { value: "processing", label: "In progress" },
    { value: "failed", label: "Failed" },
]

export default function Scans() {
    const { scans, loading, error } = useScans()
    const [query, setQuery] = useState("")
    const [status, setStatus] = useState("all")

    const visible = useMemo(() => {
        const q = query.trim().toLowerCase()
        return scans.filter(
            (s) =>
                (status === "all" || s.status === status) &&
                (!q || hostOf(s.websiteUrl).toLowerCase().includes(q))
        )
    }, [scans, query, status])

    return (
        <>
            <header className="mb-6">
                <h1 className="font-serif text-3xl font-medium tracking-tight">My scans</h1>
                <p className="mt-1 text-slate-600">Every website you've scanned, newest first.</p>
            </header>

            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-1 rounded-lg bg-slate-200/60 p-1" role="group" aria-label="Filter by status">
                    {FILTERS.map((f) => (
                        <button
                            key={f.value}
                            onClick={() => setStatus(f.value)}
                            aria-pressed={status === f.value}
                            className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                                status === f.value ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>

                <div>
                    <label htmlFor="search" className="sr-only">
                        Search websites
                    </label>
                    <input
                        id="search"
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search websites"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-600/15 sm:w-64"
                    />
                </div>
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
                        Scan your first website from the{" "}
                        <Link to="/" className="font-medium text-indigo-700 underline underline-offset-4">
                            dashboard
                        </Link>
                        .
                    </p>
                </div>
            ) : visible.length === 0 ? (
                <p className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 ring-1 ring-slate-200">
                    No scans match your filters.
                </p>
            ) : (
                <ScanTable scans={visible} />
            )}
        </>
    )
}