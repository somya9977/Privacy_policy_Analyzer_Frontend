import axios from "axios"

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "/api/v1",
    withCredentials: true,
})

export const getErrorMessage = (err) =>
    err.response?.data?.message || "Something went wrong. Please try again."

export default api