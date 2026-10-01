import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  ImageOff,
  Loader2,
  X,
} from "lucide-react"
import { useEffect, useState } from "react"
import { useAuth } from "../context/AuthContext"
import { downloadPredictionsCSV, fetchAuthenticatedImage, listPredictions } from "../lib/api"
import StageBadge from "../components/StageBadge"

const PAGE_SIZE = 10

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

const STAGE_OPTIONS = [
  { value: "", label: "Tous les statuts" },
  { value: "success", label: "Classifié" },
  { value: "quality_rejected", label: "Qualité insuffisante" },
  { value: "ood_rejected", label: "Hors-sujet" },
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

const EMPTY_FILTERS = { predictedClass: "", stage: "", startDate: "", endDate: "" }

export default function HistoriquePage() {
  const { token } = useAuth()

  const [predictions, setPredictions] = useState([])
  const [thumbnails, setThumbnails] = useState({})
  const [skip, setSkip] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState(null)

  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [showFilters, setShowFilters] = useState(false)
  const hasActiveFilters = Object.values(filters).some((v) => v !== "")

  useEffect(() => {
    setSkip(0)
  }, [filters])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    listPredictions(token, {
      skip,
      limit: PAGE_SIZE,
      predictedClass: filters.predictedClass || undefined,
      stage: filters.stage || undefined,
      startDate: filters.startDate || undefined,
      endDate: filters.endDate || undefined,
    })
      .then((data) => {
        if (!cancelled) setPredictions(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Impossible de récupérer l'historique.")
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [token, skip, filters])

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
      if (!cancelled) {
        setThumbnails(Object.fromEntries(entries))
      }
    }

    if (predictions.length > 0) {
      loadThumbnails()
    } else {
      setThumbnails({})
    }

    return () => {
      cancelled = true
    }
  }, [predictions, token])

  useEffect(() => {
    return () => {
      Object.values(thumbnails).forEach((url) => url && URL.revokeObjectURL(url))
    }
  }, [thumbnails])

  async function handleExport() {
    setExporting(true)
    setExportError(null)
    try {
      await downloadPredictionsCSV(token, {
        predictedClass: filters.predictedClass || undefined,
        stage: filters.stage || undefined,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
      })
    } catch (err) {
      setExportError(err.message || "Échec de l'export.")
    } finally {
      setExporting(false)
    }
  }

  function updateFilter(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Historique</h1>
          <p className="text-sm text-gray-500">Tes diagnostics précédents.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters((s) => !s)}
            className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg transition ${
              hasActiveFilters
                ? "text-green-800 bg-green-100 hover:bg-green-200"
                : "text-gray-600 bg-gray-100 hover:bg-gray-200"
            }`}
          >
            <Filter size={16} />
            Filtres{hasActiveFilters ? " (actifs)" : ""}
          </button>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-1.5 text-sm font-medium text-green-700 hover:text-green-800 disabled:opacity-60 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition"
          >
            {exporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            {exporting ? "Export..." : "Exporter CSV"}
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="bg-white rounded-xl shadow p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <label htmlFor="filter-class" className="block text-xs font-medium text-gray-600 mb-1">
              Classe
            </label>
            <select
              id="filter-class"
              value={filters.predictedClass}
              onChange={(e) => updateFilter("predictedClass", e.target.value)}
              className="w-full text-sm rounded-lg border border-gray-300 px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-green-600"
            >
              <option value="">Toutes les classes</option>
              {CLASS_NAMES.map((c) => (
                <option key={c} value={c}>
                  {formatClassName(c)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-stage" className="block text-xs font-medium text-gray-600 mb-1">
              Statut
            </label>
            <select
              id="filter-stage"
              value={filters.stage}
              onChange={(e) => updateFilter("stage", e.target.value)}
              className="w-full text-sm rounded-lg border border-gray-300 px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-green-600"
            >
              {STAGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-start" className="block text-xs font-medium text-gray-600 mb-1">
              Du
            </label>
            <input
              id="filter-start"
              type="date"
              value={filters.startDate}
              onChange={(e) => updateFilter("startDate", e.target.value)}
              className="w-full text-sm rounded-lg border border-gray-300 px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-green-600"
            />
          </div>

          <div>
            <label htmlFor="filter-end" className="block text-xs font-medium text-gray-600 mb-1">
              Au
            </label>
            <input
              id="filter-end"
              type="date"
              value={filters.endDate}
              onChange={(e) => updateFilter("endDate", e.target.value)}
              className="w-full text-sm rounded-lg border border-gray-300 px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-green-600"
            />
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="col-span-2 md:col-span-4 flex items-center justify-center gap-1 text-sm text-gray-500 hover:text-gray-700 pt-1"
            >
              <X size={14} />
              Réinitialiser les filtres
            </button>
          )}
        </div>
      )}

      {exportError && (
        <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 rounded-lg p-3">
          <AlertCircle size={16} className="shrink-0" />
          <span>{exportError}</span>
        </div>
      )}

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
          {hasActiveFilters
            ? "Aucun diagnostic ne correspond à ces filtres."
            : "Aucun diagnostic pour l'instant."}
        </div>
      )}

      {!loading && !error && predictions.length > 0 && (
        <div className="space-y-3">
          {predictions.map((p) => (
            <div key={p.id} className="bg-white rounded-xl shadow p-3 flex items-center gap-4">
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
                  <StageBadge stage={p.stage} />
                </div>
                <div className="text-sm text-gray-500">
                  {p.confidence != null && `${(p.confidence * 100).toFixed(1)}% de confiance · `}
                  {formatDate(p.created_at)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && (predictions.length > 0 || skip > 0) && (
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => setSkip((s) => Math.max(0, s - PAGE_SIZE))}
            disabled={skip === 0}
            className="flex items-center gap-1 text-sm font-medium text-gray-600 disabled:opacity-40 hover:text-gray-800"
          >
            <ChevronLeft size={16} />
            Précédent
          </button>
          <button
            onClick={() => setSkip((s) => s + PAGE_SIZE)}
            disabled={predictions.length < PAGE_SIZE}
            className="flex items-center gap-1 text-sm font-medium text-gray-600 disabled:opacity-40 hover:text-gray-800"
          >
            Suivant
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  )
}

