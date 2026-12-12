import { useCallback, useEffect, useState } from "react"
import api, { getErrorMessage } from "../api/axios"

export default function useScans() {
    const [scans, setScans] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const refresh = useCallback(async () => {
        try {
            const res = await api.get("/scans")
            setScans(res.data.data)
            setError("")
        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        refresh()
    }, [refresh])

    // jab tak koi scan chal raha hai, har 4 sec me refresh
    const hasProcessing = scans.some((s) => s.status === "processing")
    useEffect(() => {
        if (!hasProcessing) return
        const id = setInterval(refresh, 4000)
        return () => clearInterval(id)
    }, [hasProcessing, refresh])

    return { scans, loading, error, refresh }
}