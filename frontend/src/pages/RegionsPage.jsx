import { AlertCircle, AlertTriangle, Loader2, MapPin, Plus } from "lucide-react"
import { useEffect, useState } from "react"
import { useAuth } from "../context/AuthContext"
import { createRegion, listRegions } from "../lib/api"

export default function RegionsPage() {
  const { token, user } = useAuth()
  const isReviewer = user?.role === "admin" || user?.role === "expert"

  const [regions, setRegions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [nom, setNom] = useState("")
  const [code, setCode] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  useEffect(() => {
    if (!isReviewer) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    listRegions(token)
      .then((data) => {
        if (!cancelled) setRegions(data)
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
  }, [token, isReviewer])

  if (!isReviewer) {
    return (
      <div className="flex items-center gap-2 text-sm text-amber-800 bg-amber-100 rounded-lg p-4">
        <AlertTriangle size={18} className="shrink-0" />
        <span>Cette page est réservée aux experts et administrateurs.</span>
      </div>
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitError(null)
    setSubmitting(true)
    try {
      const created = await createRegion(token, { nom, code: code || null })
      setRegions((prev) => [...prev, created].sort((a, b) => a.nom.localeCompare(b.nom)))
      setNom("")
      setCode("")
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-800">Régions</h1>
        <p className="text-sm text-gray-500">
          Référentiel des régions — les agents choisiront parmi celles-ci en
          enregistrant leurs parcelles.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 space-y-4">
        <h2 className="text-sm font-semibold text-gray-700">Nouvelle région</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="region-nom" className="block text-sm font-medium text-gray-700 mb-1">
              Nom
            </label>
            <input
              id="region-nom"
              required
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-600"
              placeholder="Fès-Meknès"
            />
          </div>
          <div>
            <label htmlFor="region-code" className="block text-sm font-medium text-gray-700 mb-1">
              Code <span className="text-gray-400 font-normal">(optionnel)</span>
            </label>
            <input
              id="region-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-600"
              placeholder="FM"
            />
          </div>
        </div>

        {submitError && (
          <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 rounded-lg p-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white font-medium px-4 py-2 rounded-lg transition"
        >
          {submitting ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
          {submitting ? "Création..." : "Créer la région"}
        </button>
      </form>

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">
          Régions existantes ({regions.length})
        </h2>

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

        {!loading && !error && regions.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-4">Aucune région créée.</p>
        )}

        {!loading && !error && regions.length > 0 && (
          <ul className="space-y-2">
            {regions.map((r) => (
              <li
                key={r.id}
                className="flex items-center gap-2 text-sm text-gray-700 border-b border-gray-100 pb-2"
              >
                <MapPin size={14} className="text-green-700" />
                <span className="font-medium">{r.nom}</span>
                {r.code && <span className="text-gray-400">({r.code})</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}