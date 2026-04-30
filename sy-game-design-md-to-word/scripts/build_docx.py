import argparse
import json
import re
from datetime import datetime
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION_START
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt

IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp"}
TITLE_PREFIXES = ("# ", "## ", "### ")


def parse_args():
    parser = argparse.ArgumentParser(description="Build a docx from markdown and images.")
    parser.add_argument("--md", required=True, help="Absolute path to the source markdown file")
    parser.add_argument("--images-dir", required=True, help="Absolute path to the images directory")
    parser.add_argument("--output", required=True, help="Absolute path to the output .docx file")
    parser.add_argument("--title", help="Optional document title override")
    parser.add_argument("--subtitle", default="AI 辅助整理", help="Subtitle shown on the title page")
    parser.add_argument("--date", dest="doc_date", help="Optional date text override")
    parser.add_argument("--cover-image", help="Optional cover image path")
    parser.add_argument("--font", default="Microsoft YaHei", help="Preferred Chinese font name")
    parser.add_argument("--toc", action="store_true", help="Insert a simple table of contents page")
    parser.add_argument("--inline-images", action="store_true", help="Try to place images near related headings or image placeholders")
    parser.add_argument("--gallery-position", choices=["end", "none"], default="end", help="Whether to append an image gallery at the end")
    return parser.parse_args()


def set_east_asia_font(run, font_name):
    run.font.name = font_name
    run._element.rPr.rFonts.set(qn("w:eastAsia"), font_name)


def set_doc_fonts(doc, font_name):
    normal = doc.styles["Normal"]
    normal.font.name = font_name
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), font_name)
    normal.font.size = Pt(10.5)

    for style_name, size, bold in [
        ("Title", 22, True),
        ("Heading 1", 18, True),
        ("Heading 2", 14, True),
        ("Heading 3", 12, True),
    ]:
        style = doc.styles[style_name]
        style.font.name = font_name
        style._element.rPr.rFonts.set(qn("w:eastAsia"), font_name)
        style.font.size = Pt(size)
        style.font.bold = bold


def add_text_run(paragraph, text, font_name, bold=False, italic=False):
    run = paragraph.add_run(text)
    run.bold = bold
    run.italic = italic
    set_east_asia_font(run, font_name)
    return run


def add_inline_formatting(paragraph, text, font_name, default_bold=False):
    pattern = re.compile(r"(\*\*.*?\*\*|__.*?__|`.*?`)")
    parts = pattern.split(text)
    for part in parts:
        if not part:
            continue
        if (part.startswith("**") and part.endswith("**")) or (part.startswith("__") and part.endswith("__")):
            add_text_run(paragraph, part[2:-2], font_name, bold=True)
        elif part.startswith("`") and part.endswith("`"):
            run = add_text_run(paragraph, part[1:-1], font_name, bold=default_bold)
            run.font.name = "Consolas"
            run._element.rPr.rFonts.set(qn("w:eastAsia"), font_name)
        else:
            add_text_run(paragraph, part, font_name, bold=default_bold)


def normalize_text(text):
    return re.sub(r"\s+", " ", text).strip()


def normalize_image_name(name):
    stem = Path(name).stem.lower()
    stem = re.sub(r"^\d{4}-\d{2}-\d{2}-\d{2}-\d{2}-\d{2}-", "", stem)
    stem = stem.replace("_", " ").replace("-", " ")
    return stem.strip()


def image_sort_key(path):
    match = re.match(r"^(\d{4}-\d{2}-\d{2}-\d{2}-\d{2}-\d{2})", path.name)
    return (0, match.group(1), path.name.lower()) if match else (1, path.name.lower(), path.name.lower())


def collect_images(images_dir):
    return sorted(
        [p for p in images_dir.iterdir() if p.is_file() and p.suffix.lower() in IMAGE_EXTS],
        key=image_sort_key,
    )


def extract_title(lines, override=None):
    if override:
        return override
    for line in lines:
        stripped = line.strip()
        if stripped.startswith("# "):
            return stripped[2:].strip()
    return Path("document").stem


def extract_summary(lines):
    summary = []
    started = False
    for line in lines:
        stripped = line.strip()
        if not stripped:
            if started:
                break
            continue
        if any(stripped.startswith(prefix) for prefix in TITLE_PREFIXES):
            if started:
                break
            continue
        if stripped.startswith(("- ", "* ", "1. ", "|")):
            break
        summary.append(stripped)
        started = True
        if len(summary) >= 2:
            break
    return " ".join(summary)


def paragraph_with_spacing(doc, line_spacing=1.5, space_after=8):
    p = doc.add_paragraph()
    p.paragraph_format.line_spacing = line_spacing
    p.paragraph_format.space_after = Pt(space_after)
    return p


def shade_cell(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), fill)
    tc_pr.append(shd)


def set_cell_text(cell, text, font_name, bold=False):
    cell.text = ""
    paragraph = cell.paragraphs[0]
    add_inline_formatting(paragraph, str(text), font_name, default_bold=bold)
    paragraph.paragraph_format.space_after = Pt(4)


