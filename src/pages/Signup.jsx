import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getErrorMessage } from "../api/axios"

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

    const input = "w-full border rounded-lg px-3 py-2"

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <form onSubmit={handleSubmit} className="w-full max-w-sm bg-white p-6 rounded-xl shadow space-y-4">
                <h1 className="text-2xl font-bold">Create your account</h1>

                {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>}

                <div className="flex gap-2">
                    <input name="firstname" placeholder="First name" value={form.firstname} onChange={handleChange} className={input} />
                    <input name="lastname" placeholder="Last name" value={form.lastname} onChange={handleChange} className={input} />
                </div>
                <input name="username" placeholder="Username" value={form.username} onChange={handleChange} required className={input} />
                <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required className={input} />
                <input name="password" type="password" placeholder="Password (min 6 characters)" value={form.password} onChange={handleChange} required minLength={6} className={input} />

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-indigo-600 text-white rounded-lg py-2 font-medium hover:bg-indigo-700 disabled:opacity-60"
                >
                    {submitting ? "Creating account..." : "Sign up"}
                </button>

                <p className="text-sm text-gray-600 text-center">
                    Already have an account?{" "}
                    <Link to="/login" className="text-indigo-600 font-medium">
                        Login
                    </Link>
                </p>
            </form>
        </div>
    )
}