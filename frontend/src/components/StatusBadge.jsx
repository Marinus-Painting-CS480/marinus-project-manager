// A status shown as an outlined uppercase label. The words carry the meaning (never color alone).
// `kind` picks the translation group: projectStatus, workOrderStatus or proposalStatus.
import { useTranslation } from 'react-i18next'

export default function StatusBadge({ kind, status }) {
  const { t } = useTranslation()
  return (
    <span className="inline-block border border-line-strong px-2.5 py-1 text-xs font-medium tracking-label whitespace-nowrap uppercase">
      {t(`${kind}.${status}`)}
    </span>
  )
}
