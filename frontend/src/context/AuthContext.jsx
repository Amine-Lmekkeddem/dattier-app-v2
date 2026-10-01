import { createContext, useContext, useEffect, useState } from "react"
import { fetchCurrentUser, loginRequest } from "../lib/api"

const TOKEN_STORAGE_KEY = "dattier_token"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Au chargement (ou si le token change) : vérifie que le token est
  // toujours valide en récupérant l'utilisateur courant. Si le token a
  // expiré ou est invalide, on nettoie tout proprement.
  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }
    fetchCurrentUser(token)
      .then(setUser)
      .catch(() => {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        setToken(null)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [token])

  async function login(email, password) {
    const data = await loginRequest(email, password)
    localStorage.setItem(TOKEN_STORAGE_KEY, data.access_token)
    setToken(data.access_token)
    const me = await fetchCurrentUser(data.access_token)
    setUser(me)
  }

  function logout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setToken(null)
    setUser(null)
  }

  const value = {
    token,
    user,
    login,
    logout,
    loading,
    isAuthenticated: Boolean(token && user),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error("useAuth() doit être utilisé à l'intérieur d'un <AuthProvider>")
  }
  return ctx
}