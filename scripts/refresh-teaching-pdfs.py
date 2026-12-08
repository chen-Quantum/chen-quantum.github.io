#!/usr/bin/env python3
"""Update student-facing text in existing tutorial PDFs without altering pagination.

The full booklet is modified once; chapter PDFs are recreated from its physical
page ranges in the existing release manifest. Source notices required for
attribution are kept, while editorial/process details are removed.
"""
from __future__ import annotations
import argparse
from collections import Counter
import hashlib
import json
import os
from pathlib import Path
import re
import tempfile
import fitz

MARKER = "teaching-pdf-editorial-v2"
FONT_DIRECTORY = Path("/usr/share/fonts/truetype/dejavu")
FONT_HE = "DejaVuSans-Bold.ttf"
FONT_EN = "DejaVuSans-Bold.ttf"
HE_CLOSINGS = [
 "ניצחון!",
 "באנו, ראינו, כבשנו!!!",
 "וסיימנו. ניצחון!",
 "תנו לי נ'! תנו לי י'! תנו לי צ'!... מה יצא? ניצחון!",
 "עוד אחד מאחורינו. ניצחון!",
 "הגביע נשאר אצלנו. ניצחון!",
 "וזהו. ניצחון!",
 "מי אמר לינארית ולא קיבל? ניצחון!",
 "סגרנו את הפינה. ניצחון!",
 "הקהל בטירוף. ניצחון!",
 "חשבנו, הוכחנו, ניצחנו!",
 "קדימה, עוד אחד לכיס. ניצחון!",
 "נ-י-צ-ח-ו-ן!",
 "באנו להוכיח. יצאנו מנצחים!",
 "תנו כפיים לעצמכם. ניצחון!",
 "יששש! ניצחון!",
]
EN_CLOSINGS = [
 "Victory!",
 "We came, we saw, we conquered!",
 "And we're done. Victory!",
 "Give me a V! Give me an I! Give me a C! Victory!",
 "Another one down. Victory!",
 "The trophy is ours. Victory!",
 "That does it. Victory!",
 "Linear algebra wins again!",
 "All wrapped up. Victory!",
 "The crowd goes wild. Victory!",
 "Think. Prove. Win!",
 "Another one in the bag. Victory!",
 "V-I-C-T-O-R-Y!",
 "Came to prove. Left with a win!",
 "Give yourselves a hand. Victory!",
 "Yesss! Victory!",
]
assert len(HE_CLOSINGS) == len(EN_CLOSINGS) == 16

# The generated PDF stores the RTL exclamation at the beginning of a span.
# Both normal and letter-by-letter victory chants are handled.
def is_victory(text: str, language: str, color: int, font: str, size: float) -> bool:
    if color != 0x087F8C or size < 8.0 or size > 11.5 or "Bold" not in font:
        return False
    if language == "he":
        return ("ניצחון" in text or "ן-ו-ח-צ-י-נ" in text or "ן-ו-ח-צ-י" in text)
    return ("Victory!" in text or "V-I-C-T-O-R-Y" in text or "Think. Prove. Win" in text)


def exam_caption(text: str, language: str) -> str | None:
    if language != "he":
        return None
    if not (("מבחן הקורס" in text or "מקור: המבחן" in text) and ("מועד" in text or "שאלה" in text)):
        return None
    if len(text) > 460:  # avoid touching question bodies or long examples
        return None
    match = re.search(r"תשפ[\"״'][א-ת]", text)
    year = match.group(0).replace('"','״').replace("'",'״') if match else ""
    if "ביו" in text:
        course = "לינארית לביו-רפואה"
    elif "חשמל" in text:
        course = "לינארית לחשמל"
    else:
        course = "לינארית"
    lecturer_match = re.search(r"מרצה\s*:\s*([^;.]+)", text)
    lecturer = lecturer_match.group(1).strip() if lecturer_match else ""
    # A numbered-list marker might share the span with the source citation.
    out = f"מבחן {course}"
    if year:
        out += f", {year}"
    if lecturer:
        out += f". מרצה: {lecturer}"
    return out + "."


