set -eu
glyphs=$(mktemp "${TMPDIR:-/tmp}/atlas-song.XXXXXXXX")
trap 'rm -f "$glyphs"' EXIT
cat *.js index.html assets/{hearth,pairings,prose,tastes,films,afar,bashu,bian,lingnan,horizons,today,places,streets,vendor-streets,classics,poems,guides,city-data,basin-data,west,east}.js assets/vendors/*.js > "$glyphs"
uv run --with fonttools --with brotli pyftsubset "$1" --text-file="$glyphs" --flavor=woff2 --output-file=assets/atlas-song.woff2
node tools/web/opening.cjs > "$glyphs"
uv run --with fonttools --with brotli python tools/web/fonts.py "$glyphs"
