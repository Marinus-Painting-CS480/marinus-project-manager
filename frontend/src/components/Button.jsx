const VARIANTS = {
  primary: 'bg-accent text-white hover:bg-accent-dark',
  secondary: 'border border-line-strong bg-white text-ink hover:bg-surface',
  ghost: 'text-muted hover:bg-surface hover:text-ink',
}

export default function Button({ variant = 'primary', className = '', ...props }) {
  return (
    <button
      className={`focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
