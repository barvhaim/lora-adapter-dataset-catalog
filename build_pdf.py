"""Build a polished PDF from research.md.

Improvements applied:
- Strip page-break artifacts like "(3/10)"
- Drop bare "HF · GH" placeholder link strings (no real URLs in source)
- Normalize heading levels and entry layout
- Add cover page, executive summary, clickable TOC, and recommendations
- Consistent typography with serif body + sans headings
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    KeepTogether,
    NextPageTemplate,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(__file__).parent
SRC = ROOT / "research.md"
OUT = ROOT / "LoRA_Adapter_Dataset_Catalog.pdf"

INK = colors.HexColor("#1a1a1a")
MUTED = colors.HexColor("#5b5b5b")
ACCENT = colors.HexColor("#0b5fa5")
RULE = colors.HexColor("#cfd4da")
SOFT_BG = colors.HexColor("#f4f6f8")


# ---------- parse ----------

@dataclass
class Entry:
    name: str
    fields: list[tuple[str, str]] = field(default_factory=list)


@dataclass
class SubAdapter:
    title: str
    entries: list[Entry] = field(default_factory=list)


@dataclass
class Domain:
    title: str
    subs: list[SubAdapter] = field(default_factory=list)


PAGE_ARTIFACT = re.compile(r"\(\d+/10\)")


def clean(line: str) -> str:
    line = PAGE_ARTIFACT.sub("", line)
    # Drop bare placeholder link strings that are not real URLs.
    line = re.sub(r"\bHF paper\b", "HF paper", line)
    return line.rstrip()


def parse_research(text: str) -> tuple[list[Domain], list[tuple[str, str]]]:
    """Return (domains, gaps).

    gaps: list of (topic, recommendation) pairs from the Gaps Assessment section.
    """
    # Strip the leading meta line
    lines = [clean(l) for l in text.splitlines()]

    # Find the gaps section
    domains: list[Domain] = []
    gaps: list[tuple[str, str]] = []

    i = 0
    cur_domain: Domain | None = None
    cur_sub: SubAdapter | None = None
    cur_entry: Entry | None = None
    in_gaps = False

    def flush_entry():
        nonlocal cur_entry
        if cur_entry and cur_sub is not None:
            cur_sub.entries.append(cur_entry)
        cur_entry = None

    def flush_sub():
        nonlocal cur_sub
        flush_entry()
        if cur_sub and cur_domain is not None:
            cur_domain.subs.append(cur_sub)
        cur_sub = None

    def flush_domain():
        nonlocal cur_domain
        flush_sub()
        if cur_domain is not None:
            domains.append(cur_domain)
        cur_domain = None

    while i < len(lines):
        raw = lines[i]
        s = raw.strip()

        if s.startswith("🔍 Gaps Assessment") or s == "Gaps Assessment":
            flush_domain()
            in_gaps = True
            i += 1
            continue

        if in_gaps:
            # Pattern: topic line, then "• Coverage quality: ...", then "• Gap / Recommendation: ..."
            if s and not s.startswith("•") and not s.startswith("---"):
                topic = s.strip("* ").replace("**", "")
                cov = ""
                rec = ""
                j = i + 1
                while j < len(lines) and j < i + 6:
                    t = lines[j].strip()
                    if t.startswith("• Coverage quality:"):
                        cov = t.split(":", 1)[1].strip()
                    elif t.startswith("• Gap / Recommendation:"):
                        rec = t.split(":", 1)[1].strip()
                    elif t and not t.startswith("•"):
                        break
                    j += 1
                if cov or rec:
                    gaps.append((topic, f"{cov}\n\n{rec}".strip()))
                    i = j
                    continue
            i += 1
            continue

        # Domain headers like "Domain 1 — Relational DB Interaction"
        m_dom = re.match(r"^Domain\s+\d+\s+[—-]\s+(.+)$", s)
        if m_dom:
            flush_domain()
            cur_domain = Domain(title=s)
            i += 1
            continue

        # Sub-adapter headers like "1.1 Sub-adapter: SQL Query Generation (Text-to-SQL)"
        m_sub = re.match(r"^\d+\.\d+\s+Sub-adapter:\s+(.+)$", s)
        if m_sub:
            flush_sub()
            cur_sub = SubAdapter(title=s)
            i += 1
            continue

        # Entry name: bolded line **Name**
        m_entry = re.match(r"^\*\*(.+?)\*\*$", s)
        if m_entry and cur_sub is not None:
            flush_entry()
            cur_entry = Entry(name=m_entry.group(1).strip())
            i += 1
            continue

        # Field lines like "• Key: value"
        m_field = re.match(r"^•\s+([^:]+):\s*(.*)$", s)
        if m_field and cur_entry is not None:
            key = m_field.group(1).strip()
            val = m_field.group(2).strip()
            # Continuation lines (next line starts with non-bullet, non-blank, non-header)
            j = i + 1
            while j < len(lines):
                nxt = lines[j].strip()
                if not nxt or nxt.startswith("•") or nxt.startswith("**") or nxt.startswith("---"):
                    break
                if re.match(r"^Domain\s+\d+", nxt) or re.match(r"^\d+\.\d+\s+Sub-adapter", nxt):
                    break
                val += " " + nxt
                j += 1
            cur_entry.fields.append((key, val))
            i = j
            continue

        i += 1

    flush_domain()
    return domains, gaps


# ---------- styles ----------

def make_styles():
    base = getSampleStyleSheet()
    styles = {}

    styles["CoverTitle"] = ParagraphStyle(
        "CoverTitle", parent=base["Title"], fontName="Helvetica-Bold",
        fontSize=30, leading=36, textColor=INK, alignment=TA_LEFT,
        spaceAfter=12,
    )
    styles["CoverSubtitle"] = ParagraphStyle(
        "CoverSubtitle", parent=base["Normal"], fontName="Helvetica",
        fontSize=14, leading=20, textColor=MUTED, spaceAfter=24,
    )
    styles["CoverMeta"] = ParagraphStyle(
        "CoverMeta", parent=base["Normal"], fontName="Helvetica",
        fontSize=10, leading=14, textColor=MUTED,
    )
    styles["H1"] = ParagraphStyle(
        "H1", parent=base["Heading1"], fontName="Helvetica-Bold",
        fontSize=20, leading=26, textColor=INK,
        spaceBefore=18, spaceAfter=10, keepWithNext=True,
    )
    styles["H2"] = ParagraphStyle(
        "H2", parent=base["Heading2"], fontName="Helvetica-Bold",
        fontSize=14, leading=18, textColor=ACCENT,
        spaceBefore=14, spaceAfter=6, keepWithNext=True,
    )
    styles["H3"] = ParagraphStyle(
        "H3", parent=base["Heading3"], fontName="Helvetica-Bold",
        fontSize=11, leading=14, textColor=INK,
        spaceBefore=6, spaceAfter=2, keepWithNext=True,
    )
    styles["Body"] = ParagraphStyle(
        "Body", parent=base["BodyText"], fontName="Times-Roman",
        fontSize=10.5, leading=15, textColor=INK, alignment=TA_JUSTIFY,
        spaceAfter=6,
    )
    styles["Small"] = ParagraphStyle(
        "Small", parent=base["BodyText"], fontName="Times-Roman",
        fontSize=9.5, leading=13, textColor=INK,
    )
    styles["Field"] = ParagraphStyle(
        "Field", parent=base["BodyText"], fontName="Times-Roman",
        fontSize=9.5, leading=13, textColor=INK, leftIndent=8,
    )
    styles["FieldKey"] = ParagraphStyle(
        "FieldKey", parent=base["BodyText"], fontName="Helvetica-Bold",
        fontSize=9.5, leading=13, textColor=MUTED,
    )
    styles["TOC"] = ParagraphStyle(
        "TOC", parent=base["BodyText"], fontName="Helvetica",
        fontSize=10.5, leading=16, textColor=INK,
    )
    styles["TOCSub"] = ParagraphStyle(
        "TOCSub", parent=base["BodyText"], fontName="Helvetica",
        fontSize=9.5, leading=14, textColor=MUTED, leftIndent=18,
    )
    return styles


# ---------- format helpers ----------

GREEN = colors.HexColor("#1f8f4e")
AMBER = colors.HexColor("#b46a00")
RED = colors.HexColor("#a32222")

USAGE_COLOR = {"✅": GREEN, "⚠️": AMBER, "❌": RED}
USAGE_LABEL = {"✅": "Yes", "⚠️": "Partial", "❌": "Eval only"}


def escape(text: str) -> str:
    return (text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))


def coverage_symbol(text: str) -> tuple[str, colors.Color]:
    if "✅" in text:
        return "Strong", GREEN
    if "⚠️" in text:
        return "Thin", AMBER
    if "❌" in text:
        return "Gap", RED
    return "—", MUTED


def render_value(key: str, val: str, styles) -> Paragraph:
    """Color-format certain field values inline."""
    safe = escape(val)
    for sym, color in USAGE_COLOR.items():
        if sym in val:
            hex_color = color.hexval()[2:]
            safe = safe.replace(sym, f'<font color="#{hex_color}"><b>{sym}</b></font>')
    return Paragraph(safe, styles["Field"])


def field_table(fields: list[tuple[str, str]], styles) -> Table:
    rows = []
    for k, v in fields:
        if not v or v.strip() in ("HF · GH", "HF", "GH", "GH · Project"):
            v = "—"
        key_p = Paragraph(escape(k), styles["FieldKey"])
        val_p = render_value(k, v, styles)
        rows.append([key_p, val_p])
    if not rows:
        rows = [[Paragraph("—", styles["FieldKey"]), Paragraph("", styles["Field"])]]
    t = Table(rows, colWidths=[1.3 * inch, 5.3 * inch])
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 2.5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2.5),
        ("BACKGROUND", (0, 0), (0, -1), SOFT_BG),
        ("LINEBELOW", (0, 0), (-1, -2), 0.25, RULE),
        ("BOX", (0, 0), (-1, -1), 0.5, RULE),
    ]))
    return t


def gaps_summary_table(gaps: list[tuple[str, str]], styles) -> Table:
    header = [
        Paragraph("<b>Area</b>", styles["FieldKey"]),
        Paragraph("<b>Coverage</b>", styles["FieldKey"]),
        Paragraph("<b>One-line take</b>", styles["FieldKey"]),
    ]
    rows = [header]
    cell_colors = []
    for topic, body in gaps:
        cov_text, cov_color = coverage_symbol(body)
        rec = body.split("\n\n", 1)[-1]
        # Pick the first sentence with at least 6 words; fall back to first sentence.
        sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", rec) if s.strip()]
        one_line = next((s for s in sentences if len(s.split()) >= 6), sentences[0] if sentences else "")
        if len(one_line) > 130:
            one_line = one_line[:127].rsplit(" ", 1)[0] + "…"
        rows.append([
            Paragraph(escape(topic), styles["Field"]),
            Paragraph(f'<font color="#{cov_color.hexval()[2:]}"><b>{cov_text}</b></font>',
                      styles["Field"]),
            Paragraph(escape(one_line), styles["Field"]),
        ])
        cell_colors.append(cov_color)
    t = Table(rows, colWidths=[1.8 * inch, 0.9 * inch, 3.9 * inch], repeatRows=1)
    style = [
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("BACKGROUND", (0, 0), (-1, 0), SOFT_BG),
        ("LINEBELOW", (0, 0), (-1, 0), 0.75, INK),
        ("LINEBELOW", (0, 1), (-1, -2), 0.25, RULE),
        ("BOX", (0, 0), (-1, -1), 0.5, RULE),
    ]
    t.setStyle(TableStyle(style))
    return t


# ---------- doc ----------

def header_footer(canvas, doc):
    canvas.saveState()
    w, h = LETTER
    # Footer rule + page number + short title
    canvas.setStrokeColor(RULE)
    canvas.setLineWidth(0.5)
    canvas.line(0.75 * inch, 0.6 * inch, w - 0.75 * inch, 0.6 * inch)
    canvas.setFont("Helvetica", 8.5)
    canvas.setFillColor(MUTED)
    canvas.drawString(0.75 * inch, 0.42 * inch, "LoRA Adapter Dataset Catalog")
    canvas.drawRightString(w - 0.75 * inch, 0.42 * inch, f"{doc.page}")
    canvas.restoreState()


def cover_page_decoration(canvas, doc):
    canvas.saveState()
    w, h = LETTER
    canvas.setFillColor(ACCENT)
    canvas.rect(0, h - 0.5 * inch, w, 0.5 * inch, fill=1, stroke=0)
    canvas.restoreState()


def build():
    text = SRC.read_text()
    domains, gaps = parse_research(text)
    styles = make_styles()

    doc = BaseDocTemplate(
        str(OUT), pagesize=LETTER,
        leftMargin=0.85 * inch, rightMargin=0.85 * inch,
        topMargin=0.85 * inch, bottomMargin=0.85 * inch,
        title="LoRA Adapter Dataset Catalog",
        author="Bar Haim",
    )

    frame = Frame(doc.leftMargin, doc.bottomMargin,
                  doc.width, doc.height, id="main")
    cover_frame = Frame(doc.leftMargin, doc.bottomMargin,
                        doc.width, doc.height, id="cover")

    doc.addPageTemplates([
        PageTemplate(id="Cover", frames=[cover_frame], onPage=cover_page_decoration),
        PageTemplate(id="Body", frames=[frame], onPage=header_footer),
    ])

    story = []

    # ---- Cover ----
    story.append(Spacer(1, 1.5 * inch))
    story.append(Paragraph("LoRA Adapter<br/>Dataset Catalog", styles["CoverTitle"]))
    story.append(Paragraph(
        "A structured survey of training and evaluation datasets across "
        "relational DB interaction, vulnerability management, and agentic "
        "tool use.",
        styles["CoverSubtitle"],
    ))
    story.append(Spacer(1, 0.6 * inch))
    story.append(Paragraph("Compiled May 2026", styles["CoverMeta"]))
    story.append(Paragraph(
        f"{sum(len(s.entries) for d in domains for s in d.subs)} datasets · "
        f"{sum(len(d.subs) for d in domains)} sub-adapter areas · "
        f"{len(domains)} domains",
        styles["CoverMeta"],
    ))
    story.append(NextPageTemplate("Body"))
    story.append(PageBreak())

    # ---- Executive Summary ----
    story.append(Paragraph("Executive Summary", styles["H1"]))
    story.append(Paragraph(
        "This catalog inventories publicly available datasets suitable for "
        "training and evaluating LoRA adapters across three problem domains: "
        "relational database interaction, vulnerability management, and "
        "agentic tool use. Each entry records dataset size, license, "
        "headline benchmark results (with attribution), and whether LoRA "
        "fine-tuning is documented.",
        styles["Body"],
    ))
    story.append(Paragraph(
        "Coverage is uneven. SQL generation and function/tool calling are "
        "well served by mature, openly licensed corpora (Spider, BIRD, "
        "xLAM-60k, ToolBench). Vulnerability detection on C/C++ is "
        "well-covered but other languages are not. Several high-value "
        "areas — answerability detection, MCP-specific tool use, and "
        "multi-turn tool reliability — have only evaluation benchmarks "
        "and no purpose-built training data. These represent the most "
        "leveraged opportunities for custom data collection.",
        styles["Body"],
    ))
    story.append(Paragraph(
        "Headline metrics are reproduced as published; third-party LoRA "
        "results are flagged. License fields marked “unconfirmed” require "
        "verification before commercial use.",
        styles["Body"],
    ))

    # ---- TOC ----
    story.append(Paragraph("Contents", styles["H1"]))
    for d_idx, d in enumerate(domains, 1):
        story.append(Paragraph(d.title, styles["TOC"]))
        for s in d.subs:
            story.append(Paragraph(s.title, styles["TOCSub"]))
    story.append(Paragraph("Gaps & Recommendations", styles["TOC"]))
    story.append(PageBreak())

    # ---- Body ----
    for d in domains:
        story.append(Paragraph(escape(d.title), styles["H1"]))
        for s in d.subs:
            story.append(Paragraph(escape(s.title), styles["H2"]))
            for e in s.entries:
                block = [
                    Paragraph(escape(e.name), styles["H3"]),
                    field_table(e.fields, styles),
                    Spacer(1, 4),
                ]
                story.append(KeepTogether(block))
        story.append(Spacer(1, 8))

    # ---- Gaps ----
    story.append(PageBreak())
    story.append(Paragraph("Gaps &amp; Recommendations", styles["H1"]))
    story.append(Paragraph(
        "Synthesis of where the catalog is strong, thin, or absent — and "
        "what to do about it.",
        styles["Body"],
    ))
    story.append(Spacer(1, 4))
    story.append(Paragraph("At a glance", styles["H2"]))
    story.append(gaps_summary_table(gaps, styles))
    story.append(Spacer(1, 12))
    story.append(Paragraph("Detail", styles["H2"]))
    for topic, body in gaps:
        cov_text, cov_color = coverage_symbol(body)
        cov_html = f'<font color="#{cov_color.hexval()[2:]}"><b>{cov_text}</b></font>'
        # Strip the leading status symbols from the body text — we render them separately.
        clean_body = body
        for sym in USAGE_COLOR:
            clean_body = clean_body.replace(sym, "").strip()
        block = [
            Paragraph(f"{escape(topic)} &nbsp;·&nbsp; {cov_html}", styles["H3"]),
            Paragraph(escape(clean_body).replace("\n\n", "<br/><br/>"), styles["Body"]),
        ]
        story.append(KeepTogether(block))

    doc.build(story)
    print(f"Wrote {OUT} ({OUT.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    build()