def editorial_caption(text: str, language: str) -> tuple[str|None,bool]:
    """Return (replacement, is_process_note). Avoid deleting source attribution."""
    if language == "he":
        if "עיבוד לפי" in text and ("MIT" in text or "Oxford" in text):
            # Preserve source credit; drop the sentence about changed numbers.
            return ("MIT OpenCourseWare, 18.06." if "MIT" in text else "מקור: Oxford."), True
        if ("הנתונים המספריים הוחלפו" in text or
            "המספרים הוחלפו" in text or "מספרים שונו" in text):
            return "", True
    else:
        if ("Adapted from" in text and ("MIT" in text or "Oxford" in text)):
            return ("MIT OpenCourseWare, 18.06." if "MIT" in text else "Source: Oxford."), True
        if ("numerical data were changed" in text.lower() or
            "numerical values have been changed" in text.lower()):
            return "", True
    return None, False


def redaction_rect(span: dict) -> fitz.Rect:
    box = fitz.Rect(span["bbox"])
    return fitz.Rect(box.x0 - .3, box.y0 - .6, box.x1 + .35, box.y1 + .6)


def insert_caption(page: fitz.Page, original: dict, caption: str, language: str,
                   archive: fitz.Archive, *, color: str = "#087f8c") -> None:
    if not caption:
        return
    r = fitz.Rect(original["bbox"])
    # Use the original right alignment so no adjacent equation is displaced.
    size = min(original["size"], 10.0)
    typeface=fitz.Font(fontfile=str(FONT_DIRECTORY/'DejaVuSans-Bold.ttf'))
    requested_width=typeface.text_length(caption,fontsize=size)*1.03 + 6
    if language == 'he':
        right=min(page.rect.width-40,r.x1+1)
        left=max(55,right-requested_width)
    else:
        left=max(55,r.x0-1)
        right=min(page.rect.width-50,left+requested_width)
    box=fitz.Rect(left,r.y0-2.8,right,r.y1+4.8)
    if language == "he":
        import html
        body = '<div dir="rtl" style="margin:0;padding:0">' + html.escape(caption) + '</div>'
    else:
        import html
        body = '<div dir="ltr" style="margin:0;padding:0">' + html.escape(caption) + '</div>'
    css = ("@font-face{font-family:Teaching;src:url('DejaVuSans-Bold.ttf')}"
           "div{font-family:Teaching;font-weight:700;"
           f"color:{color};font-size:{size}pt;line-height:1.08;"
           + ("text-align:right" if language == "he" else "text-align:left") + "}")
    spare, scale = page.insert_htmlbox(box, body, css=css, archive=archive, scale_low=.65)
    if spare < 0 or scale < .76:
        raise RuntimeError(f"Caption overflow on p.{page.number + 1}: {caption!r}; scale={scale}")


def update_document(input_pdf: Path, language: str) -> dict:
    archive=fitz.Archive(str(FONT_DIRECTORY))
    doc=fitz.open(input_pdf)
    if MARKER in (doc.metadata.get('keywords') or ''):
        pages=len(doc);doc.close();return {"skipped":True,"pages":pages}
    changes=Counter();victory_idx=0
    for page in doc:
        replacements=[]
        for block in page.get_text('dict')['blocks']:
            for line in block.get('lines',[]):
                for span in line.get('spans',[]):
                    text=span['text']
                    if is_victory(text,language,span['color'],span['font'],span['size']):
                        replacement=(HE_CLOSINGS if language=='he' else EN_CLOSINGS)[victory_idx % 16]
                        victory_idx+=1
                        replacements.append((span,replacement,'victory'))
                    else:
                        exam=exam_caption(text,language)
                        if exam is not None:
                            replacements.append((span,exam,'exam'))
                        else:
                            cap,has=editorial_caption(text,language)
                            if has:
                                replacements.append((span,cap,'editorial'))
        if not replacements:
            continue
        for span,_,_ in replacements:
            page.add_redact_annot(redaction_rect(span),fill=(1,1,1))
        page.apply_redactions(images=0,graphics=0,text=0)
        for span,new,kind in replacements:
            if new:
                insert_caption(page,span,new,language,archive,
                               color='#087f8c' if kind=='victory' else '#516475')
            changes[kind]+=1
    md=dict(doc.metadata)
    md['keywords']=(md.get('keywords') or '').strip()+('; ' if md.get('keywords') else '')+MARKER
    doc.set_metadata(md)
    temp=input_pdf.with_name(input_pdf.name+'.tmp.pdf')
    doc.subset_fonts()
    doc.save(temp,garbage=4,deflate=True,deflate_fonts=True)
    pages=len(doc);doc.close()
    with fitz.open(temp) as check:
        assert len(check)==pages
    os.replace(temp,input_pdf)
    return {**changes,'pages':pages}


