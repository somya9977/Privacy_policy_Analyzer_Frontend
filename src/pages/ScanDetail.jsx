import { useCallback, useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import api, { getErrorMessage } from "../api/axios"
import Navbar from "../components/Navbar"
import { StatusBadge } from "../components/Badges"

const RISK = {
    Low: { text: "text-green-600", bar: "bg-green-500", badge: "bg-green-100 text-green-700" },
    Medium: { text: "text-amber-600", bar: "bg-amber-500", badge: "bg-amber-100 text-amber-700" },
    High: { text: "text-red-600", bar: "bg-red-500", badge: "bg-red-100 text-red-700" },
}

function hostOf(url) {
    try {
        return new URL(url).hostname
    } catch {
        return url
    }
}

function Card({ title, children }) {
    return (
        <section className="bg-white p-5 rounded-xl shadow-sm">
            <h2 className="text-lg font-semibold mb-3">{title}</h2>
            {children}
        </section>
    )
}

// quote sirf tab dikhao jab backend ne verify kiya ho ki wo policy me sach me hai
function Evidence({ item }) {
    if (!item?.evidence) return null
    if (!item.evidenceVerified) {
        return (
            <p className="text-xs text-gray-400 mt-2">
                A supporting quote was returned but could not be verified against the policy text.
            </p>
        )
    }
    return (
        <details className="mt-2">
            <summary className="text-xs text-indigo-600 cursor-pointer">Show policy excerpt</summary>
            <blockquote className="mt-1 border-l-4 border-indigo-200 pl-3 text-sm text-gray-600 italic">
                “{item.evidence}”
            </blockquote>
        </details>
    )
}

function Empty({ children }) {
    return <p className="text-sm text-gray-500">{children}</p>
}

export default function ScanDetail() {
    const { scanId } = useParams()
    const [scan, setScan] = useState(null)
    const [error, setError] = useState("")

    const fetchScan = useCallback(async () => {
        try {
            const res = await api.get(`/scans/${scanId}`)
            setScan(res.data.data)
        } catch (err) {
            setError(getErrorMessage(err))
        }
    }, [scanId])

    useEffect(() => {
        fetchScan()
    }, [fetchScan])

    // scan chal raha hai to har 3 sec me status check
    useEffect(() => {
        if (scan?.status !== "processing") return
        const id = setInterval(fetchScan, 3000)
        return () => clearInterval(id)
    }, [scan?.status, fetchScan])

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <main className="max-w-3xl mx-auto p-6 space-y-5">
                <Link to="/" className="text-sm text-indigo-600">
                    ← Back to dashboard
                </Link>

                {error && <p className="text-red-600 bg-red-50 p-3 rounded">{error}</p>}
                {!scan && !error && <p className="text-gray-500">Loading...</p>}
                {scan && <Report scan={scan} />}
            </main>
        </div>
    )
}

function Report({ scan }) {
    const a = scan.analysis || {}

    return (
        <>
            {/* Header */}
            <div>
                <div className="flex items-center gap-3 flex-wrap">
                    <h1 className="text-2xl font-bold">{hostOf(scan.websiteUrl)}</h1>
                    <StatusBadge status={scan.status} />
                </div>
                <div className="text-sm text-gray-500 mt-1 flex gap-3 flex-wrap">
                    <span>
                        {new Date(scan.createdAt).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                        })}
                    </span>
                    {scan.policyUrl && (
                        <a
                            href={scan.policyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 underline"
                        >
                            View original policy
                        </a>
                    )}
                </div>
            </div>

            {scan.status === "processing" && (
                <Card title="Scan in progress">
                    <p className="text-sm text-gray-600">
                        We're finding and analyzing the privacy policy. This usually takes under a minute. This page
                        updates automatically.
                    </p>
                </Card>
            )}

            {scan.status === "failed" && (
                <Card title="Scan failed">
                    <p className="text-sm text-red-600">{scan.errorMessage || "Something went wrong."}</p>
                </Card>
            )}

            {scan.status === "completed" && (
                <>
                    <ScoreCard scan={scan} summary={a.summary} />
                    <Breakdown items={a.riskBreakdown} />
                    <Concerns items={a.concerns} />
                    <DataCollected items={a.dataCollected} />
                    <ThirdParties items={a.thirdPartySharing} />
                    <Practices a={a} />
                    <Unclear items={a.unclearOrMissing} />
                    <Recommendations items={a.recommendations} />

                    <p className="text-xs text-gray-400 text-center pb-6">
                        This report is AI-generated from the privacy policy text to help you understand it. It is
                        not legal advice and does not certify legal compliance.
                    </p>
                </>
            )}
        </>
    )
}

