// A plain table with the app's hairline rows. On phones it scrolls sideways inside its own box
// instead of making the whole page scroll.
export default function Table({ columns, children }) {
  return (
    <div className="-mx-6 overflow-x-auto px-6 sm:mx-0 sm:px-0">
      <table className="w-full min-w-xl border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={`py-3 pr-4 text-xs font-medium tracking-label text-muted uppercase last:pr-0 ${
                  column.align === 'right' ? 'text-right' : ''
                }`}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  )
}

export function Cell({ align, className = '', children }) {
  return (
    <td
      className={`py-4 pr-4 align-top last:pr-0 ${align === 'right' ? 'text-right' : ''} ${className}`}
    >
      {children}
    </td>
  )
}
