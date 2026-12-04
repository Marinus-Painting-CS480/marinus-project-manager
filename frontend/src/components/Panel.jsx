// A white card with a hairline border, the building block of every page.
// Pass `title` for the small uppercase heading used across the app.
export default function Panel({ title, description, action, className = '', children, ...props }) {
  return (
    <section
      className={`flex flex-col gap-6 border border-line bg-white p-6 sm:p-10 ${className}`}
      {...props}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            {title && <h2 className="text-xs font-semibold tracking-heading uppercase">{title}</h2>}
            {description && <p className="mt-2 text-sm text-muted">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

// Loading / error / empty lines inside a panel, so every page says the same thing the same way.
export function PanelStatus({ query, empty, emptyText, loadingText, errorText }) {
  if (query.isPending) {
    return (
      <p role="status" className="text-sm text-muted">
        {loadingText}
      </p>
    )
  }
  if (query.isError) {
    return (
      <p role="alert" className="text-sm text-danger">
        {errorText}
      </p>
    )
  }
  if (empty) return <p className="text-sm text-muted">{emptyText}</p>
  return null
}
