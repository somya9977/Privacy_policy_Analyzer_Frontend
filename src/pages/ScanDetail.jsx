import { useCallback, useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import api, { getErrorMessage } from "../api/axios"
import { hostOf, fullDate } from "../utils/format"

const card = "rounded-2xl bg-white ring-1 ring-slate-200"
const btn =
    "rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-600/15 disabled:opacity-60"
const btnPrimary =
    "rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-white transition hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-600/30 disabled:opacity-60"

const LEVEL_TEXT = {
    Low: "text-emerald-300",
    Medium: "text-amber-300",
    High: "text-red-300",
}

const SEVERITY = {
    Critical: { bar: "bg-red-700", text: "text-red-800" },
    High: { bar: "bg-orange-600", text: "text-orange-700" },
    Medium: { bar: "bg-amber-400", text: "text-amber-700" },
    Low: { bar: "bg-slate-300", text: "text-slate-600" },
}
const SEVERITY_ORDER = { Critical: 0, High: 1, Medium: 2, Low: 3 }
const FILTERS = ["All", "Critical", "High", "Medium", "Low"]

const TONES = {
    good: "bg-emerald-50 text-emerald-700",
    warn: "bg-amber-50 text-amber-700",
    bad: "bg-red-50 text-red-700",
    neutral: "bg-slate-100 text-slate-600",
}

const NAV = [
    ["overview", "Overview"],
    ["concerns", "Concerns"],
    ["data", "Data collected"],
    ["sharing", "Shared with"],
    ["rights", "Your choices"],
    ["score", "Score"],
]

/* ---------- chhote reusable pieces ---------- */

function Chip({ tone = "neutral", children }) {
    return (
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${TONES[tone]}`}>{children}</span>
    )
}

function Section({ id, title, intro, children }) {
    return (
        <section id={id} className="scroll-mt-16">
            <h2 className="font-serif text-2xl font-medium tracking-tight">{title}</h2>
            {intro && <p className="mt-1 max-w-prose text-sm text-slate-600">{intro}</p>}
            <div className="mt-4">{children}</div>
        </section>
    )
}

// policy ka asli quote. Sirf wahi dikhta hai jo backend ne verify kiya ho
function Excerpt({ item, open = false }) {
    if (!item?.evidence) return null

    if (!item.evidenceVerified) {
        return (
            <p className="mt-2 text-xs text-slate-400">
                A supporting quote could not be matched to the policy text, so it is not shown.
            </p>
        )
    }

    const quote = (
        <blockquote className="mt-2 border-l-2 border-marker pl-4 font-serif text-[15px] leading-relaxed text-slate-700">
            <mark className="box-decoration-clone bg-marker/40 px-0.5 text-slate-800">{item.evidence}</mark>
        </blockquote>
    )

    if (open) {
        return (
            <div>
                <p className="mt-4 text-xs font-medium text-slate-500">From the policy</p>
                {quote}
            </div>
        )
    }

    return (
        <details className="mt-2">
            <summary className="cursor-pointer text-sm font-medium text-indigo-700 hover:underline">
                See the policy text
            </summary>
            {quote}
        </details>
    )
}

/* ---------- states: loading / error / progress / failed ---------- */

function Skeleton() {
    return (
        <div className="mx-auto max-w-4xl space-y-5 motion-safe:animate-pulse" aria-label="Loading report">
            <div className="h-9 w-64 rounded bg-slate-200" />
            <div className="h-64 rounded-2xl bg-slate-200" />
            <div className="h-24 rounded-2xl bg-slate-200" />
            <div className="h-40 rounded-2xl bg-slate-200" />
        </div>
    )
}

function ErrorState({ message }) {
    return (
        <div className={`mx-auto max-w-xl p-8 text-center ${card}`}>
            <h1 className="font-serif text-2xl font-medium">This report isn't available</h1>
            <p className="mt-2 text-slate-600">{message}</p>
            <Link to="/scans" className={`mt-6 inline-block ${btnPrimary}`}>
                Back to my scans
            </Link>
        </div>
    )
}

function StepRow({ state, children }) {
    return (
        <li className="flex items-center gap-3">
            {state === "done" && (
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 7.5l2.5 2.5L11 4.5" />
                    </svg>
                </span>
            )}
            {state === "active" && (
                <span className="h-6 w-6 rounded-full border-2 border-indigo-200 border-t-indigo-600 motion-safe:animate-spin" aria-hidden="true" />
            )}
            {state === "waiting" && <span className="h-6 w-6 rounded-full border-2 border-slate-200" aria-hidden="true" />}
            <span className={state === "waiting" ? "text-slate-400" : "font-medium text-slate-800"}>{children}</span>
        </li>
    )
}

function Progress({ scan }) {
    // policyUrl tabhi aata hai jab backend policy dhoondh leta hai
    const found = Boolean(scan.policyUrl)
    return (
        <section className={`${card} p-6 sm:p-8`} aria-live="polite">
            <h2 className="font-serif text-2xl font-medium">Scan in progress</h2>
            <ul className="mt-5 space-y-4">
                <StepRow state={found ? "done" : "active"}>Finding the privacy policy</StepRow>
                <StepRow state={found ? "active" : "waiting"}>Reading it and working out the risk</StepRow>
            </ul>
            <p className="mt-6 text-sm text-slate-500">
                This page updates by itself. You can leave and come back, the scan keeps running.
            </p>
        </section>
    )
}

function Failed({ scan, onRescan, rescanning }) {
    return (
        <section className={`${card} p-6 sm:p-8`}>
            <h2 className="font-serif text-2xl font-medium">We couldn't finish this scan</h2>
            <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-red-700">
                {scan.errorMessage || "Something went wrong while scanning this website."}
            </p>

            <p className="mt-5 text-sm font-medium text-slate-800">Things to try</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                <li>Check that the website address is correct.</li>
                <li>Use the main address of the site, such as example.com.</li>
                <li>Some websites load their policy with JavaScript, which we can't read yet.</li>
            </ul>

            <div className="mt-6 flex flex-wrap gap-2">
                <button onClick={onRescan} disabled={rescanning} className={btnPrimary}>
                    {rescanning ? "Starting..." : "Try again"}
                </button>
                <Link to="/" className={btn}>
                    Back to dashboard
                </Link>
            </div>
        </section>
    )
}

/* ---------- report sections ---------- */

function Hero({ scan }) {
    const [shown, setShown] = useState(false)
    useEffect(() => {
        const t = setTimeout(() => setShown(true), 150)
        return () => clearTimeout(t)
    }, [])

    const score = scan.riskScore ?? 0
    const summary = scan.analysis?.summary

    return (
        <section id="overview" className="scroll-mt-16 rounded-2xl bg-ink p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-sm text-white/60">Privacy risk score</p>
                    <p className="font-serif text-7xl font-medium leading-none">
                        {score}
                        <span className="text-2xl text-white/40">/100</span>
                    </p>
                </div>
                <p className={`font-serif text-3xl ${LEVEL_TEXT[scan.riskLevel] || "text-white"}`}>
                    {scan.riskLevel} risk
                </p>
            </div>

            <div
                className="relative mt-8"
                role="img"
                aria-label={`Score ${score} out of 100, ${scan.riskLevel} risk`}
            >
                <div className="flex h-2.5 overflow-hidden rounded-full">
                    <div className="w-[30%] bg-emerald-400/70" />
                    <div className="w-[30%] bg-amber-400/70" />
                    <div className="w-[40%] bg-red-400/70" />
                </div>
                <div
                    className="absolute top-1/2 h-6 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-2 ring-ink transition-[left] duration-1000 ease-out motion-reduce:transition-none"
                    style={{ left: `${shown ? score : 0}%` }}
                />
            </div>
            <div className="mt-2 flex text-xs text-white/50" aria-hidden="true">
                <span className="w-[30%]">Low</span>
                <span className="w-[30%]">Medium</span>
                <span className="w-[40%]">High</span>
            </div>

            {summary && (
                <p className="mt-6 max-w-2xl font-serif text-xl leading-relaxed text-white/90">{summary}</p>
            )}
            <p className="mt-4 text-xs text-white/50">
                A higher score means there is more to be aware of in how this policy handles your data.
            </p>
        </section>
    )
}

function Glance({ a }) {
    const deletion = a.userRights?.deletionAvailable || "Unclear"
    const cells = [
        { label: "Types of data collected", value: a.dataCollected?.length ?? 0 },
        { label: "Parties it is shared with", value: a.thirdPartySharing?.length ?? 0 },
        { label: "Retention period", value: a.retention?.disclosed ? "Stated" : "Not stated" },
        { label: "You can delete your data", value: deletion },
    ]
    return (
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-slate-200 ring-1 ring-slate-200 lg:grid-cols-4">
            {cells.map((c) => (
                <div key={c.label} className="bg-white p-5">
                    <dt className="text-sm text-slate-500">{c.label}</dt>
                    <dd className="mt-1 font-serif text-2xl font-medium">{c.value}</dd>
                </div>
            ))}
        </dl>
    )
}

function SeverityFilter({ value, onChange, counts }) {
    return (
        <div
            role="group"
            aria-label="Filter concerns by severity"
            className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 print:hidden"
        >
            {FILTERS.map((f) => {
                const active = value === f
                const count = counts[f]
                const tone = active
                    ? "border-ink bg-ink text-white"
                    : count === 0
                      ? "border-slate-200 bg-white text-slate-400 hover:bg-slate-50"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"

                return (
                    <button
                        key={f}
                        type="button"
                        onClick={() => onChange(f)}
                        aria-pressed={active}
                        className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-600/20 ${tone}`}
                    >
                        {f !== "All" && (
                            <span className={`h-2 w-2 rounded-full ${SEVERITY[f].bar}`} aria-hidden="true" />
                        )}
                        {f}
                        <span className={`tabular-nums ${active ? "text-white/70" : "text-slate-400"}`}>{count}</span>
                    </button>
                )
            })}
        </div>
    )
}

