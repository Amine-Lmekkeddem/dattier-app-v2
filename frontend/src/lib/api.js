export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1"

export async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, options)
  return response
}

export async function loginRequest(email, password) {
  const body = new URLSearchParams()
  body.append("username", email)
  body.append("password", password)

  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.detail || "Email ou mot de passe incorrect.")
  }
  return res.json()
}

export async function fetchCurrentUser(token) {
  const res = await fetch(`${API_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    throw new Error("Session invalide ou expirée.")
  }
  return res.json()
}

export async function registerRequest(email, password, fullName) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, full_name: fullName || null }),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message = Array.isArray(data.detail)
      ? data.detail.map((d) => d.msg).join(", ")
      : data.detail
    throw new Error(message || "Échec de la création du compte.")
  }
  return data
}

export async function createPrediction(file, token, parcelleId) {
  const formData = new FormData()
  formData.append("file", file)
  if (parcelleId) {
    formData.append("parcelle_id", String(parcelleId))
  }

  const res = await fetch(`${API_URL}/predictions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.detail || "Échec du diagnostic.")
  }
  return data
}

export async function fetchAuthenticatedImage(path, token) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    throw new Error("Image introuvable.")
  }
  const blob = await res.blob()
  return URL.createObjectURL(blob)
}

function buildHistoryQuery({ skip, limit, predictedClass, stage, startDate, endDate } = {}) {
  const params = new URLSearchParams()
  if (skip != null) params.set("skip", skip)
  if (limit != null) params.set("limit", limit)
  if (predictedClass) params.set("predicted_class", predictedClass)
  if (stage) params.set("stage", stage)
  if (startDate) params.set("start_date", startDate)
  if (endDate) params.set("end_date", endDate)
  return params.toString()
}

export async function listPredictions(token, filters = {}) {
  const { skip = 0, limit = 10 } = filters
  const query = buildHistoryQuery({ ...filters, skip, limit })
  const res = await fetch(`${API_URL}/predictions?${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    throw new Error("Impossible de récupérer l'historique.")
  }
  return res.json()
}

export async function downloadPredictionsCSV(token, filters = {}) {
  const query = buildHistoryQuery(filters)
  const res = await fetch(`${API_URL}/predictions/export?${query}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    throw new Error("Impossible de générer l'export CSV.")
  }
  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = "historique_diagnostics.csv"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export async function listReviewPredictions(token, { onlyPending = true } = {}) {
  const res = await fetch(`${API_URL}/predictions/review?only_pending=${onlyPending}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.detail || "Impossible de récupérer la file de relecture.")
  }
  return data
}

export async function submitFeedback(token, predictionId, payload) {
  const res = await fetch(`${API_URL}/predictions/${predictionId}/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message = Array.isArray(data.detail)
      ? data.detail.map((d) => d.msg).join(", ")
      : data.detail
    throw new Error(message || "Échec de l'envoi de la correction.")
  }
  return data
}

export async function fetchDiseaseBreakdown(token) {
  const res = await fetch(`${API_URL}/dashboard/by-disease`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.detail || "Impossible de récupérer les statistiques.")
  }
  return data
}

export async function fetchTimeline(token, days = 30) {
  const res = await fetch(`${API_URL}/dashboard/timeline?days=${days}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.detail || "Impossible de récupérer la timeline.")
  }
  return data
}

export async function fetchRegionBreakdown(token) {
  const res = await fetch(`${API_URL}/dashboard/by-region`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.detail || "Impossible de récupérer la répartition par région.")
  }
  return data
}

export async function listRegions(token) {
  const res = await fetch(`${API_URL}/regions`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    throw new Error("Impossible de récupérer les régions.")
  }
  return res.json()
}

export async function createRegion(token, payload) {
  const res = await fetch(`${API_URL}/regions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.detail || "Échec de la création de la région.")
  }
  return data
}

export async function listParcelles(token) {
  const res = await fetch(`${API_URL}/parcelles`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    throw new Error("Impossible de récupérer les parcelles.")
  }
  return res.json()
}

export async function createParcelle(token, payload) {
  const res = await fetch(`${API_URL}/parcelles`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.detail || "Échec de la création de la parcelle.")
  }
  return data
}

export async function updateParcelle(token, id, payload) {
  const res = await fetch(`${API_URL}/parcelles/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.detail || "Échec de la modification de la parcelle.")
  }
  return data
}

export async function deleteParcelle(token, id) {
  const res = await fetch(`${API_URL}/parcelles/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.detail || "Échec de la suppression de la parcelle.")
  }
}

export async function listUsers(token) {
  const res = await fetch(`${API_URL}/users`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.detail || "Impossible de récupérer les utilisateurs.")
  }
  return data
}

export async function updateUserRole(token, userId, role) {
  const res = await fetch(`${API_URL}/users/${userId}/role`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ role }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.detail || "Échec du changement de rôle.")
  }
  return data
}

export async function resetUserPassword(token, userId, newPassword) {
  const res = await fetch(`${API_URL}/users/${userId}/password`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ new_password: newPassword }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message = Array.isArray(data.detail)
      ? data.detail.map((d) => d.msg).join(", ")
      : data.detail
    throw new Error(message || "Échec de la réinitialisation du mot de passe.")
  }
  return data
}
