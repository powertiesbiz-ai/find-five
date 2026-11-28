#!/usr/bin/env python3
"""Find Five — Word Bank review document.
Plain-language styled builder in Keith's standing report style.
Reads the bank from /tmp/ff-bank.json, dumped from the game's real
data file (src/lib/bank.ts) so the document can never drift from
what the game deals. No em dashes or en dashes in the body text.
"""
import json

from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

BANK = json.load(open("/tmp/ff-bank.json"))
SETS = BANK["sets"]
ACTIVE = BANK["activeSeason"]

OUT = "/home/hatch/workspace/your_files/Find-Five-Word-Bank.docx"
TITLE = "Find Five: Word Bank (Season 2026)"

INK = RGBColor(0x1A, 0x1A, 0x1A)
GOLD = RGBColor(0x8A, 0x6D, 0x1F)
MUTED = RGBColor(0x55, 0x55, 0x55)

doc = Document()
for s in doc.sections:
    s.top_margin = s.bottom_margin = Inches(0.8)
    s.left_margin = s.right_margin = Inches(0.85)
st = doc.styles["Normal"]
st.font.name = "Calibri"
st.font.size = Pt(11)
st.font.color.rgb = INK
st.paragraph_format.space_after = Pt(7)
st.paragraph_format.line_spacing = Pt(15)


def shade(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:fill"), hexcolor)
    tcPr.append(shd)


def para(text, size=11, bold=False, italic=False, align=None, color=None,
         space_after=7, space_before=0):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.space_before = Pt(space_before)
    if align is not None:
        p.alignment = align
    r = p.add_run(text)
    r.font.size = Pt(size)
    r.bold = bold
    r.italic = italic
    if color is not None:
        r.font.color.rgb = color
    return p


def heading(text, size=15, page_break=False):
    if page_break:
        doc.add_page_break()
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(14)
    p.paragraph_format.space_after = Pt(5)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text)
    r.font.size = Pt(size)
    r.bold = True
    r.font.color.rgb = GOLD
    return p


def subhead(text):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(text)
    r.font.size = Pt(12)
    r.bold = True
    return p


def callout(label, text, fill="F4F1EA"):
    t = doc.add_table(rows=1, cols=1)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = t.cell(0, 0)
    shade(cell, fill)
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(2)
    r = p.add_run(label)
    r.bold = True
    r.font.size = Pt(10.5)
    p2 = cell.add_paragraph()
    p2.paragraph_format.space_after = Pt(2)
    r2 = p2.add_run(text)
    r2.font.size = Pt(10.5)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return t


def bullet(text):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.space_after = Pt(3)
    r = p.add_run(text)
    r.font.size = Pt(11)
    return p


