// Marinus logo mark: a basketweave of brush strokes, drawn as SVG so it stays sharp at any size.
// It uses currentColor: white on the black sidebar, black on white backgrounds.
// Pass `title` when the logo is the only thing that names the brand; otherwise it is decorative.
export default function Logo({ className = 'size-8', title }) {
  return (
    <svg
      viewBox="-62 -62 124 124"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      fill="currentColor"
    >
      <g transform="rotate(45)">
        <rect x="-42.25" y="-42.25" width="10.33" height="40" />
        <rect x="-27.42" y="-42.25" width="10.33" height="40" />
        <rect x="-12.58" y="-42.25" width="10.33" height="40" />
        <rect x="2.25" y="-42.25" width="40" height="10.33" />
        <rect x="2.25" y="-27.42" width="40" height="10.33" />
        <rect x="2.25" y="-12.58" width="40" height="10.33" />
        <rect x="-42.25" y="2.25" width="40" height="10.33" />
        <rect x="-42.25" y="17.08" width="40" height="10.33" />
        <rect x="-42.25" y="31.92" width="40" height="10.33" />
        <rect x="2.25" y="2.25" width="10.33" height="40" />
        <rect x="17.08" y="2.25" width="10.33" height="40" />
        <rect x="31.92" y="2.25" width="10.33" height="40" />
      </g>
    </svg>
  )
}