def count_links(page:fitz.Page)->tuple[int,int]:
    kinds=[link['kind'] for link in page.get_links()]
    return (sum(k==fitz.LINK_GOTO for k in kinds),sum(k==fitz.LINK_URI for k in kinds))


def split_manifest(root:Path, relative:str)->dict:
    path=root/'public'/relative
    data=json.loads(path.read_text(encoding='utf-8'))
    books={}
    for lang,entry in data['full_books'].items():
        pdf=root/'public'/entry['url'].lstrip('/')
        assert pdf.is_file(),pdf
        count=len(fitz.open(pdf))
        assert count==entry['pages'],f'Page count changed for {pdf}: {count} vs {entry["pages"]}'
        entry['sha256']=hashlib.sha256(pdf.read_bytes()).hexdigest()
        if 'bytes' in entry:entry['bytes']=pdf.stat().st_size
        books[lang]=fitz.open(pdf)
    for entry in data['files']:
        src=books[entry['language']]
        lo=entry['source_physical_start']-1
        hi=entry['source_physical_end']-1
        assert 0<=lo<=hi<len(src)
        out=fitz.open()
        out.insert_pdf(src,from_page=lo,to_page=hi,links=True,annots=True)
        orig_start=entry.get('original_page_label_start','')
        # All tutorial and appendix labels in the course manifests are decimal.
        assert orig_start.isdigit(),(entry['url'],orig_start)
        out.set_page_labels([{'startpage':0,'style':'D','prefix':'','firstpagenum':int(orig_start)}])
        assert len(out)==entry['pages']
        assert out[0].get_label()==entry['original_page_label_start']
        assert out[-1].get_label()==entry['original_page_label_end']
        internal=external=0
        for page in out:
            n,m=count_links(page);internal+=n;external+=m
        target=root/'public'/entry['url'].lstrip('/')
        temp=target.with_name(target.name+'.tmp.pdf')
        out.save(temp,garbage=3,deflate=True)
        out.close()
        entry['sha256']=hashlib.sha256(temp.read_bytes()).hexdigest()
        entry['bytes']=temp.stat().st_size
        entry['internal_links']=internal
        entry['external_links']=external
        os.replace(temp,target)
    for b in books.values():b.close()
    path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    return {'files':len(data['files']),'books':len(data['full_books'])}



