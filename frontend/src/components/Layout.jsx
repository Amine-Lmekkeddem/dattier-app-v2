import { LogOut, TreePalm } from "lucide-react"
import { NavLink } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

const navLinkClass = ({ isActive }) =>
  `text-sm font-medium pb-2 border-b-2 transition ${
    isActive
      ? "text-green-800 border-green-700"
      : "text-gray-500 border-transparent hover:text-gray-700"
  }`

export default function Layout({ children }) {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-green-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TreePalm className="text-green-700" size={22} strokeWidth={1.5} />
            <span className="font-semibold text-green-800">Dattier Disease Detection</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-gray-500">{user?.email}</span>
            <button
              onClick={logout}
              className="flex items-center gap-1 text-red-700 hover:text-red-800 font-medium"
            >
              <LogOut size={16} />
              Déconnexion
            </button>
          </div>
        </div>
        <nav className="max-w-3xl mx-auto px-4 flex gap-6">
          <NavLink to="/" end className={navLinkClass}>
            Diagnostic
          </NavLink>
          <NavLink to="/historique" className={navLinkClass}>
            Historique
          </NavLink>
          <NavLink to="/parcelles" className={navLinkClass}>
            Parcelles
          </NavLink>
          {user?.role === "admin" && (
            <NavLink to="/dashboard" className={navLinkClass}>
              Dashboard
            </NavLink>
          )}
          {(user?.role === "admin" || user?.role === "expert") && (
            <NavLink to="/relecture" className={navLinkClass}>
              Relecture
            </NavLink>
          )}
          {(user?.role === "admin" || user?.role === "expert") && (
            <NavLink to="/regions" className={navLinkClass}>
              Régions
            </NavLink>
          )}
          {user?.role === "admin" && (
            <NavLink to="/utilisateurs" className={navLinkClass}>
              Utilisateurs
            </NavLink>
          )}
        </nav>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-6">{children}</main>
    </div>
  )
}