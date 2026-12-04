// The heading block at the top of a page: optional small line above, a light title, a short
// description, and an optional action (a link or button) on the right.
export default function PageHeader({ eyebrow, title, description, action }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="text-sm text-muted">{eyebrow}</p>}
        <h1 className="mt-1 text-3xl font-light tracking-tight">{title}</h1>
        {description && <p className="mt-2 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </header>
  )
}
