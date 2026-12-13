"""Stamp the public teaching editions. Keep all inputs in public/ untouched."""
from pathlib import Path
import hashlib
import io
import re
import json
import sys
import zipfile
import pymupdf as pdf

BASE = Path(__file__).resolve().parents[1]
CREDIT = BASE / 'public/materials/chen-credit.svg'
TAG = 'ChenGadiTeachingCreditV1'

def artwork():
    with pdf.open(stream=CREDIT.read_bytes(), filetype='svg') as svg:
        src = pdf.open(stream=svg.convert_to_pdf(), filetype='pdf')
    # Isolate both strokes so the inner stroke stays pale. Multiply the
    # complete lettering into the page, including scanned backgrounds.
    sheet = pdf.open()
    p = sheet.new_page(width=src[0].rect.width, height=src[0].rect.height)
    ref = p.show_pdf_page(p.rect, src, 0)
    src.close()
    sheet.xref_set_key(ref,'Group','<< /Type /Group /S /Transparency /I true /CS /DeviceRGB >>')
    res = int(sheet.xref_get_key(p.xref,'Resources')[1].split()[0])
    sheet.xref_set_key(res,'ExtGState', '<< /CGBlend << /BM /Multiply /Type /ExtGState >> >>')
    sheet.update_stream(p.get_contents()[0], b'/Artifact BMC q /CGBlend gs ' + p.read_contents() + b' Q EMC')
    return sheet

# Match only the existing central credit in the 2026-27 XeTeX booklets.
# The old credit stays searchable, but the bubble is the sole visible mark.
OLD = re.compile(rb'(/pgf@ca0\.055\s+gs\s*/pgf@CA0\.055\s+gs[^/]{0,140}?BT\s*/F\d+\s+36\.861\d*\s+Tf\s+225\.638\s+-348\.945\s+Td\s*\[[<>\d.\sA-Fa-f-]+\]TJ\s*ET)')
def old_credit(doc, page):
    for ref in page.get_contents():
        content=doc.xref_stream(ref)
        if b'/pgf@ca0.055' not in content: continue
        def hide(m):
            return m[1].replace(b'BT',b'BT 3 Tr',1).replace(b'ET',b'0 Tr ET',1)
        revised=OLD.sub(hide,content)
        if revised!=content:doc.update_stream(ref,revised)

def stamp(data, logo):
    with pdf.open(stream=data, filetype='pdf') as doc:
        if doc.needs_pass:
            raise ValueError('A locked file must be marked before encryption')
        if doc.xref_get_key(doc.pdf_catalog(), TAG)[1]=='true':
            return data
        for page in doc:
            old_credit(doc,page)
            # show_pdf_page uses the unrotated crop box.
            box = page.rect * page.derotation_matrix
            page.show_pdf_page(box, logo, 0, overlay=True, rotate=-page.rotation)
        doc.xref_set_key(doc.pdf_catalog(),TAG,'true')
        return doc.tobytes(deflate=True, no_new_id=True, encryption=pdf.PDF_ENCRYPT_KEEP)

def process(root):
    root=root.resolve()
    dirs=[root/'materials',root/'files/teaching']
    logo=artwork()
    seen={}
    nfiles=0
    npages=0
    nzip=0
    nhtml=0
    def apply(data):
        nonlocal nfiles,npages
        k=hashlib.sha256(data).hexdigest()
        if k in seen:
            return seen[k]
        out=stamp(data,logo)
        with pdf.open(stream=out, filetype='pdf') as d:
            npages+=len(d)
            assert d.xref_get_key(d.pdf_catalog(),TAG)[1]=='true'
            with pdf.open(stream=data, filetype='pdf') as original:
                if len(d)!=len(original) or d.get_toc()!=original.get_toc():
                    raise ValueError('Document structure changed')
                for before,after in zip(original,d):
                    if before.rect!=after.rect or before.get_links()!=after.get_links():
                        raise ValueError('Page geometry or links changed')
                    if not any(b'/CGBlend' in d.xref_stream(x[0])[:120]
                               for x in after.get_xobjects() if x[1]=='fullpage'):
                        raise ValueError('Missing teaching credit')
        nfiles+=1
        seen[k]=out
        return out
    for folder in dirs:
        for path in sorted(folder.rglob('*')):
            if not path.is_file():continue
            ext=path.suffix.lower()
            if ext=='.pdf':
                path.write_bytes(apply(path.read_bytes()))
            elif ext=='.zip':
                buf=io.BytesIO()
                with zipfile.ZipFile(path) as zin, zipfile.ZipFile(buf, 'w') as zout:
                    zout.comment=zin.comment
                    for f in zin.infolist():
                        data=zin.read(f)
                        if f.filename.lower().endswith('.pdf'):
                            data=apply(data)
                            nzip+=1
                        zout.writestr(f,data)
                path.write_bytes(buf.getvalue())
            elif ext=='.html' and 'accessible' in path.parts:
                text=path.read_text(encoding='utf8')
                if TAG not in text:
                    style = """<style id="ChenGadiTeachingCreditV1">
main::after{content:"";display:block;position:fixed;inset:0;z-index:1;
pointer-events:none;background:transparent url("/materials/chen-credit.svg") center center / contain no-repeat;
mix-blend-mode:multiply;opacity:.83;print-color-adjust:exact;-webkit-print-color-adjust:exact}
@media (forced-colors: active), (prefers-contrast: more){main::after{display:none}}
</style>"""
                    assert '</head>' in text
                    path.write_text(text.replace('</head>',style+'</head>',1),encoding='utf8')
                nhtml+=1
    for manifest in dirs[0].rglob('tutorial-downloads.json'):
        obj=json.loads(manifest.read_text(encoding='utf8'))
        for rec in [*obj['full_books'].values(),*obj['files']]:
            f=(root/rec['url'].lstrip('/')).resolve()
            if not f.is_relative_to(root):raise ValueError('Invalid path in manifest')
            rec['sha256']=hashlib.sha256(f.read_bytes()).hexdigest()
            if 'bytes' in rec:rec['bytes']=f.stat().st_size
        manifest.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    if not nfiles:raise ValueError('No teaching PDFs in generated site')
    print(f'Teaching credit: {nfiles} distinct PDFs, {npages} pages, {nzip} archived PDFs, {nhtml} HTML editions.')

if __name__=='__main__':
    process(Path(sys.argv[1]))
