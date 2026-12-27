"""Checks every claim that build-deck.js recorded against the project files and the finished deck.

Use, in the folder NumberGame:  python3 slides/source/check-deck.py [text version of the playbook]
"""
import json
import re
import subprocess
import sys
from pathlib import Path

from pptx import Presentation

ROOT = Path(__file__).resolve().parents[2]
playbook = Path(sys.argv[1]) if len(sys.argv) > 1 else None
PAGE_REFERENCES = {5: "Five questions", 8: "README.md", 9: "intent.md", 10: "spec.md", 14: "48 requirements",
                   16: "plan.md", 17: "Questions", 18: "without approval", 19: "CLAUDE.md", 20: "classes",
                   21: "One guess", 22: "Test-driven", 24: "Three kinds", 25: "One requirement"}


def plain(text):
    """Leaves out Markdown marks, spaces and the shape of quotation marks, which may differ on a slide."""
    text = text.replace("“", '"').replace("”", '"').replace("’", "'").replace("\n> ", "\n")
    return re.sub(r"[\s`]|\*\*", "", text)


def texts(shapes):
    for shape in shapes:
        if shape.has_text_frame:
            yield shape.text_frame.text
        if getattr(shape, "has_table", False) and shape.has_table:
            for row in shape.table.rows:
                yield from (cell.text for cell in row.cells)


def answer(secret, guess):
    marks = "".join("+" if s == g else "-" if g in secret else "0" for s, g in zip(secret, guess))
    parts = [sign + str(marks.count(sign)) for sign in "+-" if sign in marks]
    return marks, " ".join(parts) or "0"


def ids_in(pattern, *files):
    names = [name for file in files for name in re.findall(pattern, file.read_text())]
    return {found for name in names for found in re.findall(r"NG-\w+\.\d+", name)}


slides = [plain("\n".join(texts(slide.shapes))) for slide in Presentation(ROOT / "slides/Number-Guessing-Game-SDD.pptx").slides]
spec = (ROOT / "spec/spec.md").read_text()
rows = re.findall(r"(?m)^\| (NG-\w+\.\d+)(?: `(\(?\*\)?)`)? \|", spec.split("## 2.")[1].split("## 3.")[0])
failures, checked = [], 0


def check(ok, what):
    global checked
    checked += 1
    if not ok:
        failures.append(what)


for claim in json.loads((ROOT / "slides/source/claims.json").read_text()):
    number = claim["slide"]
    on_slide = slides[number - 1]
    where = f"page {number}: "
    if "text" in claim:
        source = claim["source"]
        path = playbook if source == "playbook" else Path(source).expanduser() if source.startswith("~") else ROOT / source
        if path is None:
            print(f"NOT CHECKED, no playbook given: {where}{claim['text']}")
        else:
            check(plain(claim["text"]) in plain(path.read_text()), f"{where}not in {source}: {claim['text']}")
        if not claim.get("hidden"):
            check(plain(claim["text"]) in on_slide, f"{where}not on the slide: {claim['text']}")
    elif "answer" in claim:
        a = claim["answer"]
        check(answer(a["secret"], a["guess"]) == (a["marks"], a["expected"]), f"{where}wrong answer: {a}")
        check(plain(a["expected"]) in on_slide, f"{where}answer not on the slide: {a}")
    elif "counts" in claim:
        counts = {mark: sum(1 for _, m in rows if (m or "none") == mark) for mark in claim["counts"]}
        check(counts == claim["counts"], f"{where}the spec has {counts}")
    elif "coverage" in claim:
        tests = list((ROOT / "java/src/test/java").rglob("*Test.java"))
        tested = ids_in(r'@DisplayName\("([^"]*)"', *tests) | ids_in(r'check\("([^"]*)"', ROOT / "java/src/test/browser/check-pages.mjs")
        check(tested == {i for i, _ in rows} and len(rows) == claim["coverage"], f"{where}{len(rows)} requirements, {len(tested)} tested")
    elif "commit" in claim:
        c = claim["commit"]
        found = subprocess.run(["git", "log", "-1", "--date=format:%H:%M", "--format=%ad|%s", c["hash"]], cwd=ROOT, capture_output=True, text=True).stdout.strip()
        check(found == f"{c['time']}|{c['subject']}", f"{where}git says: {found}")
    elif "exists" in claim:
        check((ROOT / claim["exists"]).exists(), f"{where}missing file: {claim['exists']}")

for number, words in PAGE_REFERENCES.items():
    check(plain(words) in slides[number - 1], f"page {number} is not about: {words}")
if playbook:
    check(not re.search(r"spec-driven|\bSDD\b", playbook.read_text(), re.I), "the playbook uses the term spec-driven development")
diagrams = list((ROOT / "java/design").glob("*.puml"))
check(sorted(sum(1 for d in diagrams if d.name.startswith(k)) for k in ("class", "sequence")) == [3, 6], "not 3 class and 6 sequence diagrams")

print("\n".join(failures) or "No claim failed.")
print(f"{checked} checks, {len(failures)} failed")
sys.exit(1 if failures else 0)
