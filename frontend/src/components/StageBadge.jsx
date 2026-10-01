import { AlertTriangle, CheckCircle2 } from "lucide-react"

const STAGE_CONFIG = {
  success: {
    label: "Classifié",
    icon: CheckCircle2,
    className: "text-green-800 bg-green-100",
  },
  quality_rejected: {
    label: "Qualité insuffisante",
    icon: AlertTriangle,
    className: "text-amber-800 bg-amber-100",
  },
  ood_rejected: {
    label: "Hors-sujet",
    icon: AlertTriangle,
    className: "text-amber-800 bg-amber-100",
  },
}

export default function StageBadge({ stage }) {
  const config = STAGE_CONFIG[stage]
  if (!config) return null

  const Icon = config.icon
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium rounded-full px-2 py-0.5 ${config.className}`}
    >
      <Icon size={12} />
      {config.label}
    </span>
  )
}