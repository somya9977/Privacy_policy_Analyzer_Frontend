import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

export default function Navbar() {
    const { user, logout } = useAuth()

    return (
        <header className="bg-white shadow-sm px-6 py-3 flex items-center justify-between">
            <Link to="/" className="text-xl font-bold text-indigo-600">
                PrivyScan AI
            </Link>
            <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">Hi, {user.username}</span>
                <button onClick={logout} className="text-sm text-red-600 font-medium">
                    Logout
                </button>
            </div>
        </header>
    )
}