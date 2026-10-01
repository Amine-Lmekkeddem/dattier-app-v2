import {
  AlertCircle,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react"
import { useEffect, useState } from "react"
import { useAuth } from "../context/AuthContext"
import {
  createParcelle,
  deleteParcelle,
  listParcelles,
  listRegions,
  updateParcelle,
} from "../lib/api"

const EMPTY_FORM = {
  nom: "",
  latitude: "",
  longitude: "",
  superficie_ha: "",
  region_id: "",
}

function toPayload(form) {
  return {
    nom: form.nom,
    latitude: form.latitude === "" ? null : parseFloat(form.latitude),
    longitude: form.longitude === "" ? null : parseFloat(form.longitude),
    superficie_ha: form.superficie_ha === "" ? null : parseFloat(form.superficie_ha),
    region_id: form.region_id === "" ? null : parseInt(form.region_id, 10),
  }
}

export default function ParcellesPage() {
  const { token } = useAuth()

  const [parcelles, setParcelles] = useState([])
  const [regions, setRegions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const [deleteError, setDeleteError] = useState(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const [parcellesData, regionsData] = await Promise.all([
        listParcelles(token),
        listRegions(token),
      ])
      setParcelles(parcellesData)
      setRegions(regionsData)
    } catch (err) {
      setError(err.message || "Impossible de récupérer les parcelles.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  function regionName(regionId) {
    return regions.find((r) => r.id === regionId)?.nom
  }

  function openCreateForm() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setFormError(null)
    setShowForm(true)
  }

  function openEditForm(parcelle) {
    setEditingId(parcelle.id)
    setForm({
      nom: parcelle.nom,
      latitude: parcelle.latitude ?? "",
      longitude: parcelle.longitude ?? "",
      superficie_ha: parcelle.superficie_ha ?? "",
      region_id: parcelle.region_id ?? "",
    })
    setFormError(null)
    setShowForm(true)
  }

  function closeForm() {
    setShowForm(false)
    setEditingId(null)
    setFormError(null)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    setFormError(null)

    try {
      const payload = toPayload(form)
      if (editingId) {
        await updateParcelle(token, editingId, payload)
      } else {
        await createParcelle(token, payload)
      }
      closeForm()
      await load()
    } catch (err) {
      setFormError(err.message || "Échec de l'enregistrement.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id) {
    setDeleteError(null)
    try {
      await deleteParcelle(token, id)
      await load()
    } catch (err) {
      setDeleteError(err.message || "Échec de la suppression.")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Mes parcelles</h1>
          <p className="text-sm text-gray-500">
            Gère tes parcelles pour les associer à tes diagnostics.
          </p>
        </div>
        {!showForm && (
          <button
            onClick={openCreateForm}
            className="flex items-center gap-1 bg-green-700 hover:bg-green-800 text-white text-sm font-medium px-3 py-2 rounded-lg"
          >
            <Plus size={16} />
            Nouvelle parcelle
          </button>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl shadow p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-gray-800">
              {editingId ? "Modifier la parcelle" : "Nouvelle parcelle"}
            </h2>
            <button type="button" onClick={closeForm} className="text-gray-400 hover:text-gray-600">
              <X size={18} />
            </button>
          </div>

          <div>
            <label htmlFor="parcelle-nom" className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
            <input
              id="parcelle-nom"
              required
              value={form.nom}
              onChange={(e) => setForm({ ...form, nom: e.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-600"
              placeholder="Parcelle Nord"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="parcelle-latitude" className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
              <input
                id="parcelle-latitude"
                type="number"
                step="any"
                value={form.latitude}
                onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-600"
                placeholder="33.895"
              />
            </div>
            <div>
              <label htmlFor="parcelle-longitude" className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
              <input
                id="parcelle-longitude"
                type="number"
                step="any"
                value={form.longitude}
                onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-600"
                placeholder="-5.554"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="parcelle-superficie" className="block text-sm font-medium text-gray-700 mb-1">
                Superficie (ha)
              </label>
              <input
                id="parcelle-superficie"
                type="number"
                step="any"
                value={form.superficie_ha}
                onChange={(e) => setForm({ ...form, superficie_ha: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-600"
                placeholder="2.5"
              />
            </div>
            <div>
              <label htmlFor="parcelle-region" className="block text-sm font-medium text-gray-700 mb-1">Région</label>
              <select
                id="parcelle-region"
                value={form.region_id}
                onChange={(e) => setForm({ ...form, region_id: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-600"
              >
                <option value="">—</option>
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nom}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {formError && (
            <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 rounded-lg p-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white font-medium py-2 rounded-lg transition"
          >
            {submitting ? "Enregistrement..." : editingId ? "Enregistrer" : "Créer"}
          </button>
        </form>
      )}

      {deleteError && (
        <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 rounded-lg p-3">
          <AlertCircle size={16} className="shrink-0" />
          <span>{deleteError}</span>
        </div>
      )}

      {loading && <p className="text-sm text-gray-400 text-center py-8">Chargement...</p>}

      {!loading && error && (
        <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 rounded-lg p-3">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && parcelles.length === 0 && (
        <p className="text-sm text-gray-500 text-center py-8">
          Aucune parcelle pour l'instant.
        </p>
      )}

      {!loading && !error && parcelles.length > 0 && (
        <div className="space-y-3">
          {parcelles.map((p) => (
            <div key={p.id} className="bg-white rounded-xl shadow p-4 flex items-center justify-between">
              <div>
                <div className="font-medium text-gray-800">{p.nom}</div>
                <div className="text-sm text-gray-500 flex items-center gap-1">
                  {p.latitude != null && p.longitude != null && (
                    <>
                      <MapPin size={14} />
                      {p.latitude.toFixed(4)}, {p.longitude.toFixed(4)}
                      {" · "}
                    </>
                  )}
                  {regionName(p.region_id) || "Aucune région"}
                  {p.superficie_ha != null && ` · ${p.superficie_ha} ha`}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => openEditForm(p)}
                  className="text-gray-400 hover:text-gray-700"
                  aria-label={`Modifier ${p.nom}`}
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="text-gray-400 hover:text-red-700"
                  aria-label={`Supprimer ${p.nom}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}