function ScoreCard({ scan, summary }) {
    const c = RISK[scan.riskLevel] || RISK.Medium
    return (
        <section className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-end justify-between flex-wrap gap-2">
                <div>
                    <p className="text-sm text-gray-500">Privacy risk score</p>
                    <p className={`text-5xl font-bold ${c.text}`}>
                        {scan.riskScore}
                        <span className="text-xl text-gray-400">/100</span>
                    </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${c.badge}`}>
                    {scan.riskLevel} risk
                </span>
            </div>

            <div className="h-2 bg-gray-100 rounded-full mt-4 overflow-hidden">
                <div className={`h-full ${c.bar}`} style={{ width: `${scan.riskScore}%` }} />
            </div>

            {summary && <p className="mt-4 text-gray-700">{summary}</p>}
        </section>
    )
}

function Breakdown({ items = [] }) {
    return (
        <Card title="Why this score?">
            {items.length === 0 ? (
                <Empty>No risk factors were added to the score.</Empty>
            ) : (
                <ul className="divide-y">
                    {items.map((b, i) => (
                        <li key={i} className="py-2 flex gap-3 justify-between">
                            <div>
                                <p className="font-medium text-sm">{b.factor}</p>
                                <p className="text-sm text-gray-500">{b.reason}</p>
                            </div>
                            <span className="text-sm font-semibold text-gray-700 whitespace-nowrap">
                                +{b.points}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
            <p className="text-xs text-gray-400 mt-3">
                The score is calculated from fixed rules. Missing information only adds a small transparency
                penalty. It is not treated as proof of a violation.
            </p>
        </Card>
    )
}

function Concerns({ items = [] }) {
    return (
        <Card title="Things to pay attention to">
            {items.length === 0 ? (
                <Empty>No specific concerns were identified in the policy text.</Empty>
            ) : (
                <ul className="space-y-4">
                    {items.map((c, i) => (
                        <li key={i} className="border rounded-lg p-3">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${(RISK[c.severity] || RISK.Low).badge}`}>
                                    {c.severity}
                                </span>
                                <p className="font-medium">{c.title}</p>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{c.explanation}</p>
                            <Evidence item={c} />
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    )
}

function DataCollected({ items = [] }) {
    return (
        <Card title="Information collected">
            {items.length === 0 ? (
                <Empty>The policy does not clearly list what it collects.</Empty>
            ) : (
                <ul className="space-y-4">
                    {items.map((d, i) => (
                        <li key={i}>
                            <div className="flex items-center gap-2">
                                <p className="font-medium">{d.category}</p>
                                {d.sensitive && (
                                    <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                                        Sensitive
                                    </span>
                                )}
                            </div>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                                {(d.items || []).map((it, j) => (
                                    <span key={j} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                                        {it}
                                    </span>
                                ))}
                            </div>
                            <Evidence item={d} />
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    )
}

function ThirdParties({ items = [] }) {
    return (
        <Card title="Who it's shared with">
            {items.length === 0 ? (
                <Empty>No third-party sharing was clearly described.</Empty>
            ) : (
                <ul className="space-y-3">
                    {items.map((t, i) => (
                        <li key={i} className="border rounded-lg p-3">
                            <p className="font-medium">{t.recipient}</p>
                            {t.dataShared && (
                                <p className="text-sm text-gray-600">
                                    <span className="text-gray-400">Data: </span>
                                    {t.dataShared}
                                </p>
                            )}
                            {t.purpose && (
                                <p className="text-sm text-gray-600">
                                    <span className="text-gray-400">Why: </span>
                                    {t.purpose}
                                </p>
                            )}
                            <Evidence item={t} />
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    )
}

function Practices({ a }) {
    const ad = a.advertisingAnalytics || {}
    const ret = a.retention || {}
    const rights = a.userRights || {}

    const deletionStyle = {
        Yes: "text-green-600",
        No: "text-red-600",
        Unclear: "text-amber-600",
    }[rights.deletionAvailable] || "text-gray-600"

    return (
        <Card title="Tracking, storage and your rights">
            <div className="space-y-5">
                <div>
                    <p className="font-medium">Advertising and analytics</p>
                    <p className="text-sm text-gray-600">
                        {ad.disclosed ? ad.details || "Disclosed in the policy." : "Not clearly mentioned in the policy."}
                    </p>
                    <Evidence item={ad} />
                </div>

                <div>
                    <p className="font-medium">How long data is kept</p>
                    <p className="text-sm text-gray-600">
                        {ret.disclosed ? ret.details || "Disclosed in the policy." : "The policy does not clearly say how long data is kept."}
                    </p>
                    <Evidence item={ret} />
                </div>

                <div>
                    <p className="font-medium">Your rights and choices</p>
                    {rights.rights?.length > 0 ? (
                        <ul className="list-disc ml-5 text-sm text-gray-600">
                            {rights.rights.map((r, i) => (
                                <li key={i}>{r}</li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-gray-600">No specific user rights were identified.</p>
                    )}
                    <p className="text-sm mt-2">
                        <span className="text-gray-500">Can you delete your data? </span>
                        <span className={`font-medium ${deletionStyle}`}>{rights.deletionAvailable || "Unclear"}</span>
                    </p>
                    {rights.consentInfo && <p className="text-sm text-gray-600 mt-1">{rights.consentInfo}</p>}
                    <Evidence item={rights} />
                </div>
            </div>
        </Card>
    )
}

function Unclear({ items = [] }) {
    if (items.length === 0) return null
    return (
        <Card title="Unclear or not mentioned">
            <p className="text-xs text-gray-500 mb-2">
                These topics were not clearly covered. That alone does not mean the website does something wrong.
            </p>
            <ul className="list-disc ml-5 text-sm text-gray-700 space-y-1">
                {items.map((u, i) => (
                    <li key={i}>{u}</li>
                ))}
            </ul>
        </Card>
    )
}

function Recommendations({ items = [] }) {
    if (items.length === 0) return null
    return (
        <Card title="What you can do">
            <ul className="list-disc ml-5 text-sm text-gray-700 space-y-1">
                {items.map((r, i) => (
                    <li key={i}>{r}</li>
                ))}
            </ul>
        </Card>
    )
}