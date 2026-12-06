import { useCallback, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import api, { getErrorMessage } from "../api/axios"
import Navbar from "../components/Navbar"
import { StatusBadge, RiskBadge } from "../components/Badges"

function hostOf(url) {
    try {
        return new URL(url).hostname
    } catch {
        return url
    }
}

export default function Dashboard() {
    const [url, setUrl] = useState("")
    const [scans, setScans] = useState([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [formError, setFormError] = useState("")
    const [listError, setListError] = useState("")

    const fetchScans = useCallback(async () => {
        try {
            const res = await api.get("/scans")
            setScans(res.data.data)
            setListError("")
        } catch (err) {
            setListError(getErrorMessage(err))
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchScans()
    }, [fetchScans])

    // jab tak koi scan processing me hai, har 4 sec me refresh
    const hasProcessing = scans.some((s) => s.status === "processing")
    useEffect(() => {
        if (!hasProcessing) return
        const id = setInterval(fetchScans, 4000)
        return () => clearInterval(id)
    }, [hasProcessing, fetchScans])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setFormError("")
        setSubmitting(true)
        try {
            await api.post("/scans/url", { url })
            setUrl("")
            await fetchScans()
        } catch (err) {
            setFormError(getErrorMessage(err))
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />

            <main className="max-w-3xl mx-auto p-6 space-y-8">
                {/* Scan form */}
                <section className="bg-white p-6 rounded-xl shadow-sm">
                    <h2 className="text-lg font-semibold mb-1">Scan a website's privacy policy</h2>
                    <p className="text-sm text-gray-500 mb-4">
                        Enter a website address. We'll find its privacy policy and explain it in simple language.
                    </p>

                    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
                        <input
                            type="text"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="example.com"
                            required
                            className="flex-1 border rounded-lg px-3 py-2"
                        />
                        <button
                            type="submit"
                            disabled={submitting}
                            className="bg-indigo-600 text-white rounded-lg px-5 py-2 font-medium hover:bg-indigo-700 disabled:opacity-60"
                        >
                            {submitting ? "Starting..." : "Scan"}
                        </button>
                    </form>

                    {formError && (
                        <p className="mt-3 text-sm text-red-600 bg-red-50 p-2 rounded">{formError}</p>
                    )}
                </section>

                {/* History */}
                <section>
                    <h2 className="text-lg font-semibold mb-3">Your scans</h2>

                    {listError && (
                        <p className="mb-3 text-sm text-red-600 bg-red-50 p-2 rounded">{listError}</p>
                    )}

                    {loading ? (
                        <p className="text-gray-500">Loading...</p>
                    ) : scans.length === 0 ? (
                        <p className="text-gray-500 bg-white p-6 rounded-xl shadow-sm text-center">
                            No scans yet. Scan your first website above.
                        </p>
                    ) : (
                        <ul className="space-y-3">
                            {scans.map((s) => (
                                <li key={s._id}>
                                    <Link
                                        to={`/scans/${s._id}`}
                                        className="block bg-white p-4 rounded-xl shadow-sm hover:shadow transition"
                                    >
                                        <div className="flex items-center justify-between gap-3 flex-wrap">
                                            <span className="font-medium">{hostOf(s.websiteUrl)}</span>
                                            <div className="flex items-center gap-2">
                                                <RiskBadge level={s.riskLevel} score={s.riskScore} />
                                                <StatusBadge status={s.status} />
                                            </div>
                                        </div>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {new Date(s.createdAt).toLocaleString("en-IN", {
                                                dateStyle: "medium",
                                                timeStyle: "short",
                                            })}
                                        </p>
                                        {s.status === "failed" && s.errorMessage && (
                                            <p className="text-sm text-red-600 mt-2">{s.errorMessage}</p>
                                        )}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </main>
        </div>
    )
}