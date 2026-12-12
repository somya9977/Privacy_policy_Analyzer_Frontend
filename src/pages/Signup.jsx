import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getErrorMessage } from "../api/axios"
import AuthLayout from "../components/AuthLayout"
import FormField from "../components/FormField"

export default function Signup() {
    const { user, signup } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({
        firstname: "",
        lastname: "",
        username: "",
        email: "",
        password: "",
    })
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    if (user) return <Navigate to="/" replace />

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSubmitting(true)
        try {
            await signup(form)
            navigate("/")
        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <AuthLayout>
            <h1 className="font-serif text-3xl font-medium tracking-tight">Create your account</h1>
            <p className="mt-2 text-slate-600">Find out what a website does with your data.</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                {error && (
                    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                        {error}
                    </p>
                )}

                <div className="grid grid-cols-2 gap-3">
                    <FormField label="First name" id="firstname" autoComplete="given-name" value={form.firstname} onChange={handleChange} />
                    <FormField label="Last name" id="lastname" autoComplete="family-name" value={form.lastname} onChange={handleChange} />
                </div>
                <FormField
                    label="Username"
                    id="username"
                    autoComplete="username"
                    value={form.username}
                    onChange={handleChange}
                    required
                    hint="3 to 20 characters: letters, numbers, underscore."
                />
                <FormField
                    label="Email"
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                />
                <FormField
                    label="Password"
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                    hint="At least 6 characters."
                />

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-ink px-4 py-2.5 font-medium text-white transition hover:bg-ink-soft focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-600/30 disabled:opacity-60"
                >
                    {submitting ? "Creating account..." : "Create account"}
                </button>
            </form>

            <p className="mt-6 text-sm text-slate-600">
                Already have an account?{" "}
                <Link to="/login" className="font-medium text-indigo-700 underline underline-offset-4 hover:text-indigo-900">
                    Log in
                </Link>
            </p>
        </AuthLayout>
    )
}