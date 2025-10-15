import create from 'zustand'

type AuthState = {
    token: string | null
    setToken: (t: string | null) => void
    logout: () => void
}

export const useAuth = create<AuthState>((set) => ({
    token: typeof window !== 'undefined' ? localStorage.getItem('token') : null,
    setToken: (token) => {
        if (token) localStorage.setItem('token', token)
        else localStorage.removeItem('token')
        set({ token })
    },
    logout: () => {
        localStorage.removeItem('token')
        set({ token: null })
    },
}))
