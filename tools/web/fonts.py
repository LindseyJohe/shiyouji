"""Split the offline typeface by the characters needed on the opening map."""
from pathlib import Path
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[2]
assets = root / 'assets'
first, menu = Path(sys.argv[1]).read_text().split('\f')
first += (root / 'index.html').read_text()
for name in ('loading.js', 'surveys.js', 'loading.css'):
    first += (root / 'tools/web' / name).read_text()
first += '正在载入山川与篇章重新载入请打开浏览器的功能以阅读图册。·、，。…：《》〈〉！？「」—＋－　'
source = assets / 'atlas-song.woff2'
with TTFont(source) as font:
    glyphs = set(font.getBestCmap())
opening = glyphs & (set(range(256)) | set(map(ord, first)))
contents = glyphs.intersection(map(ord, menu)) - opening
reading = glyphs - opening - contents

def save(name, selected):
    with TTFont(source, recalcTimestamp=False) as font:
        cutter = subset.Subsetter()
        cutter.populate(unicodes=selected)
        cutter.subset(font)
        # The subsetter may bring both halves of a mirrored pair along.
        # Keep the glyphs, but address each codepoint in only one face.
        for table in font['cmap'].tables:
            if table.isUnicode() and table.format != 14:
                table.cmap = {n: g for n, g in table.cmap.items() if n in selected}
        font.flavor = 'woff2'
        font.save(assets / f'{name}-song.woff2')
    with TTFont(assets / f'{name}-song.woff2') as part:
        assert set(part.getBestCmap()) == selected

def ranges(letters):
    runs = []
    for n in sorted(letters):
        if runs and n == runs[-1][1]+1:
            runs[-1][1] = n
        else:
            runs.append([n, n])
    return ','.join(f'U+{a:X}-{b:X}' if a != b else f'U+{a:X}' for a,b in runs)

save('opening', opening)
save('contents', contents)
save('reading', reading)
# Exactly one font owns each codepoint. Switching pages cannot start a
# download of the remainder merely because a glyph has another style.
css = []
for name, selected in (('opening', opening), ('contents', contents), ('reading', reading)):
    scope = ';unicode-range:' + ranges(selected) if name != 'opening' else ''
    css.append('@font-face{font-family:Song;src:url(assets/' + name +
               '-song.woff2);font-weight:200 900;font-display:swap' + scope + '}')
(assets / 'web-fonts.css').write_text('\n'.join(css) + '\n')
print(len(opening), 'opening glyphs,', len(contents), 'contents,', len(reading), 'reading')