function Concerns({ items = [] }) {
    const [filter, setFilter] = useState("All")

    const sorted = [...items].sort(
        (x, y) => (SEVERITY_ORDER[x.severity] ?? 4) - (SEVERITY_ORDER[y.severity] ?? 4)
    )

    const counts = { All: sorted.length }
    Object.keys(SEVERITY).forEach((sev) => {
        counts[sev] = sorted.filter((c) => c.severity === sev).length
    })

    const visible = filter === "All" ? sorted : sorted.filter((c) => c.severity === filter)

    return (
        <Section
            id="concerns"
            title="What to pay attention to"
            intro="Practices the policy describes that may matter for your privacy."
        >
            {sorted.length === 0 ? (
                <div className={`${card} p-6 text-sm text-slate-600`}>
                    No specific concerns were found in the policy text. That does not mean nothing is worth
                    checking, so read the sections below too.
                </div>
            ) : (
                <>
                    <SeverityFilter value={filter} onChange={setFilter} counts={counts} />

                    <p className="mb-3 mt-2 text-sm text-slate-500 print:hidden" aria-live="polite">
                        Showing {visible.length} of {sorted.length} concerns
                    </p>

                    {visible.length === 0 ? (
                        <div className={`${card} p-6 text-sm text-slate-600`}>
                            No {filter.toLowerCase()} concerns in this report.{" "}
                            <button
                                onClick={() => setFilter("All")}
                                className="font-medium text-indigo-700 underline underline-offset-4"
                            >
                                Show all concerns
                            </button>
                        </div>
                    ) : (
                        <ul className="space-y-4">
                            {visible.map((c, i) => {
                                const s = SEVERITY[c.severity] || SEVERITY.Low
                                return (
                                    <li key={i} className={`${card} flex overflow-hidden`}>
                                        <span className={`w-1.5 shrink-0 ${s.bar}`} aria-hidden="true" />
                                        <div className="min-w-0 p-5">
                                            <p className={`text-sm font-medium ${s.text}`}>{c.severity} concern</p>
                                            <h3 className="mt-0.5 text-lg font-semibold">{c.title}</h3>
                                            <p className="mt-2 text-slate-700">{c.explanation}</p>
                                            <Excerpt item={c} open />
                                        </div>
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </>
            )}
        </Section>
    )
}

function DataCollected({ items = [] }) {
    return (
        <Section id="data" title="Information it collects" intro="Grouped by type, in plain words.">
            {items.length === 0 ? (
                <div className={`${card} p-6 text-sm text-slate-600`}>
                    The policy does not clearly list what it collects.
                </div>
            ) : (
                <ul className={`${card} divide-y divide-slate-100`}>
                    {items.map((d, i) => (
                        <li key={i} className="p-5">
                            <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-semibold">{d.category}</h3>
                                {d.sensitive && (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                                        <span className="h-1.5 w-1.5 rounded-full bg-red-500" aria-hidden="true" />
                                        Sensitive
                                    </span>
                                )}
                            </div>
                            {d.items?.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                    {d.items.map((it, j) => (
                                        <span key={j} className="rounded-md bg-slate-100 px-2 py-1 text-sm text-slate-700">
                                            {it}
                                        </span>
                                    ))}
                                </div>
                            )}
                            <Excerpt item={d} />
                        </li>
                    ))}
                </ul>
            )}
        </Section>
    )
}

function ThirdParties({ items = [] }) {
    return (
        <Section id="sharing" title="Who it's shared with" intro="Companies or groups that may receive your data.">
            {items.length === 0 ? (
                <div className={`${card} p-6 text-sm text-slate-600`}>
                    No third-party sharing was clearly described.
                </div>
            ) : (
                <ul className={`${card} divide-y divide-slate-100`}>
                    {items.map((t, i) => (
                        <li key={i} className="p-5">
                            <h3 className="font-semibold">{t.recipient}</h3>
                            <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
                                {t.dataShared && (
                                    <>
                                        <dt className="text-slate-500">Data</dt>
                                        <dd className="text-slate-700">{t.dataShared}</dd>
                                    </>
                                )}
                                {t.purpose && (
                                    <>
                                        <dt className="text-slate-500">Reason</dt>
                                        <dd className="text-slate-700">{t.purpose}</dd>
                                    </>
                                )}
                            </dl>
                            <Excerpt item={t} />
                        </li>
                    ))}
                </ul>
            )}
        </Section>
    )
}

function Choices({ a }) {
    const ad = a.advertisingAnalytics || {}
    const ret = a.retention || {}
    const rights = a.userRights || {}
    const deletion = rights.deletionAvailable || "Unclear"
    const deletionTone = { Yes: "good", No: "bad", Unclear: "neutral" }[deletion] || "neutral"

    return (
        <Section id="rights" title="Tracking, storage and your choices">
            <div className={`${card} divide-y divide-slate-100`}>
                <div className="p-5">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">Advertising and analytics</h3>
                        <Chip tone={ad.disclosed ? "warn" : "neutral"}>{ad.disclosed ? "Disclosed" : "Not mentioned"}</Chip>
                    </div>
                    <p className="mt-2 text-sm text-slate-700">
                        {ad.disclosed
                            ? ad.details || "The policy describes advertising or analytics tracking."
                            : "The policy does not clearly mention advertising or analytics tracking."}
                    </p>
                    <Excerpt item={ad} />
                </div>

                <div className="p-5">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">How long your data is kept</h3>
                        <Chip tone={ret.disclosed ? "good" : "neutral"}>{ret.disclosed ? "Stated" : "Not stated"}</Chip>
                    </div>
                    <p className="mt-2 text-sm text-slate-700">
                        {ret.disclosed
                            ? ret.details || "The policy describes how long data is kept."
                            : "The policy does not clearly say how long your data is kept."}
                    </p>
                    <Excerpt item={ret} />
                </div>

                <div className="p-5">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">Your rights and choices</h3>
                        <Chip tone={deletionTone}>Deleting your data: {deletion}</Chip>
                    </div>
                    {rights.rights?.length > 0 ? (
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
                            {rights.rights.map((r, i) => (
                                <li key={i}>{r}</li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-2 text-sm text-slate-700">No specific user rights were identified.</p>
                    )}
                    {rights.consentInfo && <p className="mt-2 text-sm text-slate-700">{rights.consentInfo}</p>}
                    <Excerpt item={rights} />
                </div>
            </div>
        </Section>
    )
}

function Unclear({ items = [] }) {
    if (items.length === 0) return null
    return (
        <section className="rounded-2xl border border-dashed border-slate-300 p-5">
            <h2 className="font-serif text-xl font-medium">Not clear from the policy</h2>
            <p className="mt-1 text-sm text-slate-600">
                These topics were not clearly covered. That alone does not mean the website does something wrong.
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-700">
                {items.map((u, i) => (
                    <li key={i}>{u}</li>
                ))}
            </ul>
        </section>
    )
}

function Recommendations({ items = [] }) {
    if (items.length === 0) return null
    return (
        <Section id="actions" title="What you can do">
            <ul className={`${card} divide-y divide-slate-100`}>
                {items.map((r, i) => (
                    <li key={i} className="flex gap-3 p-4 text-sm text-slate-700">
                        <svg className="mt-0.5 shrink-0 text-indigo-600" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="9" cy="9" r="7" />
                            <path d="M6 9.2l2 2L12 7" />
                        </svg>
                        <span>{r}</span>
                    </li>
                ))}
            </ul>
        </Section>
    )
}

function ScoreBreakdown({ items = [], total }) {
    const max = Math.max(...items.map((b) => b.points), 1)
    return (
        <Section
            id="score"
            title="How this score was calculated"
            intro="The score comes from fixed rules, not from the AI's opinion. Each factor adds points."
        >
            <div className={`${card} p-5`}>
                {items.length === 0 ? (
                    <p className="text-sm text-slate-600">No risk factors were added to the score.</p>
                ) : (
                    <ul className="space-y-5">
                        {items.map((b, i) => (
                            <li key={i}>
                                <div className="flex items-baseline justify-between gap-3">
                                    <p className="text-sm font-medium">{b.factor}</p>
                                    <p className="text-sm font-semibold tabular-nums">+{b.points}</p>
                                </div>
                                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                                    <div className="h-full rounded-full bg-ink" style={{ width: `${(b.points / max) * 100}%` }} />
                                </div>
                                <p className="mt-1.5 text-sm text-slate-500">{b.reason}</p>
                            </li>
                        ))}
                    </ul>
                )}
                <div className="mt-5 flex items-baseline justify-between border-t border-slate-100 pt-4">
                    <p className="font-medium">Total</p>
                    <p className="font-serif text-xl font-medium tabular-nums">{total} / 100</p>
                </div>
                <p className="mt-3 text-xs text-slate-400">
                    Information that is missing from a policy only adds a small transparency penalty. It is never
                    treated as proof of a violation.
                </p>
            </div>
        </Section>
    )
}

function SectionNav() {
    return (
        <nav
            aria-label="Report sections"
            className="-mx-4 overflow-x-auto bg-[#f6f7fb]/90 px-4 py-2 backdrop-blur sm:-mx-8 sm:px-8 lg:sticky lg:top-0 lg:z-20 print:hidden"
        >
            <ul className="flex gap-1">
                {NAV.map(([id, label]) => (
                    <li key={id}>
                        <a
                            href={`#${id}`}
                            className="block whitespace-nowrap rounded-full px-3 py-1.5 text-sm text-slate-600 transition hover:bg-slate-200/70 hover:text-slate-900"
                        >
                            {label}
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    )
}

/* ---------- header + page ---------- */

function Header({ scan, onRescan, rescanning }) {
    return (
        <header>
            <Link
                to="/scans"
                className="inline-flex items-center gap-1 text-sm font-medium text-indigo-700 hover:underline print:hidden"
            >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M10 3L5 8l5 5" />
                </svg>
                All scans
            </Link>

            <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                    <h1 className="break-all font-serif text-3xl font-medium tracking-tight sm:text-4xl">
                        {hostOf(scan.websiteUrl)}
                    </h1>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
                        <span>Scanned {fullDate(scan.createdAt)}</span>
                        {scan.policyUrl && (
                            <a
                                href={scan.policyUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-indigo-700 hover:underline"
                            >
                                Open original policy
                            </a>
                        )}
                    </p>
                </div>

                <div className="flex gap-2 print:hidden">
                    {scan.status !== "processing" && (
                        <button onClick={onRescan} disabled={rescanning} className={btn}>
                            {rescanning ? "Starting..." : "Scan again"}
                        </button>
                    )}
                    {scan.status === "completed" && (
                        <button onClick={() => window.print()} className={btn}>
                            Print or save as PDF
                        </button>
                    )}
                </div>
            </div>
        </header>
    )
}

function ScanView({ scanId }) {
    const navigate = useNavigate()
    const [scan, setScan] = useState(null)
    const [error, setError] = useState("")
    const [actionError, setActionError] = useState("")
    const [rescanning, setRescanning] = useState(false)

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

    const rescan = async () => {
        setActionError("")
        setRescanning(true)
        try {
            const res = await api.post("/scans/url", { url: scan.websiteUrl })
            navigate(`/scans/${res.data.data.scanId}`)
        } catch (err) {
            setActionError(getErrorMessage(err))
        } finally {
            setRescanning(false)
        }
    }

    if (!scan) return error ? <ErrorState message={error} /> : <Skeleton />

    const a = scan.analysis || {}

    return (
        <div className="mx-auto max-w-4xl space-y-10">
            <Header scan={scan} onRescan={rescan} rescanning={rescanning} />

            {actionError && (
                <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                    {actionError}
                </p>
            )}

            {scan.status === "processing" && <Progress scan={scan} />}
            {scan.status === "failed" && <Failed scan={scan} onRescan={rescan} rescanning={rescanning} />}

            {scan.status === "completed" && (
                <>
                    <div className="space-y-4">
                        <SectionNav />
                        <Hero scan={scan} />
                        <Glance a={a} />
                    </div>

                    <Concerns items={a.concerns} />
                    <DataCollected items={a.dataCollected} />
                    <ThirdParties items={a.thirdPartySharing} />
                    <Choices a={a} />
                    <Unclear items={a.unclearOrMissing} />
                    <Recommendations items={a.recommendations} />
                    <ScoreBreakdown items={a.riskBreakdown} total={scan.riskScore} />

                    <p className="pb-8 text-center text-xs text-slate-400">
                        This report is AI-generated from the privacy policy text to help you understand it. It is not
                        legal advice and does not certify legal compliance.
                    </p>
                </>
            )}
        </div>
    )
}

export default function ScanDetail() {
    const { scanId } = useParams()
    // key: scanId badalne par poora view reset ho (rescan ke baad purani report na dikhe)
    return <ScanView key={scanId} scanId={scanId} />
}