// One dashboard number: a small uppercase label, the number, and a line saying what it means.
// While loading the number shows a dash, so the card keeps its size.
export default function StatCard({ label, value, note, loading = false }) {
  return (
    <div className="flex flex-col border border-line bg-white p-6">
      <p className="text-xs font-medium tracking-label text-muted uppercase">{label}</p>
      <p className="mt-4 text-4xl font-light tracking-tight" aria-busy={loading || undefined}>
        {loading ? '—' : value}
      </p>
      <p className="mt-2 text-sm text-muted">{note}</p>
    </div>
  )
}
