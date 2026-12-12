import { useState } from "react"

export default function FormField({ label, id, type = "text", hint, ...props }) {
    const [show, setShow] = useState(false)
    const isPassword = type === "password"

    return (
        <div>
            <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
                {label}
            </label>
            <div className="relative">
                <input
                    id={id}
                    name={id}
                    type={isPassword && show ? "text" : type}
                    className={`w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-600/15 ${
                        isPassword ? "pr-16" : ""
                    }`}
                    {...props}
                />
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShow((s) => !s)}
                        aria-pressed={show}
                        className="absolute inset-y-0 right-3 text-sm font-medium text-slate-500 hover:text-slate-800 focus-visible:outline-none focus-visible:text-indigo-700"
                    >
                        {show ? "Hide" : "Show"}
                    </button>
                )}
            </div>
            {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
        </div>
    )
}