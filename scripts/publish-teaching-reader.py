"""Build reading editions and exclude teaching PDFs from the deployment output."""
import hashlib
import html
from pathlib import Path
import re
import sys
from urllib.parse import quote

import pymupdf

ROOTS = ('materials', 'files/teaching')
STYLES = """
:root{color-scheme:light;font:16px system-ui;background:#e9edf4;color:#162336}
body{margin:0}main{max-width:1060px;margin:auto;padding:0 12px 24px}
header{position:sticky;top:0;background:#f8fafc;border-bottom:1px solid #cbd5e1;z-index:1}
nav{max-width:1060px;margin:auto;padding:8px 12px;display:flex;gap:.75em;align-items:center;flex-wrap:wrap}
nav a{color:#244c7a} nav label{margin-inline-start:auto}
input{font:inherit;width:5ch;padding:.25em}button{font:inherit;padding:.25em .65em}
figure{margin:12px auto;scroll-margin-top:92px;box-shadow:0 1px 6px #a9b6c6;background:white}
img{display:block;width:100%;height:auto}a:focus-visible, input:focus-visible,button:focus-visible{outline:2px solid #0b5cad}
h1{font-size:1.15em;margin:.75em 0} .mode{font-size:.9em;color:#42546b}
"""
def esc(s): return html.escape(str(s), quote=True)

def reading_page(output, rel, source, render_cache):
    digest = hashlib.sha256(source.read_bytes()).hexdigest()[:24]
    image_prefix = '/read-teaching/pages/' + digest
    cached = render_cache.get(digest)
    if cached is None:
        folder = output / image_prefix.lstrip('/')
        folder.mkdir(parents=True, exist_ok=True)
        with pymupdf.open(source) as doc:
            if doc.needs_pass or len(doc) == 0:
                raise ValueError(f'Cannot prepare reading edition: {rel}')
            cached = []
            for i, page in enumerate(doc, 1):
                # Bound raster size even for landscape or poster-sized pages.
                zoom = min(125 / 72, 1700 / max(page.rect.width, page.rect.height))
                pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False, annots=True, colorspace=pymupdf.csRGB)
                (folder / f'{i}.jpg').write_bytes(pix.tobytes('jpeg', jpg_quality=87))
                cached.append((pix.width, pix.height))
        render_cache[digest] = cached
    page_count = len(cached)
    hebrew = not rel.stem.endswith('-en') and 'international-engineering' not in rel.parts
    lang, direction = ('he', 'rtl') if hebrew else ('en', 'ltr')
    read = 'לצפייה בלבד' if hebrew else 'Online reading edition'
    page_word = 'עמוד' if hebrew else 'Page'
    go = 'מעבר' if hebrew else 'Go'
    back = 'חומרי הוראה' if hebrew else 'Course materials'
    fragments = []
    for i, (w,h) in enumerate(cached, 1):
        lazy = ' loading="lazy"' if i > 1 else ''
        fragments.append(f'<figure id="page-{i}"><img src="{image_prefix}/{i}.jpg" width="{w}" height="{h}" alt="{page_word} {i}"{lazy} decoding="async" draggable="false"></figure>')
    title = esc(rel.stem.replace('-', ' '))
    dest = output/'read-teaching'/rel.with_suffix('')/'index.html'
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(f"""<!doctype html><html lang="{lang}" dir="{direction}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>{title} | Chen Gadi</title><style>{STYLES}</style></head>
<body><header><nav><a href="/teaching/" target="_top">{back}</a><span class="mode">{read}</span><form id="jump"><label>{page_word} <input type="number" id="num" min="1" max="{page_count}" value="1" required></label> / {page_count} <button>{go}</button></form></nav></header>
<main><h1 dir="auto">{title}</h1>{''.join(fragments)}</main><script>
document.getElementById('jump').addEventListener('submit',e=>{{e.preventDefault();location.hash='page-'+document.getElementById('num').value;}});
const old=location.hash.match(/(?:^#|&)page=(\\d+)/);if(old&&document.getElementById('page-'+old[1]))location.replace('#page-'+old[1]);
</script></body></html>""", encoding='utf-8')
    return '/' + quote(dest.parent.relative_to(output).as_posix(), safe='/') + '/', page_count

def publish(output):
    output = output.resolve()
    aliases = {}
    release = []
    pages = 0
    cache = {}
    for prefix in ROOTS:
        for source in sorted((output/prefix).rglob('*')):
            if not source.is_file():
                continue
            rel = source.relative_to(output)
            suffix = source.suffix.lower()
            if suffix not in ('.pdf','.zip'):
                continue
            if suffix == '.pdf':
                route, count = reading_page(output, rel, source, cache)
                pages += count
            else:
                # Bundled raw teaching files likewise have no public download.
                route = '/teaching/international-engineering/#lecture-notes' if 'international-engineering' in rel.parts else '/teaching/'
            aliases['/'+rel.as_posix()] = route
            aliases['/'+quote(rel.as_posix(), safe='/')] = route
            release.append(source)
    if not cache:
        raise ValueError('No teaching PDFs found for publication')
    # Rewrite references throughout the deployed site (including legacy pages,
    # data manifests and dynamic viewer URLs), not the stored source PDFs.
    match = re.compile(r'''(?<![\w/:-])(?:https?://(?:www\.)?chengadi\.science|https?://chen-quantum\.github\.io)?(''' +
                       '|'.join(map(re.escape, sorted(aliases,key=len,reverse=True))) +
                       r''')(?![\w./-])(?:#(?:toolbar|view)=[^\s"'<>]*)?''', re.I)
    by_lower = {k.lower():v for k,v in aliases.items()}
    rewrites = 0
    for path in output.rglob('*'):
        if path.suffix not in ('.html','.js','.json') or not path.is_file() or 'read-teaching' in path.relative_to(output).parts:
            continue
        text = path.read_text(encoding='utf-8')
        if path.suffix == '.html':
            # Remove download from legacy teaching links before resolving their
            # aliases, including ZIPs that now open a normal course section.
            def strip_teaching_download(anchor):
                tag = anchor[0]
                href = re.search(r'''\shref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))''', tag, re.I)
                target = next((value for value in href.groups() if value is not None), '') if href else ''
                if '/read-teaching/' in target or match.search(target):
                    return re.sub(r'''\sdownload(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?(?=\s|>)''', '', tag, flags=re.I)
                return tag
            prepared = re.sub(r'<a\b[^>]*>', strip_teaching_download, text, flags=re.I)
        else:
            prepared = text
        new, count = match.subn(lambda m:by_lower[m[1].lower()],prepared)
        if new != text:
            path.write_text(new, encoding='utf-8')
            rewrites += count
    for source in release:
        source.unlink()
    assert not any(p.is_file() and p.suffix.lower() in ('.pdf','.zip')
                   for root in ROOTS for p in (output/root).rglob('*'))
    print(f'Teaching reader: {len(release)} direct files excluded; {pages} pages, {rewrites} references updated.')

if __name__ == '__main__':
    publish(Path(sys.argv[1]))
