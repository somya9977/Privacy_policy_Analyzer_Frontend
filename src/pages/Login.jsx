import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getErrorMessage } from "../api/axios"

export default function Login() {
    const { user, login } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ email: "", password: "" })
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    if (user) return <Navigate to="/" replace />

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setSubmitting(true)
        try {
            await login(form.email, form.password)
            navigate("/")
        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <form onSubmit={handleSubmit} className="w-full max-w-sm bg-white p-6 rounded-xl shadow space-y-4">
                <h1 className="text-2xl font-bold">Login to PrivyScan AI</h1>

                {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>}

                <input
                    name="email"
                    type="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className="w-full border rounded-lg px-3 py-2"
                />
                <input
                    name="password"
                    type="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    className="w-full border rounded-lg px-3 py-2"
                />

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-indigo-600 text-white rounded-lg py-2 font-medium hover:bg-indigo-700 disabled:opacity-60"
                >
                    {submitting ? "Logging in..." : "Login"}
                </button>

                <p className="text-sm text-gray-600 text-center">
                    New here?{" "}
                    <Link to="/signup" className="text-indigo-600 font-medium">
                        Create account
                    </Link>
                </p>
            </form>
        </div>
    )
}