def cleanup_remaining_exam_sources(root: Path) -> dict:
    """Finish exam and university-source credits without changing page counts."""
    targets = [
        ('linear-algebra-engineering-notes.pdf', [(73, 'exam2023'), (87, 'mit'), (88, 'exam2024')]),
        ('linear-algebra-biomedical-notes-he.pdf', [(63, 'mit'), (65, 'exam2024')]),
    ]
    report = {}
    font_archive = fitz.Archive(str(FONT_DIRECTORY))
    for filename, items in targets:
        target = root / 'public/materials/2026-2027' / filename
        with fitz.open(target) as pdf:
            changes = []
            for pnum, kind in items:
                page = pdf[pnum - 1]
                spans = [
                    sp
                    for block in page.get_text('dict')['blocks']
                    for line in block.get('lines', [])
                    for sp in line['spans']
                ]
                if kind == 'mit':
                    to_redact = [
                        sp for sp in spans
                        if 63 < sp['bbox'][1] < 94 and sp['bbox'][0] >= 60
                    ]
                    anchors = [sp for sp in spans if 'עיבוד לפי' in sp['text']]
                    assert len(anchors) == 1 and any('MIT' in sp['text'] for sp in to_redact), (
                        filename, pnum, len(anchors), len(to_redact)
                    )
                    captions = [(anchors[0], 'MIT OpenCourseWare, 18.06')]
                else:
                    first = [sp for sp in spans if 'ממבחן אלגברה' in sp['text']]
                    if kind == 'exam2023':
                        second = [sp for sp in spans if 'צוות המרצים:' in sp['text']]
                        words = ['מבחן לינארית לחשמל, 2023. מרצים: ענת אמיר, גיא לנדסמן ויוחאי מעין.']
                    else:
                        second = [
                            sp for sp in spans
                            if 'המרצים:' in sp['text'] and 'וישנבסקי' in sp['text']
                        ]
                        words = [
                            'מבחן לינארית לחשמל, 2024.',
                            'מרצים: יוחאי מעין, אבי חנן, לאוניד וישנבסקי וסלע פריד.',
                        ]
                    assert len(first) == len(second) == 1, (
                        filename, pnum, kind, len(first), len(second)
                    )
                    to_redact = [first[0], second[0]]
                    captions = [(first[0], words[0])]
                    if len(words) > 1:
                        captions.append((second[0], words[1]))
                for sp in to_redact:
                    page.add_redact_annot(redaction_rect(sp), fill=(1, 1, 1))
                page.apply_redactions(images=0, graphics=0, text=0)
                for anchor, caption in captions:
                    insert_caption(page, anchor, caption, 'he', font_archive, color='#516475')
                extracted = page.get_text()
                if kind.startswith('exam'):
                    assert 'מועד א' not in extracted and 'מועד ב' not in extracted, (
                        filename, pnum
                    )
                else:
                    assert 'עיבוד לפי' not in extracted, (filename, pnum)
                changes.append({'page': pnum, 'kind': kind})
            pdf.subset_fonts()
            temp = target.with_name(target.name + '.exam.tmp.pdf')
            pdf.save(temp, garbage=4, deflate=True, deflate_fonts=True)
        os.replace(temp, target)
        report[filename] = changes
    for folder in ['linear-algebra', 'linear-algebra-biomedical']:
        split_manifest(root, 'materials/2026-2027/' + folder + '/tutorial-downloads.json')
    for folder in ['linear-algebra', 'linear-algebra-biomedical']:
        manifest = json.loads(
            (root / 'public/materials/2026-2027' / folder / 'tutorial-downloads.json').read_text()
        )
        for entry in manifest['files']:
            source = root / 'public' / entry['source_url'].lstrip('/')
            part = root / 'public' / entry['url'].lstrip('/')
            with fitz.open(source) as book, fitz.open(part) as excerpt:
                start = entry['source_physical_start'] - 1
                assert len(excerpt) == entry['pages'], entry['url']
                for i in range(len(excerpt)):
                    assert excerpt[i].get_text() == book[start + i].get_text(), entry['url']
                    assert excerpt[i].get_label() == book[start + i].get_label(), entry['url']
    return report


def apply_reading_layout(path: Path, language: str, *, full_book: bool) -> bool:
    """Set viewer preferences without regenerating pages, links or page labels."""
    direction, lang, spread = {
        'he': ('R2L', 'he-IL', 'TwoPageLeft'),
        'en': ('L2R', 'en', 'TwoPageRight'),
    }[language]
    with fitz.open(path) as doc:
        catalog = doc.pdf_catalog()
        pref_type, pref = doc.xref_get_key(catalog, 'ViewerPreferences')
        if pref_type == 'xref':
            pref_xref, direction_key = int(pref.split()[0]), 'Direction'
        else:
            pref_xref, direction_key = catalog, 'ViewerPreferences/Direction'
        settings = [(catalog, 'Lang', 'string', lang),
                    (pref_xref, direction_key, 'name', '/' + direction)]
        if full_book:
            settings.append((catalog, 'PageLayout', 'name', '/' + spread))
        changed = False
        for xref, key, kind, value in settings:
            if doc.xref_get_key(xref, key) != (kind, value):
                doc.xref_set_key(xref, key, fitz.get_pdf_str(value) if kind == 'string' else value)
                changed = True
        if changed:
            # Only changed catalog/preferences objects are appended to the file.
            doc.saveIncr()
        return changed


# These booklets use a subset of DejaVu Sans with Identity-H CIDs. XeTeX
# emitted the number and full stop as one left-to-right text run. Exchange
# their order in the original run, retaining its font, width and baseline.
_ENUM_ITEM = re.compile(
    rb'(?P<before>BT\s*/(?P<font>[A-Za-z0-9]+)\s+(?P<size>[\d.]+)\s+Tf\s+'
    rb'[-\d.]+\s+[-\d.]+\s+Td\s*\[\s*<)'
    rb'(?P<digits>001[4-9A-C](?:001[3-9A-C])*)0011(?P<after>>\s*\]\s*TJ\s*ET)',
    re.IGNORECASE,
)
# The trace argument also has a pair of manually typeset item numbers
# embedded in ordinary prose, following "שני דברים" and preceding "העקבה".
_INLINE_ITEMS = (
    re.compile(rb'(?P<before><053F052A0538>[-\d.]+<)(?P<digits>0014)0011'
               rb'(?P<after>>[-\d.]+<001D05340530053F0528052A>)', re.I),
    re.compile(rb'(?P<before><052B0528053E0539052B>[-\d.]+<)(?P<digits>0015)0011'
               rb'(?P<after>>\s*\]\s*TJ)', re.I),
)


