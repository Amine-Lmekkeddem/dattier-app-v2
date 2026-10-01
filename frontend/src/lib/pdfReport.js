import { jsPDF } from "jspdf"

function formatClassName(name) {
  return name.replaceAll("_", " ")
}

/**
 * Génère un rapport PDF simple (texte, pas de graphiques) à partir des
 * données déjà chargées sur le dashboard admin. Génération 100% côté
 * client — pas de dépendance PDF supplémentaire côté backend/Docker.
 */
export function generateDashboardPdf({ breakdown, timeline, regionBreakdown }) {
  const doc = new jsPDF()
  let y = 20

  function line(text, options = {}) {
    const { size = 11, bold = false, gap = 7 } = options
    doc.setFontSize(size)
    doc.setFont("helvetica", bold ? "bold" : "normal")
    if (y > 280) {
      doc.addPage()
      y = 20
    }
    doc.text(text, 15, y)
    y += gap
  }

  line("Dattier Disease Detection — Rapport dashboard", { size: 16, bold: true, gap: 10 })
  line(`Généré le ${new Date().toLocaleString("fr-FR")}`, { size: 10, gap: 12 })

  line("Résumé", { size: 13, bold: true, gap: 8 })
  line(`Total diagnostics : ${breakdown.total}`)
  line(`Rejets qualité : ${breakdown.rejections.quality_rejected}`)
  line(`Rejets hors-sujet : ${breakdown.rejections.ood_rejected}`)
  y += 4

  line("Répartition par maladie", { size: 13, bold: true, gap: 8 })
  if (breakdown.by_disease.length === 0) {
    line("Aucun diagnostic classifié pour l'instant.")
  } else {
    breakdown.by_disease.forEach((d) => {
      line(`- ${formatClassName(d.predicted_class)} : ${d.count}`)
    })
  }
  y += 4

  line("Répartition par région", { size: 13, bold: true, gap: 8 })
  if (regionBreakdown.by_region.length === 0) {
    line("Aucune donnée régionale pour l'instant.")
  } else {
    regionBreakdown.by_region.forEach((r) => {
      line(`- ${r.region} : ${r.count}`)
    })
  }
  y += 4

  line("Diagnostics par jour (30 derniers jours)", { size: 13, bold: true, gap: 8 })
  if (timeline.points.length === 0) {
    line("Aucun diagnostic sur cette période.")
  } else {
    timeline.points.forEach((p) => {
      line(`- ${p.day} : ${p.count}`)
    })
  }

  doc.save("rapport-dashboard.pdf")
}