def is_table_line(stripped):
    return stripped.startswith("|") and stripped.endswith("|") and stripped.count("|") >= 2


def is_table_separator(stripped):
    content = stripped.replace("|", "").replace("-", "").replace(":", "").replace(" ", "")
    return not content


def split_markdown_row(line):
    raw = line.strip().strip("|")
    return [cell.strip() for cell in raw.split("|")]


def build_table(doc, table_lines, font_name):
    if len(table_lines) < 2:
        return False
    header = split_markdown_row(table_lines[0])
    separator = table_lines[1].strip()
    if not is_table_separator(separator):
        return False
    rows = [split_markdown_row(line) for line in table_lines[2:]]
    cols = len(header)
    if cols == 0:
        return False

    table = doc.add_table(rows=1, cols=cols)
    table.style = "Table Grid"
    for idx, title in enumerate(header):
        set_cell_text(table.rows[0].cells[idx], title, font_name, bold=True)
        shade_cell(table.rows[0].cells[idx], "D9C2D0")

    for row in rows:
        row = row + [""] * (cols - len(row))
        cells = table.add_row().cells
        for idx in range(cols):
            set_cell_text(cells[idx], row[idx], font_name)
    doc.add_paragraph()
    return True


def sanitize_image_token(text):
    cleaned = normalize_text(text).lower()
    cleaned = re.sub(r"[^\w\u4e00-\u9fff ]+", " ", cleaned)
    return normalize_text(cleaned)


def score_image_for_context(image_path, context):
    image_name = sanitize_image_token(normalize_image_name(image_path.name))
    if not image_name:
        return 0
    score = 0
    for token in image_name.split():
        if token and token in context:
            score += len(token)
    return score


def find_best_image(images, used_images, context):
    best = None
    best_score = 0
    for image in images:
        if image in used_images:
            continue
        score = score_image_for_context(image, context)
        if score > best_score:
            best = image
            best_score = score
    return best if best_score > 0 else None


def add_picture_block(doc, image_path, font_name, caption=None):
    doc.add_picture(str(image_path), width=Cm(15.5))
    doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    caption_text = caption or normalize_image_name(image_path.name)
    add_text_run(cap, caption_text, font_name, italic=True)
    doc.add_paragraph()


def collect_headings(lines):
    headings = []
    for line in lines:
        stripped = line.strip()
        if stripped.startswith("# "):
            headings.append((1, stripped[2:].strip()))
        elif stripped.startswith("## "):
            headings.append((2, stripped[3:].strip()))
        elif stripped.startswith("### "):
            headings.append((3, stripped[4:].strip()))
    return headings


def add_toc_page(doc, headings, font_name):
    if not headings:
        return
    title = doc.add_paragraph(style="Heading 1")
    add_text_run(title, "目录", font_name, bold=True)
    for level, text in headings:
        p = doc.add_paragraph()
        if level == 1:
            p.paragraph_format.left_indent = Cm(0)
        elif level == 2:
            p.paragraph_format.left_indent = Cm(0.7)
        else:
            p.paragraph_format.left_indent = Cm(1.4)
        add_inline_formatting(p, text, font_name)
    doc.add_page_break()


