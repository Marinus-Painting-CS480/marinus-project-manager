// The app's button look, for <button>s and links alike. `primary` is solid black; the default is
// outlined. Kept apart from ButtonLink.jsx so hot reload keeps working (component files export
// only components).
const BASE =
  'focus-ring inline-flex min-h-11 items-center justify-center px-5 text-xs font-medium tracking-heading whitespace-nowrap uppercase transition-colors'
const PRIMARY = 'bg-accent text-white hover:bg-accent-dark'
const OUTLINE = 'border border-ink hover:bg-ink hover:text-white'

export const buttonClass = (primary = false) => `${BASE} ${primary ? PRIMARY : OUTLINE}`
