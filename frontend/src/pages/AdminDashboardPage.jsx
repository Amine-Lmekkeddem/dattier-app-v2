import { AlertCircle, AlertTriangle, Download, ImageOff, Loader2 } from "lucide-react"
import "leaflet/dist/leaflet.css"
import { useEffect, useState } from "react"
import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { useAuth } from "../context/AuthContext"
import { fetchDiseaseBreakdown, fetchRegionBreakdown, fetchTimeline } from "../lib/api"
import { generateDashboardPdf } from "../lib/pdfReport"

// Au-delà de ce taux de rejet global (qualité + hors-sujet), on affiche
// un bandeau d'alerte — seuil simple et fixe pour l'instant, pourrait
// devenir configurable par l'admin plus tard.
const REJECTION_RATE_ALERT_THRESHOLD = 0.15

// Centre approximatif du Maroc, utilisé tant qu'aucune région n'a de
// coordonnées calculables (aucune parcelle géolocalisée pour l'instant).
const MOROCCO_CENTER = [31.7, -7.09]

function formatClassName(name) {
  return name.replaceAll("_", " ")
}

function StatCard({ icon: Icon, label, value, tone = "gray" }) {
  const toneClasses = {
    gray: "text-gray-700 bg-gray-100",
    green: "text-green-800 bg-green-100",
    amber: "text-amber-800 bg-amber-100",
  }
  return (
    <div className="bg-white rounded-xl shadow p-4 flex items-center gap-3">
      <div className={`rounded-lg p-2 ${toneClasses[tone]}`}>
        <Icon size={18} />
      </div>
      <div>
        <div className="text-2xl font-bold text-gray-800">{value}</div>
        <div className="text-xs text-gray-500">{label}</div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { token, user } = useAuth()

  const [breakdown, setBreakdown] = useState(null)
  const [timeline, setTimeline] = useState(null)
  const [regionBreakdown, setRegionBreakdown] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const isAdmin = user?.role === "admin"

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    Promise.all([
      fetchDiseaseBreakdown(token),
      fetchTimeline(token, 30),
      fetchRegionBreakdown(token),
    ])
      .then(([breakdownData, timelineData, regionData]) => {
        if (!cancelled) {
          setBreakdown(breakdownData)
          setTimeline(timelineData)
          setRegionBreakdown(regionData)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Impossible de récupérer les statistiques.")
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [token, isAdmin])

  // Le useEffect ci-dessus ne fait AUCUN appel réseau si l'utilisateur
  // n'est pas admin — ce garde-fou évite bien l'appel inutile, contrairement
  // à avant où l'effet se déclenchait quoi qu'il arrive.
  if (!isAdmin) {
    return (
      <div className="flex items-center gap-2 text-sm text-amber-800 bg-amber-100 rounded-lg p-4">
        <AlertTriangle size={18} className="shrink-0" />
        <span>Cette page est réservée aux administrateurs.</span>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 size={28} className="animate-spin text-gray-400" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 rounded-lg p-3">
        <AlertCircle size={16} className="shrink-0" />
        <span>{error}</span>
      </div>
    )
  }

  const chartData = breakdown.by_disease.map((d) => ({
    name: formatClassName(d.predicted_class),
    count: d.count,
  }))

  const timelineData = timeline.points.map((p) => ({
    day: new Date(p.day).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit" }),
    count: p.count,
  }))

  const regionsWithCoords = regionBreakdown.by_region.filter(
    (r) => r.latitude != null && r.longitude != null
  )
  const regionsWithoutCoords = regionBreakdown.by_region.filter(
    (r) => r.latitude == null || r.longitude == null
  )

  const totalRejections = breakdown.rejections.quality_rejected + breakdown.rejections.ood_rejected
  const rejectionRate = breakdown.total > 0 ? totalRejections / breakdown.total : 0
  const showRejectionAlert = breakdown.total > 0 && rejectionRate > REJECTION_RATE_ALERT_THRESHOLD

  const stageData = [
    { name: "Succès", value: breakdown.total - totalRejections, color: "#15803d" },
    { name: "Qualité insuffisante", value: breakdown.rejections.quality_rejected, color: "#d97706" },
    { name: "Hors-sujet", value: breakdown.rejections.ood_rejected, color: "#b91c1c" },
  ].filter((d) => d.value > 0)

  function handleExportPdf() {
    generateDashboardPdf({ breakdown, timeline, regionBreakdown })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-sm text-gray-500">
            Vue globale, tous agents confondus.
          </p>
        </div>
        <button
          onClick={handleExportPdf}
          className="flex items-center gap-1.5 text-sm font-medium text-green-700 hover:text-green-800 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition"
        >
          <Download size={16} />
          Exporter PDF
        </button>
      </div>

      {showRejectionAlert && (
        <div className="flex items-center gap-2 text-sm text-amber-900 bg-amber-100 border border-amber-200 rounded-lg p-3">
          <AlertTriangle size={18} className="shrink-0" />
          <span>
            Taux de rejet élevé : <strong>{(rejectionRate * 100).toFixed(0)}%</strong> des
            diagnostics sont rejetés (qualité ou hors-sujet). Vérifie les conditions de prise de
            photo sur le terrain.
          </span>
        </div>
      )}

      <div className="grid grid-cols-3 gap-4">
        <StatCard icon={ImageOff} label="Total diagnostics" value={breakdown.total} tone="gray" />
        <StatCard
          icon={AlertTriangle}
          label="Qualité insuffisante"
          value={breakdown.rejections.quality_rejected}
          tone="amber"
        />
        <StatCard
          icon={AlertTriangle}
          label="Hors-sujet"
          value={breakdown.rejections.ood_rejected}
          tone="amber"
        />
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">
          Répartition succès / rejets
        </h2>
        {stageData.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">
            Aucun diagnostic pour l'instant.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={stageData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label={({ name, percent }) => `${name} : ${(percent * 100).toFixed(0)}%`}
              >
                {stageData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value, name) => [value, name]} />
              <Legend verticalAlign="bottom" />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">
          Répartition par maladie
        </h2>
        {chartData.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">
            Pas encore de diagnostic réussi.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData} margin={{ bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                label={{ value: "Maladie / état", position: "insideBottom", offset: -15 }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12 }}
                label={{ value: "Nombre de diagnostics", angle: -90, position: "insideLeft" }}
              />
              <Tooltip formatter={(value) => [value, "Diagnostics"]} />
              <Legend verticalAlign="top" height={30} />
              <Bar dataKey="count" name="Nombre de diagnostics classifiés" fill="#15803d" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">
          Diagnostics par jour (30 derniers jours)
        </h2>
        {timelineData.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">
            Aucun diagnostic sur cette période.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={timelineData} margin={{ bottom: 15, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 12 }}
                label={{ value: "Date", position: "insideBottom", offset: -10 }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12 }}
                label={{ value: "Nombre de diagnostics", angle: -90, position: "insideLeft" }}
              />
              <Tooltip formatter={(value) => [value, "Diagnostics"]} />
              <Legend verticalAlign="top" height={30} />
              <Line
                type="monotone"
                dataKey="count"
                name="Diagnostics par jour"
                stroke="#15803d"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">
          Répartition par région
        </h2>
        {regionsWithCoords.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">
            Aucune parcelle géolocalisée pour l'instant.
          </p>
        ) : (
          <div className="h-80 rounded-lg overflow-hidden">
            <MapContainer
              center={MOROCCO_CENTER}
              zoom={6}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {regionsWithCoords.map((r) => (
                <CircleMarker
                  key={r.region_id}
                  center={[r.latitude, r.longitude]}
                  radius={6 + Math.sqrt(r.count) * 4}
                  pathOptions={{ color: "#15803d", fillColor: "#22c55e", fillOpacity: 0.6 }}
                >
                  <Popup>
                    <strong>{r.region}</strong>
                    <br />
                    {r.count} diagnostic{r.count > 1 ? "s" : ""}
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </div>
        )}

        {regionsWithoutCoords.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {regionsWithoutCoords.map((r) => (
              <span
                key={r.region_id ?? "none"}
                className="text-xs bg-gray-100 text-gray-600 rounded-full px-2 py-1"
              >
                {r.region} : {r.count}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}