import {
  AlertCircle,
  CheckCircle2,
  ImageOff,
  Loader2,
  PenLine,
} from "lucide-react"
import { useEffect, useState } from "react"
import { useAuth } from "../context/AuthContext"
import {
  fetchAuthenticatedImage,
  listReviewPredictions,
  submitFeedback,
} from "../lib/api"

// Mêmes 9 classes que le modèle (backend/app/ml/inference.py) — dupliquées
// ici volontairement plutôt que via un appel API, ce sont des valeurs
// figées liées à l'architecture du modèle entraîné.
const CLASS_NAMES = [
  "black_scorch",
  "fusarium_wilt_bayoud",
  "healthy",
  "leaf_spots",
  "magnesium_deficiency",
  "manganese_deficiency",
  "parlatoria_blanca",
  "potassium_deficiency",
  "rachis_blight",
]

function formatClassName(name) {
  if (!name) return "—"
  return name.replaceAll("_", " ")
}

function formatDate(isoString) {
  return new Date(isoString).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function CorrectionForm({ prediction, onSubmitted }) {
  const { token } = useAuth()
  const [correctedClass, setCorrectedClass] = useState(prediction.corrected_class || "")
  const [comment, setComment] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!correctedClass) return

    setSubmitting(true)
    setError(null)
    try {
      await submitFeedback(token, prediction.id, {
        corrected_class: correctedClass,
        comment: comment || null,
      })
      onSubmitted(correctedClass)
    } catch (err) {
      setError(err.message || "Échec de l'enregistrement.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-3 pt-3 border-t border-gray-100 space-y-2">
      <div>
        <label
          htmlFor={`corrected-class-${prediction.id}`}
          className="block text-xs font-medium text-gray-600 mb-1"
        >
          Classe correcte
        </label>
        <select
          id={`corrected-class-${prediction.id}`}
          value={correctedClass}
          onChange={(e) => setCorrectedClass(e.target.value)}
          required
          className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
        >
          <option value="">— Choisir —</option>
          {CLASS_NAMES.map((c) => (
            <option key={c} value={c}>
              {formatClassName(c)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor={`comment-${prediction.id}`}
          className="block text-xs font-medium text-gray-600 mb-1"
        >
          Commentaire (optionnel)
        </label>
        <textarea
          id={`comment-${prediction.id}`}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={2}
          className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
          placeholder="Ex : confusion classique avec la carence en magnésium"
        />
      </div>

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-red-700 bg-red-50 rounded-lg p-2">
          <AlertCircle size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || !correctedClass}
        className="flex items-center gap-1.5 bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white text-sm font-medium px-3 py-1.5 rounded-lg transition"
      >
        {submitting && <Loader2 size={14} className="animate-spin" />}
        {submitting ? "Enregistrement..." : "Enregistrer la correction"}
      </button>
    </form>
  )
}

export default function ReviewPage() {
  const { token, user } = useAuth()
  const isReviewer = user?.role === "admin" || user?.role === "expert"

  const [predictions, setPredictions] = useState([])
  const [thumbnails, setThumbnails] = useState({})
  const [onlyPending, setOnlyPending] = useState(true)
  const [expandedId, setExpandedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isReviewer) {
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    listReviewPredictions(token, { onlyPending })
      .then((data) => {
        if (!cancelled) setPredictions(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Impossible de récupérer la file de relecture.")
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [token, isReviewer, onlyPending])

  useEffect(() => {
    let cancelled = false

    async function loadThumbnails() {
      const entries = await Promise.all(
        predictions.map(async (p) => {
          try {
            const url = await fetchAuthenticatedImage(`/predictions/${p.id}/image`, token)
            return [p.id, url]
          } catch {
            return [p.id, null]
          }
        })
      )
      if (!cancelled) setThumbnails(Object.fromEntries(entries))
    }

    if (predictions.length > 0) loadThumbnails()
    else setThumbnails({})

    return () => {
      cancelled = true
    }
  }, [predictions, token])

  useEffect(() => {
    return () => {
      Object.values(thumbnails).forEach((url) => url && URL.revokeObjectURL(url))
    }
  }, [thumbnails])

  if (!isReviewer) {
    return (
      <div className="bg-white rounded-xl shadow p-6 text-center text-sm text-gray-600">
        Cette page est réservée aux experts et administrateurs.
      </div>
    )
  }

  function handleSubmitted(predictionId, correctedClass) {
    setPredictions((prev) =>
      prev.map((p) =>
        p.id === predictionId ? { ...p, has_feedback: true, corrected_class: correctedClass } : p
      )
    )
    setExpandedId(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Relecture</h1>
          <p className="text-sm text-gray-500">
            Corrige les diagnostics des agents — alimente le futur ré-entraînement du modèle.
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <input
            type="checkbox"
            checked={onlyPending}
            onChange={(e) => setOnlyPending(e.target.checked)}
            className="rounded"
          />
          Non corrigés seulement
        </label>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <Loader2 size={28} className="animate-spin text-gray-400" />
        </div>
      )}

      {!loading && error && (
        <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 rounded-lg p-3">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && predictions.length === 0 && (
        <div className="text-center text-sm text-gray-500 py-12">
          {onlyPending
            ? "Aucun diagnostic en attente de relecture."
            : "Aucun diagnostic à relire pour l'instant."}
        </div>
      )}

      {!loading && !error && predictions.length > 0 && (
        <div className="space-y-3">
          {predictions.map((p) => (
            <div key={p.id} className="bg-white rounded-xl shadow p-3">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 shrink-0 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden">
                  {thumbnails[p.id] ? (
                    <img src={thumbnails[p.id]} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <ImageOff size={20} className="text-gray-300" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-gray-800 capitalize">
                      {formatClassName(p.predicted_class)}
                    </span>
                    {p.has_feedback && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-green-800 bg-green-100 rounded-full px-2 py-0.5">
                        <CheckCircle2 size={12} />
                        Corrigé : {formatClassName(p.corrected_class)}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-500">
                    {p.agent_email} ·{" "}
                    {p.confidence != null && `${(p.confidence * 100).toFixed(1)}% · `}
                    {formatDate(p.created_at)}
                  </div>
                </div>

                <button
                  onClick={() => setExpandedId(expandedId === p.id ? null : p.id)}
                  className="flex items-center gap-1 text-sm font-medium text-green-700 hover:text-green-800 shrink-0"
                >
                  <PenLine size={16} />
                  {p.has_feedback ? "Modifier" : "Corriger"}
                </button>
              </div>

              {expandedId === p.id && (
                <CorrectionForm
                  prediction={p}
                  onSubmitted={(correctedClass) => handleSubmitted(p.id, correctedClass)}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}