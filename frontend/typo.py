import pathlib, sys
root = pathlib.Path("frontend/src")
R = [
 ("index.css", "  --font-sans: 'Helvetica Neue', Helvetica, Arial, sans-serif;\n", ""),
 ("index.css", "--tracking-label: 0.2em;", "--tracking-label: 0.05em;"),
 ("index.css", "--tracking-heading: 0.25em;", "--tracking-heading: 0.1em;"),
 ("components/AppShell.jsx", '"text-sm font-bold tracking-heading uppercase"', '"text-xl font-bold"'),
 ("components/AppShell.jsx", '"text-xs tracking-label text-muted uppercase"', '"text-sm text-muted"'),
 ("components/Field.jsx", '"text-xs tracking-label text-muted uppercase"', '"text-xs font-medium tracking-label text-muted uppercase"'),
 ("pages/IntakePage.jsx", "text-4xl font-light tracking-tight sm:text-5xl", "text-2xl font-bold"),
 ("pages/IntakePage.jsx", "mb-8 flex items-baseline gap-4 text-xs font-bold", "mb-8 flex items-baseline gap-4 text-sm font-bold"),
 ("pages/IntakePage.jsx", "px-2 text-xs tracking-label text-muted uppercase", "px-2 text-sm font-medium text-muted"),
 ("pages/IntakePage.jsx", "mb-4 text-xs tracking-label text-muted uppercase", "mb-4 text-xs font-medium tracking-label text-muted uppercase"),
 ("pages/IntakePage.jsx", "items-center text-xs tracking-label uppercase underline-offset-4", "items-center text-sm font-medium underline-offset-4"),
 ("pages/IntakePage.jsx", "px-4 py-4 text-xs tracking-heading uppercase", "px-4 py-4 text-sm font-medium"),
 ("pages/IntakePage.jsx", "px-10 py-4 text-xs tracking-heading text-white uppercase", "px-10 py-4 text-sm font-medium text-white"),
]
for f, a, b in R:
    p = root / f; s = p.read_text()
    if a not in s: sys.exit(f"No encontre el texto en {f}: {a[:40]}")
    p.write_text(s.replace(a, b, 1))
print("Tipografia actualizada.")


