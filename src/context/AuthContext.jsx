import { createContext, useContext, useEffect, useState } from "react"
import api from "../api/axios"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    // app khulte hi check: cookie valid hai ya nahi
    useEffect(() => {
        api.get("/auth/me")
            .then((res) => setUser(res.data.data))
            .catch(() => setUser(null))
            .finally(() => setLoading(false))
    }, [])

    const login = async (email, password) => {
        const res = await api.post("/auth/login", { email, password })
        setUser(res.data.data)
    }

    const signup = async (form) => {
        await api.post("/auth/signup", form)
        await login(form.email, form.password)
    }

    const logout = async () => {
        await api.post("/auth/logout").catch(() => {})
        setUser(null)
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)