def hebrew_item_positions(page: fitz.Page) -> tuple[dict, dict]:
    """Map printed item slots to their number, distinguishing both glyph orders."""
    original, corrected = {}, {}
    for span in page.get_texttrace():
        if span['font'] != 'DejaVuSans' or abs(span['size'] - 10.9091) > .02:
            continue
        chars = span['chars']
        label = ''.join(chr(c[0]) for c in chars)
        if not re.fullmatch(r'(?:[1-9]\d*\.|\.[1-9]\d*)', label):
            continue
        right = span['bbox'][2]
        # Outer, boxed, and nested numbered environments in the Hebrew template.
        if not any(abs(right - column) < .15 for column in (518.7, 506.4, 494.7)):
            continue
        slot = (round(right, 1), round(chars[0][2][1], 2))
        items = corrected if label.startswith('.') else original
        items[slot] = label.strip('.')
    return original, corrected


def fix_hebrew_item_numbers(path: Path) -> int:
    """Keep Latin digits LTR within Hebrew labels and place their dot on the left."""
    total = 0
    with fitz.open(path) as doc:
        for page in doc:
            regular_fonts = {f[4].encode() for f in page.get_fonts()
                             if f[3].split('+')[-1] == 'DejaVuSans' and f[5] == 'Identity-H'}
            before, already_correct = hebrew_item_positions(page)
            numbers = []
            inlines = 0
            changed = {}
            for xref in page.get_contents():
                stream = doc.xref_stream(xref)
                def rtl_item(m: re.Match) -> bytes:
                    if m['font'] not in regular_fonts or abs(float(m['size']) - 10.9091) > .02:
                        return m[0]
                    glyphs = m['digits']
                    number = ''.join(str(int(glyphs[i:i+4], 16) - 0x13)
                                     for i in range(0, len(glyphs), 4))
                    numbers.append(number)
                    return m['before'] + b'0011' + glyphs + m['after']
                updated = _ENUM_ITEM.sub(rtl_item, stream)
                if regular_fonts:
                    for pattern in _INLINE_ITEMS:
                        updated, count = pattern.subn(rb'\g<before>0011\g<digits>\g<after>', updated)
                        inlines += count
                if updated != stream:
                    changed[xref] = updated
            if Counter(numbers) != Counter(before.values()):
                raise ValueError(f'Unmatched printed item in {path.name}, page {page.number + 1}')
            if not changed:
                continue
            for xref, updated in changed.items():
                doc.update_stream(xref, updated)
            page = doc.reload_page(page)
            remaining, actual = hebrew_item_positions(page)
            if remaining or actual != {**already_correct, **before}:
                raise ValueError(f'Item moved or changed value in {path.name}, page {page.number + 1}')
            total += len(numbers) + inlines
        if total:
            doc.saveIncr()
    return total


