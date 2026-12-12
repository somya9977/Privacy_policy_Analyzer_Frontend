import { useState } from "react"
import { NavLink, Outlet } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import Brand from "./Brand"

const ICONS = {
    dashboard: (
        <>
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="12" y="3" width="5" height="7" rx="1.5" />
            <rect x="3" y="12" width="7" height="5" rx="1.5" />
            <rect x="12" y="12" width="5" height="5" rx="1.5" />
        </>
    ),
    scans: (
        <>
            <path d="M5 3h7l3 3v11H5z" />
            <path d="M12 3v3h3M8 10h4M8 13h4" />
        </>
    ),
    compare: (
        <>
            <rect x="3" y="4" width="6" height="12" rx="1.5" />
            <rect x="11" y="4" width="6" height="12" rx="1.5" />
        </>
    ),
    chat: <path d="M4 5h12v8H9l-4 3v-3H4z" />,
}

function Icon({ name }) {
    return (
        <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {ICONS[name]}
        </svg>
    )
}

const NAV = [
    { to: "/", label: "Dashboard", icon: "dashboard", end: true },
    { to: "/scans", label: "My scans", icon: "scans" },
]

const SOON = [
    { label: "Compare policies", icon: "compare" },
    { label: "Ask about a policy", icon: "chat" },
]

function SidebarContent({ onNavigate }) {
    const { user, logout } = useAuth()
    const name = user.firstname?.trim() || user.username

    return (
        <div className="flex h-full flex-col bg-ink text-white">
            <div className="px-6 py-6">
                <Brand />
            </div>

            <nav className="flex-1 space-y-1 px-3">
                {NAV.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                            `relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                                isActive
                                    ? "bg-white/10 text-white"
                                    : "text-white/65 hover:bg-white/5 hover:text-white"
                            }`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <span className="absolute inset-y-2 left-0 w-1 rounded-r bg-marker" aria-hidden="true" />
                                )}
                                <Icon name={item.icon} />
                                {item.label}
                            </>
                        )}
                    </NavLink>
                ))}

                <div className="my-3 border-t border-white/10" />

                {SOON.map((item) => (
                    <div
                        key={item.label}
                        aria-disabled="true"
                        className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/35"
                    >
                        <Icon name={item.icon} />
                        <span className="flex-1">{item.label}</span>
                        <span className="rounded-full border border-white/15 px-2 py-0.5 text-xs">Soon</span>
                    </div>
                ))}
            </nav>

            <div className="border-t border-white/10 p-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-marker font-semibold text-ink">
                        {name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{name}</p>
                        <p className="truncate text-xs text-white/50">{user.email}</p>
                    </div>
                </div>
                <button
                    onClick={logout}
                    className="mt-3 w-full rounded-lg border border-white/15 px-3 py-2 text-sm text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-marker"
                >
                    Log out
                </button>
            </div>
        </div>
    )
}

export default function AppLayout() {
    const [open, setOpen] = useState(false)

    return (
        <div className="min-h-screen bg-[#f6f7fb] text-slate-900">
            {/* desktop sidebar */}
            <aside className="fixed inset-y-0 left-0 hidden w-64 lg:block print:hidden">
                <SidebarContent />
            </aside>

            {/* mobile top bar */}
            <header className="sticky top-0 z-30 flex items-center justify-between bg-ink px-4 py-3 lg:hidden print:hidden">
                <Brand />
                <button
                    onClick={() => setOpen(true)}
                    aria-label="Open menu"
                    className="rounded-md p-2 text-white hover:bg-white/10"
                >
                    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                        <path d="M3 6h16M3 11h16M3 16h16" />
                    </svg>
                </button>
            </header>

            {/* mobile drawer */}
            {open && (
                <div className="fixed inset-0 z-40 lg:hidden">
                    <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
                    <aside className="absolute inset-y-0 left-0 w-64 shadow-xl">
                        <SidebarContent onNavigate={() => setOpen(false)} />
                    </aside>
                </div>
            )}

            <main className="lg:pl-64 print:pl-0">
                <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
                    <Outlet />
                </div>
            </main>
        </div>
    )
}