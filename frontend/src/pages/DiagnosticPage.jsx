import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  ScanSearch,
} from "lucide-react"
import { useEffect, useState } from "react"
import { createPrediction, fetchAuthenticatedImage, listParcelles } from "../lib/api"
import { useAuth } from "../context/AuthContext"

function formatClassName(name) {
  if (!name) return ""
  return name.replaceAll("_", " ")
}

function StageBanner({ stage, qualityIssues }) {
  if (stage === "success") {
    return (
      <div className="flex items-center gap-2 text-green-800 bg-green-100 rounded-lg p-3 text-sm">
        <CheckCircle2 size={18} className="shrink-0" />
        <span>Diagnostic réussi.</span>
      </div>
    )
  }

  if (stage === "quality_rejected") {
    return (
      <div className="text-amber-800 bg-amber-100 rounded-lg p-3 text-sm">
        <div className="flex items-center gap-2 font-medium">
          <AlertTriangle size={18} className="shrink-0" />
          <span>Qualité d'image insuffisante</span>
        </div>
        {qualityIssues?.length > 0 && (
          <ul className="list-disc list-inside mt-1 ml-1 text-amber-700">
            {qualityIssues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        )}
      </div>
    )
  }

  if (stage === "ood_rejected") {
    return (
      <div className="flex items-center gap-2 text-amber-800 bg-amber-100 rounded-lg p-3 text-sm">
        <AlertTriangle size={18} className="shrink-0" />
        <span>
          Cette image ne semble pas montrer un palmier dattier reconnaissable
          par le modèle.
        </span>
      </div>
    )
  }

  return null
}

export default function DiagnosticPage() {
  const { token } = useAuth()

  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)
  const [gradcamUrl, setGradcamUrl] = useState(null)
  const [gradcamLoading, setGradcamLoading] = useState(false)

  const [parcelles, setParcelles] = useState([])
  const [selectedParcelleId, setSelectedParcelleId] = useState("")

  useEffect(() => {
    listParcelles(token)
      .then(setParcelles)
      .catch(() => {
        // Non bloquant : le diagnostic fonctionne très bien sans parcelle
        setParcelles([])
      })
  }, [token])

  // Nettoie les URLs de blob créées localement pour éviter les fuites mémoire
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  useEffect(() => {
    return () => {
      if (gradcamUrl) URL.revokeObjectURL(gradcamUrl)
    }
  }, [gradcamUrl])

  function handleFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return

    setSelectedFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    setResult(null)
    setGradcamUrl(null)
    setError(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!selectedFile) return

    setSubmitting(true)
    setError(null)
    setResult(null)
    setGradcamUrl(null)

    try {
      const data = await createPrediction(selectedFile, token, selectedParcelleId || undefined)
      setResult(data)

      if (data.stage === "success") {
        setGradcamLoading(true)
        try {
          const url = await fetchAuthenticatedImage(`/predictions/${data.id}/gradcam`, token)
          setGradcamUrl(url)
        } catch {
          // Le diagnostic a réussi même si l'affichage du Grad-CAM échoue —
          // on ne bloque pas le résultat pour autant.
        } finally {
          setGradcamLoading(false)
        }
      }
    } catch (err) {
      setError(err.message || "Échec du diagnostic.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-800">Nouveau diagnostic</h1>
        <p className="text-sm text-gray-500">
          Uploade une photo de palmier dattier pour détecter une éventuelle
          maladie ou carence.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 space-y-4">
        {parcelles.length > 0 && (
          <div>
            <label htmlFor="parcelle" className="block text-sm font-medium text-gray-700 mb-1">
              Parcelle <span className="text-gray-400 font-normal">(optionnel)</span>
            </label>
            <select
              id="parcelle"
              value={selectedParcelleId}
              onChange={(e) => setSelectedParcelleId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-600"
            >
              <option value="">Aucune parcelle</option>
              {parcelles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nom}
                </option>
              ))}
            </select>
          </div>
        )}

        <label
          htmlFor="file-upload"
          className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-lg p-8 cursor-pointer hover:border-green-500 transition"
        >
          {previewUrl ? (
            <img src={previewUrl} alt="Aperçu" className="max-h-64 rounded-lg object-contain" />
          ) : (
            <>
              <ImagePlus size={32} className="text-gray-400" />
              <span className="text-sm text-gray-500">
                Clique pour choisir une image
              </span>
            </>
          )}
          <input
            id="file-upload"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {error && (
          <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 rounded-lg p-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!selectedFile || submitting}
          className="w-full flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white font-medium py-2 rounded-lg transition"
        >
          {submitting ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <ScanSearch size={18} />
          )}
          {submitting ? "Analyse en cours..." : "Analyser"}
        </button>
      </form>

      {result && (
        <div className="bg-white rounded-xl shadow p-6 space-y-4">
          <StageBanner stage={result.stage} qualityIssues={result.quality_issues} />

          {result.stage === "success" && (
            <>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-gray-800 capitalize">
                  {formatClassName(result.predicted_class)}
                </span>
                <span className="text-gray-500">
                  ({(result.confidence * 100).toFixed(1)}% de confiance)
                </span>
              </div>

              <div>
                <p className="text-sm font-medium text-gray-600 mb-2">
                  Zones ayant guidé la décision du modèle (Grad-CAM) :
                </p>
                <div className="flex items-center justify-center bg-gray-50 rounded-lg min-h-[200px]">
                  {gradcamLoading && (
                    <Loader2 size={28} className="animate-spin text-gray-400" />
                  )}
                  {!gradcamLoading && gradcamUrl && (
                    <img
                      src={gradcamUrl}
                      alt="Carte Grad-CAM"
                      className="max-h-64 rounded-lg object-contain"
                    />
                  )}
                  {!gradcamLoading && !gradcamUrl && (
                    <span className="text-sm text-gray-400 py-8">
                      Grad-CAM indisponible.
                    </span>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}