def render_markdown(doc, lines, font_name, images, inline_images=False):
    in_code_block = False
    used_images = set()
    headings_seen = []
    i = 0

    while i < len(lines):
        line = lines[i].rstrip("\n")
        stripped = line.strip()

        if stripped.startswith("```"):
            in_code_block = not in_code_block
            i += 1
            continue

        if in_code_block:
            p = paragraph_with_spacing(doc, line_spacing=1.2, space_after=4)
            run = add_text_run(p, line, font_name)
            run.font.name = "Consolas"
            i += 1
            continue

        if is_table_line(stripped):
            table_lines = [line]
            j = i + 1
            while j < len(lines) and is_table_line(lines[j].strip()):
                table_lines.append(lines[j])
                j += 1
            if build_table(doc, table_lines, font_name):
                i = j
                continue

        if not stripped:
            doc.add_paragraph()
            i += 1
            continue

        heading_text = None
        if stripped.startswith("### "):
            heading_text = stripped[4:].strip()
            p = doc.add_paragraph(style="Heading 3")
            add_inline_formatting(p, heading_text, font_name, default_bold=True)
        elif stripped.startswith("## "):
            heading_text = stripped[3:].strip()
            p = doc.add_paragraph(style="Heading 2")
            add_inline_formatting(p, heading_text, font_name, default_bold=True)
        elif stripped.startswith("# "):
            heading_text = stripped[2:].strip()
            p = doc.add_paragraph(style="Heading 1")
            add_inline_formatting(p, heading_text, font_name, default_bold=True)

        if heading_text is not None:
            headings_seen.append(heading_text)
            if inline_images:
                context = sanitize_image_token(" ".join(headings_seen[-2:]))
                image = find_best_image(images, used_images, context)
                if image:
                    add_picture_block(doc, image, font_name, caption=normalize_image_name(image.name))
                    used_images.add(image)
            i += 1
            continue

        image_ref = re.search(r"!\[(.*?)\]\((.*?)\)", stripped)
        if image_ref and inline_images:
            candidate = Path(image_ref.group(2).strip())
            candidate_name = candidate.name.lower()
            matched = next((img for img in images if img.name.lower() == candidate_name), None)
            if matched and matched not in used_images:
                add_picture_block(doc, matched, font_name, caption=image_ref.group(1).strip() or normalize_image_name(matched.name))
                used_images.add(matched)
                i += 1
                continue

        if stripped.startswith(("> ", "＞ ")):
            table = doc.add_table(rows=1, cols=1)
            table.style = "Table Grid"
            cell = table.cell(0, 0)
            shade_cell(cell, "F4EDF2")
            p = cell.paragraphs[0]
            add_inline_formatting(p, stripped[2:].strip(), font_name, default_bold=True)
            doc.add_paragraph()
            i += 1
            continue

        numbered = re.match(r"^(\d+)\.\s+(.*)$", stripped)
        if numbered:
            p = doc.add_paragraph(style="List Number")
            p.paragraph_format.line_spacing = 1.35
            add_inline_formatting(p, numbered.group(2), font_name)
            i += 1
            continue

        if stripped.startswith(("- ", "* ")):
            p = doc.add_paragraph(style="List Bullet")
            p.paragraph_format.line_spacing = 1.35
            add_inline_formatting(p, stripped[2:].strip(), font_name)
            i += 1
            continue

        p = paragraph_with_spacing(doc)
        add_inline_formatting(p, stripped, font_name)
        i += 1

    return used_images


def add_title_page(doc, title, subtitle, doc_date, summary, cover_image, font_name):
    title_p = doc.add_paragraph(style="Title")
    title_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_text_run(title_p, title, font_name, bold=True)

    meta_p = doc.add_paragraph()
    meta_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    meta_text = subtitle if not doc_date else f"{subtitle} | {doc_date}"
    add_text_run(meta_p, meta_text, font_name, italic=True)

    if summary:
        summary_p = doc.add_paragraph()
        summary_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        summary_p.paragraph_format.space_before = Pt(8)
        summary_p.paragraph_format.space_after = Pt(16)
        add_inline_formatting(summary_p, summary, font_name)

    if cover_image:
        cover_path = Path(cover_image)
        if cover_path.exists():
            doc.add_picture(str(cover_path), width=Cm(15.5))
            doc.paragraphs[-1].alignment = WD_ALIGN_PARAGRAPH.CENTER

    doc.add_page_break()


def add_images_section(doc, images, used_images, font_name):
    remaining = [img for img in images if img not in used_images]
    if not remaining:
        return
    p = doc.add_paragraph(style="Heading 1")
    add_text_run(p, "原型图集", font_name, bold=True)

    for index, image_path in enumerate(remaining, start=1):
        add_picture_block(doc, image_path, font_name, caption=f"图 {index} {normalize_image_name(image_path.name)}")


def main():
    args = parse_args()
    md_path = Path(args.md)
    images_dir = Path(args.images_dir)
    output_path = Path(args.output)

    if not md_path.exists():
        raise FileNotFoundError(f"Markdown 文件不存在: {md_path}")
    if not images_dir.exists() or not images_dir.is_dir():
        raise FileNotFoundError(f"图片目录不存在: {images_dir}")
    if output_path.suffix.lower() != ".docx":
        raise ValueError("输出文件必须是 .docx")

    lines = md_path.read_text(encoding="utf-8").splitlines()
    images = collect_images(images_dir)
    title = extract_title(lines, args.title)
    summary = extract_summary(lines)
    doc_date = args.doc_date or datetime.now().strftime("%Y-%m-%d")
    cover_image = args.cover_image or (str(images[0]) if images else None)
    headings = collect_headings(lines)

    doc = Document()
    set_doc_fonts(doc, args.font)

    section = doc.sections[0]
    section.top_margin = Cm(2.5)
    section.bottom_margin = Cm(2.2)
    section.left_margin = Cm(2.6)
    section.right_margin = Cm(2.6)

    add_title_page(doc, title, args.subtitle, doc_date, summary, cover_image, args.font)
    if args.toc:
        add_toc_page(doc, headings, args.font)

    used_images = render_markdown(doc, lines, args.font, images, inline_images=args.inline_images)
    if args.gallery_position == "end":
        doc.add_section(WD_SECTION_START.NEW_PAGE)
        add_images_section(doc, images, used_images, args.font)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(output_path))

    result = {
        "markdown": str(md_path),
        "images_dir": str(images_dir),
        "output": str(output_path),
        "image_count": len(images),
        "used_inline_images": len(used_images),
        "gallery_position": args.gallery_position,
        "toc": args.toc,
        "title": title,
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