def numbered(n, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(3)
    r = p.add_run(f"{n}.  {text}")
    r.font.size = Pt(11)
    return p


def set_row_cant_split(row):
    trPr = row._tr.get_or_add_trPr()
    el = OxmlElement("w:cantSplit")
    trPr.append(el)


def bank_table(sets, show_window=False):
    headers = ["#", "Theme (the hidden answer)", "The five hidden words",
               "Decoy themes"] + (["Window"] if show_window else [])
    t = doc.add_table(rows=1, cols=len(headers))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    hdr = t.rows[0]
    # Repeat the header row on every page the table spans.
    trPr = hdr._tr.get_or_add_trPr()
    el = OxmlElement("w:tblHeader")
    el.set(qn("w:val"), "true")
    trPr.append(el)
    set_row_cant_split(hdr)
    for i, h in enumerate(headers):
        cell = hdr.cells[i]
        shade(cell, "EFEBE3")
        p = cell.paragraphs[0]
        p.paragraph_format.space_after = Pt(1)
        r = p.add_run(h)
        r.bold = True
        r.font.size = Pt(9.5)
    for n, s in enumerate(sets, 1):
        row = t.add_row()
        set_row_cant_split(row)
        values = [
            str(n),
            s["theme"],
            "  ·  ".join(s["words"]),
            "  ·  ".join(s["decoys"]),
        ]
        if show_window:
            w = s["window"]
            values.append(f"{w['label']}: {w['start']} to {w['end']}")
        for i, v in enumerate(values):
            p = row.cells[i].paragraphs[0]
            p.paragraph_format.space_after = Pt(1)
            r = p.add_run(v)
            r.font.size = Pt(9.5)
    widths = [Inches(0.3), Inches(1.7), Inches(2.9), Inches(1.9)]
    if show_window:
        widths = [Inches(0.3), Inches(1.5), Inches(2.6), Inches(1.6), Inches(1.0)]
    for row in t.rows:
        for i, w in enumerate(widths):
            row.cells[i].width = w
    return t


def group(category, tier=None):
    out = [s for s in SETS if s["category"] == category]
    if tier is not None:
        out = [s for s in out if s["tier"] == tier]
    return out


# ═══════════ Title + Short Version ═══════════
para("FIND FIVE", size=12, bold=True, color=GOLD, space_after=0)
para("Word Bank: Season 2026", size=24, bold=True, space_after=2)
para("Every hidden theme the daily word search can deal, printed set by set for review.",
     italic=True, color=MUTED, space_after=12)

heading("THE SHORT VERSION", size=13)
para("Find Five is a free daily word search on the PowerTies apps page. Five single words from one theme hide in a grid of letters. There are no clues: under the board, five blank rows show only how long each word is. The player hunts the words down, and when all five are found, names the theme from four choices. Same board for everyone each day, a streak to protect, and a shareable result.")
para(f"This document is the whole bank for season {ACTIVE}: {len(SETS)} sets. {len(group('business'))} are business themes, {len(group('general'))} are general life, and {len(group('seasonal'))} are holiday sets that deal inside their holiday windows. Business sets are the majority on purpose: the game's first audience is the small-business owner, and the themes are the ones an owner lives.")
callout("REMEMBER",
        "Every word in this bank is a single word, one token of 3 to 10 letters. Word searches cannot hide phrases, so this bank was written word by word for the grid. The bank is also built to be replaced every year: every set carries its season, the game deals only the active season, and swapping in a new year's bank is a data-only change. The swap procedure is in Section 4 of this document.")
callout("THE NO-SHARED-THEME RULE",
        "Find Five and The Common Thread are both daily word games, and they must never serve the same theme on the same day. So no ordinary Find Five theme in this bank duplicates a Common Thread theme, in wording or in idea: same business world, different slice of it. The one exception is holidays, where both games may run a Christmas set at Christmas. When either game's bank is refreshed, the rule is re-checked across both banks (Section 4, step 5).")

heading("HOW TO READ THIS DOCUMENT", size=13)
bullet("Section 1 explains how a round plays, in plain terms.")
bullet("Section 2 explains how the game picks each day's set: tiers, holiday windows, and the no-repeat rotation.")
bullet("Section 3 is the bank itself, grouped so it can be reviewed a shelf at a time. Each set prints its theme, its five single words, and its three decoys.")
bullet("Section 4 is the yearly bank swap: how next year's bank goes in without touching the game's code.")

# ═══════════ Section 1 ═══════════
heading("1. HOW THE GAME PLAYS", page_break=True)
para("One round a day. The board is a grid of letters with five words hidden in it, running in straight lines. Under the board sit five blank rows, one per word, showing only the word's length, in a shuffled order. There are no clues and no hints about the theme: the lengths are the only help at the start.")
para("The player selects a straight run of letters, by dragging across it or by tapping its first and last letters. If the run spells one of the hidden words, forward or backward, the word locks in highlighted and its blank row fills with the word. When all five words are found, four themes appear: the real one and three decoys. A wrong pick is marked and the player picks again. The round completes when the theme is named, and the result records whether it was named on the first try or in a number of tries.")
para("A stuck player has one quiet way out: a small button marked Stuck? Reveal one word. It highlights a remaining word and counts it as found, marked as revealed so the player can see which words they earned and which one they were given. There is no losing in this game, the same no-lose rule as the other PowerTies daily games: finish the board, name the theme, and the day counts toward the streak.")
para("After a round, the next one unlocks at the later of the next morning or 12 hours after the round ended. One scored round a day, so each day's puzzle gets time to settle before the next one lands.")
subhead("The three tiers")
bullet("Easy: an 8 by 8 grid. Words run right and down only. The themes are tight and concrete, and the words are everyday words of 8 letters or fewer. Holiday sets are always Easy: they are meant to be obvious and fun.")
bullet("Standard: a 10 by 10 grid. Words also run on the diagonals. Themes are clear once two or three words are in, and at least one decoy usually fits part of the set.")
bullet("Hard: a 12 by 12 grid. Words run in all eight directions, including backward. The themes are looser or more specialized, the words longer or less obvious, and a decoy can genuinely fit several of the words.")
para("Each day's tier is dealt from a fixed rhythm (about 30 percent Easy, 45 percent Standard, 25 percent Hard, and never three Hard days in a row), so players cannot predict a hard day from the calendar.")

# ═══════════ Section 2 ═══════════
heading("2. HOW EACH DAY'S SET IS PICKED")
subhead("Holiday windows come first")
para("If a date falls inside a holiday window, that holiday's set deals that day, ahead of everything else. The windows are listed with the seasonal sets in Section 3. When a window holds more than one set (Christmas holds three), the sets rotate across the days of the window.")
subhead("The no-repeat rotation")
para("On an ordinary day, the game deals from the pool for that day's tier. The dealing order is a fixed shuffle of the whole pool, the same for every player, and it runs without repeats: a set cannot come up again until every set in its tier's pool has been dealt. When a pool runs out, a fresh shuffle of the same pool begins.")
callout("THE REPEAT HORIZON, IN PLAIN TERMS",
        "With 33 Easy, 45 Standard, and 26 Hard sets in the season 2026 bank, a daily player gets 107 days of unique play before the first repeat appears (the first repeat lands on day 108, measured against the game's real dealing code). That is the reason for the yearly swap in Section 4: a fresh bank each year keeps the game ahead of a good memory.")
subhead("Words to know")
bullet("Set: one hidden theme with its five words and three decoys.")
bullet("Pool: all the sets of one tier in the active season.")
bullet("Season: the bank year a set belongs to. Only the active season is dealt.")
bullet("Blank: a row under the board showing one hidden word's length until the word is found.")

# ═══════════ Section 3 ═══════════
heading("3. THE BANK, SET BY SET", page_break=True)
para("Every word is a single word, ready to hide in the grid. The three decoys are the wrong answers offered beside the real theme when the player names it.", italic=True, color=MUTED)

for cat_label, category in [("Business", "business"), ("General life", "general")]:
    for tier_label, tier in [("Easy", "easy"), ("Standard", "standard"), ("Hard", "hard")]:
        sets = group(category, tier)
        heading(f"{cat_label} · {tier_label} ({len(sets)} sets)", size=13)
        bank_table(sets)

heading(f"Holiday sets · Easy, dealt in-window ({len(group('seasonal'))} sets)", size=13)
bank_table(group("seasonal"), show_window=True)

# ═══════════ Section 4 ═══════════
heading("4. THE YEARLY BANK SWAP", page_break=True)
para("Players with good memories will remember repeated sets, so the bank is replaced every year. The swap is data-only: the game's code does not change. Everything happens in one file, src/lib/bank.ts in the find-five repository, plus the game's own test run.")
numbered(1, "Write the new year's sets in the same shape as this document: a theme, five single words, three decoy themes, a tier, a category, and tags. Keep business sets the majority, and keep the tier pools near the current balance (about 33 Easy, 45 Standard, 26 Hard) so the repeat horizon stays long.")
numbered(2, "Hold the single-word rule on every word: one token, letters only, 3 to 10 letters, no spaces and no hyphens. A word must also fit its tier's grid: Easy words are 8 letters or fewer, Standard words 10 or fewer. The game's tests check all of this, but a word that breaks the rule should never be written in the first place.")
numbered(3, "Set the season field on every new set to the new year (for example, season: 2027). Holiday sets also carry their window, the same windows as this year unless a holiday plan changes.")
numbered(4, "Put the new sets in src/lib/bank.ts. The old season's sets can stay in the file or be deleted; only the active season is ever dealt, so leaving them is harmless history.")
numbered(5, "Re-check the no-shared-theme rule across BOTH word games. No ordinary Find Five theme may duplicate a theme in The Common Thread's current bank, in wording or in idea; holiday themes are the one exception. Refresh the snapshot of Common Thread themes kept in the Find Five tests (tests/fixtures/common-thread-themes.json) from the Common Thread bank, and run both games' test suites: the Find Five suite pins the rule word for word, and the idea-level check is a careful read of the two theme lists side by side.")
numbered(6, "Flip one line: ACTIVE_SEASON at the top of bank.ts, from the old year to the new year. That single line is the whole switch.")
numbered(7, "Run the game's tests (npm test). The suite checks the bank's integrity: the single-word rule on every word, five unique words per set, three unique decoys that differ from the theme, valid tiers and tags, a season on every set, business sets in the majority, a holiday window on every seasonal set, the no-shared-theme rule, and proof that every set in the bank can actually be placed in its tier's grid. It also re-measures the repeat horizon for the new bank.")
numbered(8, "Ship the app the normal way (push to the repository; the site redeploys itself) and play one round to confirm the new bank is live.")
numbered(9, "Print the new bank for review the same way this document was made: dump the bank from the data file and rebuild the review document, so the paper copy can never drift from what the game deals.")
callout("WATCH OUT",
        "Do not edit the dealing code to force a particular set onto a particular day. Holiday sets already deal themselves through their windows, and everything else belongs to the rotation. If a date must carry a special set, give it a seasonal window in the data file and let the window do the work.")

para("")
para("Prepared by Tank for Keith Tully, PowerTies Consulting Group · November 27, 2026",
     bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, space_after=0)

# ═══════════ Core properties ═══════════
cp = doc.core_properties
cp.author = "PowerTies Consulting Group"
cp.last_modified_by = "PowerTies Consulting Group"
cp.title = TITLE
cp.comments = ""
cp.keywords = ""
cp.category = ""

doc.save(OUT)
print("saved", OUT)
