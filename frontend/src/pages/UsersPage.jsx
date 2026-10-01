import { AlertCircle, AlertTriangle, KeyRound, Loader2, Users as UsersIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { useAuth } from "../context/AuthContext"
import { listUsers, resetUserPassword, updateUserRole } from "../lib/api"

const ROLE_LABELS = {
  agent: "Agent",
  expert: "Expert",
  admin: "Admin",
}

export default function UsersPage() {
  const { token, user: currentUser } = useAuth()
  const isAdmin = currentUser?.role === "admin"

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [rowErrors, setRowErrors] = useState({})
  const [updatingId, setUpdatingId] = useState(null)

  const [resetTargetId, setResetTargetId] = useState(null)
  const [newPassword, setNewPassword] = useState("")
  const [resetSubmitting, setResetSubmitting] = useState(false)
  const [resetSuccessId, setResetSuccessId] = useState(null)

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    listUsers(token)
      .then((data) => {
        if (!cancelled) setUsers(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [token, isAdmin])

  if (!isAdmin) {
    return (
      <div className="flex items-center gap-2 text-sm text-amber-800 bg-amber-100 rounded-lg p-4">
        <AlertTriangle size={18} className="shrink-0" />
        <span>Cette page est réservée aux administrateurs.</span>
      </div>
    )
  }

  async function handleRoleChange(userId, newRole) {
    setRowErrors((prev) => ({ ...prev, [userId]: null }))
    setUpdatingId(userId)
    try {
      const updated = await updateUserRole(token, userId, newRole)
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)))
    } catch (err) {
      setRowErrors((prev) => ({ ...prev, [userId]: err.message }))
    } finally {
      setUpdatingId(null)
    }
  }

  function openResetForm(userId) {
    setResetTargetId(userId)
    setNewPassword("")
    setResetSuccessId(null)
    setRowErrors((prev) => ({ ...prev, [userId]: null }))
  }

  async function handleResetSubmit(e, userId) {
    e.preventDefault()
    setResetSubmitting(true)
    setRowErrors((prev) => ({ ...prev, [userId]: null }))
    try {
      await resetUserPassword(token, userId, newPassword)
      setResetTargetId(null)
      setResetSuccessId(userId)
      setNewPassword("")
    } catch (err) {
      setRowErrors((prev) => ({ ...prev, [userId]: err.message }))
    } finally {
      setResetSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-800">Utilisateurs</h1>
        <p className="text-sm text-gray-500">
          Gestion des comptes, des rôles, et réinitialisation de mot de passe.
          Un compte ne peut pas modifier son propre rôle.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        {loading && (
          <div className="flex justify-center py-8">
            <Loader2 size={24} className="animate-spin text-gray-400" />
          </div>
        )}

        {!loading && error && (
          <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 rounded-lg p-3">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!loading && !error && users.length === 0 && (
          <div className="text-center text-sm text-gray-500 py-8">
            <UsersIcon size={24} className="mx-auto mb-2 text-gray-300" />
            Aucun utilisateur.
          </div>
        )}

        {!loading && !error && users.length > 0 && (
          <div className="space-y-3">
            {users.map((u) => {
              const isSelf = u.id === currentUser.id
              const isResetting = resetTargetId === u.id
              return (
                <div key={u.id} className="border-b border-gray-100 pb-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="font-medium text-gray-800 truncate">{u.email}</div>
                      {u.full_name && (
                        <div className="text-sm text-gray-500 truncate">{u.full_name}</div>
                      )}
                      {rowErrors[u.id] && (
                        <div className="text-xs text-red-600 mt-1">{rowErrors[u.id]}</div>
                      )}
                      {resetSuccessId === u.id && (
                        <div className="text-xs text-green-700 mt-1">
                          Mot de passe réinitialisé — communique-le à l'utilisateur.
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {updatingId === u.id && (
                        <Loader2 size={16} className="animate-spin text-gray-400" />
                      )}
                      <select
                        aria-label={`Rôle de ${u.email}`}
                        value={u.role}
                        disabled={isSelf || updatingId === u.id}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        title={isSelf ? "Tu ne peux pas modifier ton propre rôle" : undefined}
                        className="text-sm rounded-lg border border-gray-300 px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {Object.entries(ROLE_LABELS).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>

                      <button
                        onClick={() => openResetForm(u.id)}
                        className="flex items-center gap-1 text-sm text-gray-600 hover:text-green-700 font-medium px-2 py-1.5 rounded-lg hover:bg-green-50 transition"
                      >
                        <KeyRound size={14} />
                        Réinitialiser
                      </button>
                    </div>
                  </div>

                  {isResetting && (
                    <form
                      onSubmit={(e) => handleResetSubmit(e, u.id)}
                      className="mt-3 flex items-center gap-2 bg-gray-50 rounded-lg p-3"
                    >
                      <input
                        type="text"
                        required
                        minLength={8}
                        autoFocus
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Nouveau mot de passe (8 caractères min.)"
                        className="flex-1 text-sm rounded-lg border border-gray-300 px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-green-600"
                      />
                      <button
                        type="submit"
                        disabled={resetSubmitting}
                        className="flex items-center gap-1 text-sm bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white font-medium px-3 py-1.5 rounded-lg transition"
                      >
                        {resetSubmitting ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          "Valider"
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setResetTargetId(null)}
                        className="text-sm text-gray-500 hover:text-gray-700 px-2"
                      >
                        Annuler
                      </button>
                    </form>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
