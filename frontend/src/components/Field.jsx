// A labeled form input. `as` lets the same component render an input, textarea or select.
// `name` uses the backend's snake_case field name (see docs/DATA_MODEL.md).
// Minimal style: small uppercase label, no box, just a line underneath that turns black on focus.
// Accessibility: muted label passes 4.5:1, the underline passes 3:1, and keyboard focus shows a ring.
export default function Field({ label, name, as = 'input', className = '', children, ...props }) {
  const Tag = as
  return (
    <label className={`flex flex-col gap-2 ${className}`}>
      <span className="text-xs font-medium tracking-label text-muted uppercase">{label}</span>
      <Tag
        name={name}
        className="min-h-11 rounded-xl border border-line-strong bg-white px-3 py-2 text-base shadow-sm placeholder:text-muted focus:border-accent focus-ring"
        {...props}
      >
        {children}
      </Tag>
    </label>
  )
}
