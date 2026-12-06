import { useAuth } from "../context/AuthContext"

export default function Dashboard() {
    const { user, logout } = useAuth()

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white shadow-sm px-6 py-3 flex items-center justify-between">
                <h1 className="text-xl font-bold text-indigo-600">PrivyScan AI</h1>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">Hi, {user.username}</span>
                    <button onClick={logout} className="text-sm text-red-600 font-medium">
                        Logout
                    </button>
                </div>
            </header>
            <main className="p-6">
                <p className="text-gray-600">Dashboard coming next step.</p>
            </main>
        </div>
    )
}