def update_release_reading_layout(root: Path) -> None:
    materials = root / 'public' / 'materials' / '2026-2027'
    for track in ('linear-algebra', 'linear-algebra-biomedical'):
        manifest = materials / track / 'tutorial-downloads.json'
        data = json.loads(manifest.read_text(encoding='utf-8'))
        entries = [(lang, entry, True) for lang, entry in data['full_books'].items()]
        entries.extend((entry['language'], entry, False) for entry in data['files'])
        changed = 0
        item_numbers = 0
        manifest_changed = False
        for language, entry, full_book in entries:
            path = root / 'public' / entry['url'].lstrip('/')
            if language == 'he':
                item_numbers += fix_hebrew_item_numbers(path)
            changed += apply_reading_layout(path, language, full_book=full_book)
            checksum = hashlib.sha256(path.read_bytes()).hexdigest()
            if checksum != entry['sha256']:
                entry['sha256'] = checksum
                if 'bytes' in entry:
                    entry['bytes'] = path.stat().st_size
                manifest_changed = True
        if manifest_changed:
            manifest.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        print(f'{track}: updated reading direction on {changed} PDFs and corrected {item_numbers} printed item numbers')


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[1])
    parser.add_argument('--single-pdf',type=Path)
    parser.add_argument('--lang',choices=['he','en'])
    args=parser.parse_args()
    if args.single_pdf:
        print(json.dumps(update_document(args.single_pdf,args.lang or 'he'),ensure_ascii=False));return
    root=args.root
    mark=root/'.github/teaching-pdf-release-v2.json'
    if mark.exists():
        release = json.loads(mark.read_text())
        if 'exam_cleanup' not in release:
            release['exam_cleanup'] = cleanup_remaining_exam_sources(root)
            mark.write_text(json.dumps(release, ensure_ascii=False, indent=2) + chr(10))
            print(json.dumps({'exam_cleanup': release['exam_cleanup']}, ensure_ascii=False))
        # Audit remaining examination source labels without changing a published PDF.
        for fp in [
            'linear-algebra-engineering-notes.pdf',
            'linear-algebra-engineering-tutorials-en.pdf',
            'linear-algebra-biomedical-notes-he.pdf',
            'linear-algebra-biomedical-notes-en.pdf',
        ]:
            f=root/'public/materials/2026-2027'/fp
            examples=[]
            with fitz.open(f) as pdf:
                for page in pdf:
                    lines=page.get_text().splitlines()
                    for i,line in enumerate(lines):
                        if any(key in line for key in ['מועד א','מועד ב','מתוך מבחן','מרצה:','תשפ״','תשפ"', 'Quiz 1', 'Exam,']):
                            context=' | '.join(lines[max(0,i-1):min(len(lines),i+2)])
                            examples.append({'page':page.number+1,'text':context[:260]})
            print(json.dumps({'pdf':fp,'exam_source_markers':len(examples),'examples':examples[:50]},ensure_ascii=False))
        for fn,nums in {
          'linear-algebra-engineering-notes.pdf':[73,87,88],
          'linear-algebra-biomedical-notes-he.pdf':[63,65]
        }.items():
            with fitz.open(root/'public/materials/2026-2027'/fn) as pdf:
                for pn in nums:
                    pg=pdf[pn-1]
                    snippets=[]
                    for block in pg.get_text('dict')['blocks']:
                        for line in block.get('lines',[]):
                            for sp in line['spans']:
                                t=sp['text']
                                if any(k in t for k in ['מועד','מיום','ממבחן','צוות','עיבוד','MIT','הוחלף','Spring','המרצים','שאלה']):
                                    snippets.append({'text':t[:220], 'box':[round(v,1) for v in sp['bbox']], 'size':round(sp['size'],1),'color':sp['color']})
                    print(json.dumps({'pdf':fn,'page':pn,'spans':snippets[:30]},ensure_ascii=False))
        update_release_reading_layout(root)
        return
    manifests=['materials/2026-2027/linear-algebra/tutorial-downloads.json',
               'materials/2026-2027/linear-algebra-biomedical/tutorial-downloads.json']
    fullpaths=[]
    for rel in manifests:
        m=json.loads((root/'public'/rel).read_text())
        for lang,b in m['full_books'].items():
            fullpaths.append((root/'public'/b['url'].lstrip('/'),lang))
    log={}
    for pdf,lang in fullpaths:
        log[str(pdf.relative_to(root))]=update_document(pdf,lang)
    for rel in manifests:
        log[rel]=split_manifest(root,rel)
    # Check all chapter text and page labels against the canonical full book.
    for rel in manifests:
        m=json.loads((root/'public'/rel).read_text())
        for f in m['files']:
            src=fitz.open(root/'public'/f['source_url'].lstrip('/'))
            part=fitz.open(root/'public'/f['url'].lstrip('/'))
            st=f['source_physical_start']-1
            assert len(part)==f['pages']
            for i in range(len(part)):
                assert part[i].get_text()==src[st+i].get_text(),f['url']
                assert part[i].get_label()==src[st+i].get_label(),f['url']
            part.close();src.close()
    mark.write_text(json.dumps({'version':MARKER,'files':log},ensure_ascii=False,indent=2)+'\n')
    update_release_reading_layout(root)
    print(json.dumps(log,ensure_ascii=False,indent=2))
if __name__=='__main__':main()
