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
PAGE_REFERENCES = {26: "second request", 27: "New files", 28: "only one spec.md", 30: "NG-Del.6", 31: "without losing", 33: "The tests failed first", 34: "REVIEW.md", 35: "independent reviewer", 36: "what the reviewer found", 37: "damaged letter", 38: "Deliberate mistakes", 39: "the author reviews the tests", 40: "Two requests", 41: "one decision led to another", 42: "Four places", 43: "tests reviewed before the code", 45: "Test results", 46: "The author's check", 47: "review-2.md", 48: "A repeated mistake", 49: "the tests after review 2",
                   50: "The fifth intent", 51: "what changes when 4", 52: "reviewed before the code", 53: "with 2 and with 5 digits", 54: "35 of 37", 55: "The sixth intent", 56: "review-3.md", 57: "A second rule", 58: "the tests after review 3", 59: "The seventh intent", 60: "The architecture", 61: "Four weak points",
                   62: "Intents 8 to 11", 63: "Intent 11", 64: "spec.md, version 5", 65: "A turn is", 66: "An accepted test", 67: "crosses and questions", 68: "review-5.md", 69: "the tests after review 5",
                   70: "The git history", 71: "What the author did", 72: "Files to open",
                   5: "Five questions", 12: "Four concerns", 8: "README.md", 9: "intent.md", 10: "spec.md", 14: "48 requirements",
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


def git(*arguments):
    return subprocess.run(["git", *arguments], cwd=ROOT, capture_output=True, text=True, check=True).stdout


def read(name, at=None):
    """The text of a project file: as it is now, or as it was in the commit "at"."""
    return git("show", f"{at}:{name}") if at else (ROOT / name).read_text()


def requirements(at=None):
    """The ID and the mark of every requirement in the spec."""
    section = read("spec/spec.md", at).split("## 2.")[1].split("## 3.")[0]
    return re.findall(r"(?m)^\| (NG-\w+\.\d+)(?: `(\(?\*\)?)`)? \|(.*)$", section)


def ids_in(pattern, *texts_of_files):
    names = [name for text in texts_of_files for name in re.findall(pattern, text)]
    return {found for name in names for found in re.findall(r"NG-\w+\.\d+", name)}


slides = [plain("\n".join(texts(slide.shapes))) for slide in Presentation(ROOT / "slides/Number-Guessing-Game-SDD.pptx").slides]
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
        if source == "playbook" and playbook is None:
            print(f"NOT CHECKED, no playbook given: {where}{claim['text']}")
        else:
            content = playbook.read_text() if source == "playbook" else Path(source).expanduser().read_text() if source.startswith("~") else read(source, claim.get("at"))
            check(plain(claim["text"]) in plain(content), f"{where}not in {source}: {claim['text']}")
        if not claim.get("hidden"):
            check(plain(claim["text"]) in on_slide, f"{where}not on the slide: {claim['text']}")
    elif "answer" in claim:
        a = claim["answer"]
        check(answer(a["secret"], a["guess"]) == (a["marks"], a["expected"]), f"{where}wrong answer: {a}")
        check(plain(a["expected"]) in on_slide, f"{where}answer not on the slide: {a}")
    elif "counts" in claim:
        counts = {mark: sum(1 for _, m, _ in requirements(claim.get("at")) if (m or "none") == mark) for mark in claim["counts"]}
        check(counts == claim["counts"], f"{where}the spec has {counts}")
    elif "coverage" in claim:
        at = claim.get("at")
        files = git("ls-tree", "-r", "--name-only", at or "HEAD", "java/src/test/java").split()
        tests = [read(name, at) for name in files if name.endswith("Test.java")]
        tested = ids_in(r'@DisplayName\("([^"]*)"', *tests) | ids_in(r'check\("([^"]*)"', read("java/src/test/browser/check-pages.mjs", at))
        rows = requirements(at)
        check(tested == {i for i, _, _ in rows} and len(rows) == claim["coverage"], f"{where}{len(rows)} requirements, {len(tested)} tested")
    elif "unchanged" in claim:
        old, new = requirements(claim["from"]), requirements(claim.get("to"))
        same = sum(1 for row in old if row in new)
        changed = len(old) - same
        added = len(new) - len(old)
        check((same, changed, added) == (claim["unchanged"], claim.get("changed", 0), claim["added"]) and {i for i, _, _ in old} <= {i for i, _, _ in new},
              f"{where}{same} of {len(old)} unchanged, {changed} changed, {added} added")
    elif "same_tests" in claim:
        before, after = claim["same_tests"]
        check(git("diff", before, after, "--", "java/src/test") == "", f"{where}tests differ between {before} and {after}")
    elif "only_added_tests" in claim:
        before, after = claim["only_added_tests"]
        diff = git("diff", before, after, "--", "java/src/test").splitlines()
        removed = [line for line in diff if line.startswith("-") and not line.startswith("---")]
        added = sum(1 for line in diff if line.startswith("+") and "@DisplayName" in line)
        check(not removed and added == claim["added"], f"{where}{len(removed)} test lines removed, {added} tests added")
    elif "mistakes4" in claim:
        lines = [line for line in read("slides/source/evidence/deliberate-mistakes.txt").split("VERSION 4,")[1].split("INTENT 6,")[0].splitlines() if " => " in line]
        found = [len(lines), sum("NOT NOTICED at first" in line for line in lines)]
        check(found == claim["mistakes4"], f"{where}mistakes, not noticed at first: {found}")
    elif "mistakes6" in claim:
        lines = [line for line in read("slides/source/evidence/deliberate-mistakes.txt").split("INTENT 6,")[1].split("REVIEW 3,")[0].splitlines() if " => " in line]
        found = [len(lines), sum("NOT NOTICED" in line for line in lines)]
        check(found == claim["mistakes6"], f"{where}mistakes for intent 6, not noticed: {found}")
    elif "mistakes7" in claim:
        lines = [line for line in read("slides/source/evidence/deliberate-mistakes.txt").split("REVIEW 3,")[1].split("INTENT 7,")[0].splitlines() if " => " in line]
        found = [len(lines), sum(line.endswith("=> NOTICED") for line in lines)]
        check(found == claim["mistakes7"], f"{where}mistakes after review 3, noticed: {found}")
    elif "mistakes_intent7" in claim:
        lines = [line for line in read("slides/source/evidence/deliberate-mistakes.txt").split("INTENT 7,")[1].split("STRUCTURE,")[0].splitlines() if " => " in line]
        found = [len(lines), sum("=> NOTICED" in line for line in lines)]
        check(found == claim["mistakes_intent7"], f"{where}mistakes for intent 7, noticed: {found}")
    elif "mistakes_structure" in claim:
        lines = [line for line in read("slides/source/evidence/deliberate-mistakes.txt").split("STRUCTURE,")[1].split("VERSION 5,")[0].splitlines() if " => " in line]
        found = [len(lines), sum("=> NOTICED" in line for line in lines)]
        check(found == claim["mistakes_structure"], f"{where}mistakes in the structure, noticed: {found}")
    elif "mistakes_version5" in claim:
        before, after = (part.splitlines() for part in read("slides/source/evidence/deliberate-mistakes.txt").split("VERSION 5,")[1].split("REVIEW 5,"))
        found = [sum("=> NOTICED" in line for line in lines) for lines in (before, after)]
        check(found == claim["mistakes_version5"], f"{where}mistakes in version 5, noticed: {found}")
    elif "same_files" in claim:
        c = claim["same_files"]
        check(all((ROOT / file).exists() for file in c["files"]) and git("diff", c["from"], c["to"], "--", *c["files"]) == "", f"{where}changed since {c['from']}: {c['files']}")
    elif "lines_of" in claim:
        c = claim["lines_of"]
        found = len(read(c["file"], c.get("at")).splitlines())
        check(found == c["lines"], f"{where}{c['file']} has {found} lines")
    elif "browser_checks_added" in claim:
        before, after = (read("java/src/test/browser/check-pages.mjs", at) for at in claim["browser_checks_added"])
        # The two checks in the loop over both languages run twice.
        added = after.count(" check(") - before.count(" check(") + after.count("${language}`, await fits()") - before.count("${language}`, await fits()")
        check(added == claim["added"], f"{where}{added} browser checks added")
    elif "commit" in claim:
        c = claim["commit"]
        found = subprocess.run(["git", "log", "-1", "--date=format:%m-%d %H:%M", "--format=%ad|%s", c["hash"]], cwd=ROOT, capture_output=True, text=True).stdout.strip()
        check(found == f"{c['time']}|{c['subject']}", f"{where}git says: {found}")
    elif "mistakes" in claim:
        before, after = read("slides/source/evidence/deliberate-mistakes.txt").split("AFTER")
        noticed = [sum(1 for line in part.splitlines() if " => maven" in line and "FAIL" in line) for part in (before, after.split("The line")[0])]
        check(noticed == claim["mistakes"], f"{where}noticed: {noticed}")
    elif "tag" in claim:
        t = claim["tag"]
        found = subprocess.run(["git", "rev-parse", "--short", t["name"] + "^{commit}"], cwd=ROOT, capture_output=True, text=True).stdout.strip()
        check(found == t["hash"] and t["name"] in on_slide and t["hash"] in on_slide, f"{where}the tag {t['name']} is at: {found}")
    elif "uses" in claim:
        code = ROOT / "java/src/main/java/dev/kaldiroglu/numbergame"
        for package, expected in claim["uses"].items():
            imports = {name for file in (code / package).glob("*.java") for name in re.findall(r"(?m)^import (?:static )?dev\.kaldiroglu\.numbergame\.([a-z]+)\.", file.read_text())}
            check(sorted(imports - {package}) == expected, f"{where}{package or 'the root package'} uses {sorted(imports)}")
    elif "largest_class" in claim:
        files = (ROOT / "java/src/main/java").rglob("*.java")
        found = max(files, key=lambda file: len(file.read_text().splitlines())).stem
        check(found == claim["largest_class"], f"{where}the largest class is {found}")
    elif "classes_named_in" in claim:
        names = set(re.findall(r"`([A-Z][a-z]+(?:[A-Z][a-z]+)*)`", read(claim["classes_named_in"])))
        missing = {name for name in names if not list((ROOT / "java/src").rglob(name + ".java"))}
        check(names and not missing, f"{where}classes that do not exist: {missing}")
    elif "exists" in claim:
        check((ROOT / claim["exists"]).exists(), f"{where}missing file: {claim['exists']}")

for number, words in PAGE_REFERENCES.items():
    check(plain(words) in slides[number - 1], f"page {number} is not about: {words}")
if playbook:
    check(not re.search(r"spec-driven|\bSDD\b", playbook.read_text(), re.I), "the playbook uses the term spec-driven development")
diagrams = list((ROOT / "java/design").glob("*.puml"))
check(sorted(sum(1 for d in diagrams if d.name.startswith(k)) for k in ("class", "sequence")) == [3, 11], "not 3 class and 11 sequence diagrams")

print("\n".join(failures) or "No claim failed.")
print(f"{checked} checks, {len(failures)} failed")
sys.exit(1 if failures else 0)
