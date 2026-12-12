function Brand() {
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

export default function AuthLayout({ children }) {
    return (
        <div className="grid min-h-screen bg-white font-sans text-slate-900 lg:grid-cols-[1.1fr_1fr]">
            <aside className="flex flex-col bg-ink px-6 py-6 text-white sm:px-10 lg:px-16 lg:py-14">
                <Brand />
                <p className="mt-3 text-sm text-white/70 lg:hidden">
                    Find a website's privacy policy and read it in plain language.
                </p>

                <div className="hidden max-w-2xl flex-1 flex-col justify-center py-12 lg:flex">
                    <h2 className="font-serif text-4xl font-medium leading-[1.1] text-balance xl:text-5xl">
                        Privacy policies, read for you.
                    </h2>
                    <p className="mt-5 max-w-md text-base leading-relaxed text-white/70">
                        Enter a website. We find its privacy policy and explain what it means for you, with the
                        exact lines as proof.
                    </p>

                    <figure className="mt-10 rounded-xl bg-ink-soft/60 p-6 ring-1 ring-white/10">
                        <p className="font-serif text-xl leading-relaxed text-white/90">
                            We may{" "}
                            <span className="hl" style={{ "--delay": "0.7s" }}>
                                share your information with advertising partners
                            </span>
                            <sup className="ml-0.5 font-sans text-marker">1</sup> and keep it{" "}
                            <span className="hl whitespace-nowrap" style={{ "--delay": "1.6s" }}>
                                for as long as necessary
                            </span>
                            <sup className="ml-0.5 font-sans text-marker">2</sup> to provide our services.
                        </p>

                        <ol className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-sm text-white/75">
                            <li className="flex gap-3">
                                <span className="font-medium text-marker">1</span>
                                <span>Advertisers may receive data about you.</span>
                            </li>
                            <li className="flex gap-3">
                                <span className="font-medium text-marker">2</span>
                                <span>No fixed time is given for how long your data is kept.</span>
                            </li>
                        </ol>

                        <figcaption className="mt-4 text-xs text-white/50">
                            Example excerpt, not from a real scan.
                        </figcaption>
                    </figure>
                </div>
            </aside>

            <main className="flex items-center justify-center px-6 py-10 sm:px-10">
                <div className="w-full max-w-sm">{children}</div>
            </main>
        </div>
    )
}