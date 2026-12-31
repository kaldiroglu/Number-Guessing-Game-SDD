// Builds Number-Guessing-Game-SDD.pptx and claims.json.
// Every text taken from a project file goes through fact(), which records where it comes from.
// check-deck.py then compares each recorded text with the file and with the finished deck.
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.APPLY_THEME);

const HERE = __dirname;
const OUT = path.join(HERE, "..", "Number-Guessing-Game-SDD.pptx");
const THEME = {
  name: "Number Guessing Game", headFontFace: "Arial", bodyFontFace: "Arial",
  colors: { dk1: "1E2B28", lt1: "FFFFFF", dk2: "17352F", lt2: "EEF5F2", accent1: "2E7D5B", accent2: "9A6200",
    accent3: "5F706B", accent4: "A63D2F", accent5: "C9D8D2", accent6: "17352F", hlink: "2E7D5B", folHlink: "5F706B" },
};
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.title = "Number Guessing Game: an example of spec-driven development";
pres.author = "Akin Kaldiroglu";
pres.theme = { headFontFace: "Arial", bodyFontFace: "Arial" };
const C = pres.SchemeColor;
const [GREEN, AMBER, GRAY, RED, LINE] = [C.accent1, C.accent2, C.accent3, C.accent4, C.accent5];
const CODE = "Courier New";

pres.defineSlideMaster({
  title: "OPENING", background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.9, y: 2.75, w: 11.5, h: 1.1, fontSize: 44, bold: true, color: C.background1, align: "left", valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.9, y: 3.95, w: 11.5, h: 1.7, fontSize: 20, color: C.background2, align: "left", valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT", background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: "stage", type: "body", x: 0.6, y: 0.4, w: 9, h: 0.32, fontSize: 14, bold: true, color: GREEN, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.74, w: 12.1, h: 0.65, fontSize: 30, bold: true, color: C.text2, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { text: { text: "Number Guessing Game: an example of spec-driven development", options: { x: 0.6, y: 7.05, w: 9, h: 0.25, fontSize: 10, color: GRAY, margin: 0 } } },
  ],
  slideNumber: { x: 12.1, y: 7.05, w: 0.6, h: 0.25, fontSize: 10, color: GRAY, align: "right" },
});

// ---- Helpers

const claims = [];
let page = 0;
const V1 = "5258178"; // the last commit of version 1; the pages about version 1 are checked against it
const V2 = "3cf38f0"; // the commit with which the author accepted version 2
const V3 = "b5c857d"; // version 3 before the author's check
const V3B = "7437516"; // version 3 with the change that the author asked for
const V3C = "0cec1ef"; // version 3 after the corrections of review 2
const V4 = "11d30d8"; // version 4 before the author's check
const V4B = "5cff77a"; // version 4 with the page about the digits
const V5 = "3d6dfb3"; // version 5 before its review
const V5B = "36b2419"; // version 5 after the corrections of review 5
/** Records that this text is on the current slide and must be found in the source file, now or in the commit "at". */
function fact(text, source, at) {
  claims.push({ slide: page, text, source, at });
  return text;
}
function slide(section, stage, title, notes) {
  page++;
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  s.addText(stage, { placeholder: "stage" });
  s.addText(title, { placeholder: "title" });
  s.addNotes(notes);
  return s;
}
let shapes = 0;
const named = (kind) => `${kind} ${++shapes}`;
function text(s, value, x, y, w, h, options = {}) {
  s.addText(value, { x, y, w, h, isTextBox: true, margin: 0, fontSize: 16, color: C.text1, valign: "top", objectName: named("Text"), ...options });
}
function panel(s, x, y, w, h, color = C.background2) {
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.08, fill: { color }, line: { color, width: 0 }, objectName: named("Panel") });
}
function code(s, value, x, y, w, h, fontSize = 13) {
  panel(s, x, y, w, h);
  text(s, value, x + 0.2, y + 0.15, w - 0.4, h - 0.3, { fontFace: CODE, fontSize });
}
/** Four digits as tiles. marks: "+" in place, "-" wrong place, "0" not in the number. */
function tiles(s, digits, marks, x, y, size = 0.62) { // "?" is a secret, "!" is a secret on a dark slide
  [...digits].forEach((digit, i) => {
    const color = { "+": GREEN, "-": AMBER, "0": GRAY, "?": C.text2, "!": GREEN }[marks[i]];
    s.addText(digit, { shape: pres.ShapeType.roundRect, rectRadius: 0.06, x: x + i * (size + 0.09), y, w: size, h: size, margin: 0,
      fill: { color }, color: C.background1, fontSize: Math.round(size * 38), bold: true, align: "center", valign: "middle", objectName: named("Digit") });
  });
}
function table(s, header, rows, x, y, w, colW, options = {}) {
  const size = options.fontSize ?? 14;
  const line = { type: "solid", pt: 1, color: LINE };
  const none = { type: "none" };
  const cell = (value, extra) => ({ text: value, options: { fontSize: size, color: C.text1, valign: "middle", border: [none, none, line, none], margin: [0.05, 0.12, 0.05, 0.04], ...extra } });
  s.addTable([
    header.map((h) => cell(h, { bold: true, color: GRAY })),
    ...rows.map((row) => row.map((value, i) => cell(value.text ?? value, { ...(options.columns?.[i] ?? {}), ...(value.options ?? {}) }))),
  ], { x, y, w, colW, rowH: options.rowH, objectName: named("Table") });
}
const bullets = (items) => items.map((item, i) => ({ text: item, options: { bullet: { indent: 16 }, breakLine: i < items.length - 1, paraSpaceAfter: 8 } }));
const picture = (s, file, alt, x, y, w, h) =>
  s.addImage({ path: path.join(HERE, "images", file), altText: alt, x, y, w, h, objectName: named("Picture") });
const [INTENT, SPEC, PLAN, PLAN2, REVIEW, REVIEW1, README, MSG] = ["intent/intent.md", "spec/spec.md", "java/plan/plan.md", "java/plan/plan-2-delete-games.md", "REVIEW.md", "review/review-1.md", "README.md", "slides/source/evidence/author-messages.txt"];

// ---- Starting point
const REVIEW2 = "review/review-2.md";
const REVIEW3 = "review/review-3.md";
const [INTENT3, INTENT4, PLAN3, PLAN4, BROWSER, RUNS3] = ["intent/intent-3-enter-digits-in-any-order.md", "intent/intent-4-show-the-secret-to-learners.md", "java/plan/plan-3-enter-digits-in-any-order.md", "java/plan/plan-4-show-the-secret-to-learners.md", "java/src/test/browser/check-pages.mjs", "slides/source/evidence/test-runs.txt"];

const [S0, S1, S2, S3, S4, SV, S6, SV3, SV4, SV5, S5] = ["Starting point", "Stage 1: Plan", "Stage 2: Design", "Stage 3: Build", "Stage 4: Test", "Version 2", "Stage 5: Deploy", "Version 3", "Version 4", "Version 5", "Summary"];
[S0, S1, S2, S3, S4, SV, S6, SV3, SV4, SV5, S5].forEach((title) => pres.addSection({ title }));

page++;
{
  const s = pres.addSlide({ masterName: "OPENING", sectionTitle: S0 });
  tiles(s, "5174", "!!!!", 0.9, 1.35, 0.95);
  s.addText("Number Guessing Game", { placeholder: "title" });
  s.addText([
    { text: "An example of spec-driven development with Claude Code,", options: { breakLine: true } },
    { text: "following Anthropic's AI-native SDLC playbook", options: { breakLine: true, paraSpaceAfter: 14 } },
    { text: "Akin Kaldiroglu, 2026-12-31", options: { fontSize: 16 } },
  ], { placeholder: "body" });
  s.addNotes("This deck follows one small project from the first prompt to a tested game (pages 4 to 25), and then a second request that changes it (pages 26 to 33). After the review before release (pages 34 to 38), two more requests lead to version 3 (pages 39 to 49), which was reviewed too. In version 4, the player chooses the number of digits, and there is a page about them (pages 50 to 61, with the reviews and the architecture). Version 5 adds four requests, one of them a hint for new learners (pages 62 to 69). Each page shows a step and the file it produced. Keep the project folder open beside the slides, so that you can switch from a page to the real file. The last page lists the files and where they are.");
}
{
  const s = slide(S0, S0, "Three terms used in this lesson", "The playbook itself does not use the term spec-driven development. It speaks of an AI-native SDLC. The two fit together: the playbook describes all stages of the life cycle, and the spec is the file that the later stages are checked against.");
  const rows = [
    ["SDLC", "Software development life cycle", "The stages software goes through, from an idea to maintenance."],
    ["Artifact", "A file that a stage leaves behind", "It is saved in version control. The next stage starts by reading it."],
    ["SDD", "Spec-driven development", "First agree in writing on what the software must do. Then build it, and check it against that text."],
  ];
  rows.forEach(([term, name, meaning], i) => {
    const y = 1.75 + i * 1.7;
    panel(s, 0.6, y, 12.1, 1.4);
    text(s, term, 0.9, y, 2.4, 1.4, { fontSize: 28, bold: true, color: GREEN, valign: "middle" });
    text(s, [{ text: name, options: { bold: true, fontSize: 18, breakLine: true } }, { text: meaning, options: { fontSize: 16 } }], 3.4, y, 9, 1.4, { valign: "middle" });
  });
}
{
  const s = slide(S0, S0, "Six stages, and the file each one leaves behind", "The quotation is on page 7 of the PDF version of the playbook. The files are those the playbook names on the same page. In this project, stages 1 to 4 were done twice: for the game, and for a second request that came from playing it. That second intent is the file of stage 6. Stage 5 came last, as one review of both versions.");
  const stages = [["1", "Plan", "What do we want, and why?", "intent.md"], ["2", "Design", "What exactly must it do?", "spec.md"], ["3", "Build", "How do we build it?", "plan.md, then the code"],
    ["4", "Test", "How do we know it works?", "tests and their results"], ["5", "Deploy", "Is it good enough to release?", "review findings"], ["6", "Maintain", "What did we learn from use?", "the next intent.md"]];
  stages.forEach(([number, name, question, file], i) => {
    const x = 0.6 + i * 2.05;
    panel(s, x, 1.75, 1.85, 3.3);
    s.addText(number, { shape: pres.ShapeType.roundRect, rectRadius: 0.06, x: x + 0.2, y: 1.95, w: 0.6, h: 0.6, margin: 0, fill: { color: GREEN }, color: C.background1, fontSize: 22, bold: true, align: "center", valign: "middle", objectName: named("Stage") });
    text(s, name, x + 0.2, 2.7, 1.55, 0.4, { fontSize: 18, bold: true });
    text(s, question, x + 0.2, 3.12, 1.55, 0.85, { fontSize: 14 });
    text(s, file, x + 0.2, 4.1, 1.55, 0.8, { fontSize: 14, bold: true, color: GREEN });
  });
  text(s, [{ text: "“" + fact("Every stage commits an artifact the next stage can read.", "playbook") + "”", options: { fontSize: 22, bold: true, color: C.text2, breakLine: true } },
    { text: "The AI-native SDLC playbook, page 7 (Anthropic, 2026)", options: { fontSize: 14, color: GRAY } }], 0.6, 5.75, 12.1, 0.95);
}
{
  const s = slide(S0, S0, "The prompt that started the project",
    "The spelling and the punctuation are corrected on this page. The message is in slides/source/evidence/author-messages.txt, at 00:08:05.\n\nAsk the class what is missing: the prompt does not contain a single rule of the game. The missing rules came out through the questions on the next pages.");
  panel(s, 0.6, 1.75, 7.1, 4.3);
  text(s, "I want to develop a game, Number Game, with you by applying the methodology described in https://claude.com/resources/articles/the-ai-native-sdlc-playbook. It is offered by Claude, so you will direct me with your questions, and as a domain expert I'll answer them. Then you will create the necessary folders and artifacts according to that methodology. Please explain things in the artifacts you create plainly and clearly, because I am going to use them as course material.",
    0.9, 2.0, 6.5, 4.25, { fontSize: 19, lineSpacingMultiple: 1.12 });
  [["A method", "The address of the playbook. Claude read it before answering."], ["Two roles", "Claude asks the questions. The author knows the subject and decides."],
    ["An output", "Folders and files, not only an answer in the chat."], ["A quality", "Plain enough to be used in a course."]].forEach(([name, meaning], i) => {
    text(s, [{ text: name, options: { bold: true, fontSize: 18, color: GREEN, breakLine: true } }, { text: meaning, options: { fontSize: 16 } }], 8.1, 1.8 + i * 1.2, 4.6, 1.05);
  });
}

// ---- Stage 1
{
  const s = slide(S1, S1, "Five questions before anything was written",
    "Claude asked one question at a time, and each question used the answer before it. Question 2 used a real pair of numbers instead of asking for 'feedback rules'. That pair later became an example in the spec and then a test.\n\nThe answers are shortened here. The full messages are in slides/source/evidence/author-messages.txt.");
  table(s, ["", "Claude asked", "The author answered", "It became"], [
    ["1", "What happens from the start of the game until it ends?", "The game holds a 4-digit number, and the player tries to find it.", "the request in intent.md"],
    ["2", "The secret is 4271 and the guess is 4129. What does the game say?", "+ for each digit in the correct place, - for each digit in the wrong place", "the answer rules"],
    ["3", "Can the player also lose, or stop?", "No limit on guesses. The player can give up, or may have left.", "three results: Won, Given up, Abandoned"],
    ["4", "Should the result still be there next time?", "Yes: who, when, the number, all guesses, and the time for each guess", "the saved history"],
    ["5", "Where should people play it?", "The answer changed the question twice (next page).", "one shared game in the browser"],
  ], 0.6, 1.7, 12.1, [0.5, 4.0, 4.6, 3.0], { fontSize: 15, rowH: [0.4, 0.85, 0.85, 0.85, 0.85, 0.85], columns: { 0: { bold: true, color: GREEN, fontSize: 20 }, 3: { bold: true } } });
}
{
  const s = slide(S1, S1, "“Where should people play it?” was asked three times",
    "Claude's recommendation changed twice because the author added requirements. No code existed yet, so changing the answer cost nothing. The playbook puts the intent before the design for this reason.\n\nThe author did not answer the last version of the question directly. Claude read the answer from the wish to show the best record of all players, and marked it in the draft for confirmation.");
  const steps = [["Terminal", "Claude's first suggestion", "The code is mostly game rules, and students run one command."],
    ["Browser, one player", "after “the clock starts ticking”", "A clock that moves while someone types is hard in a terminal and easy on a web page."],
    ["Browser, shared", "after the admin “can see all users”", "All games must be in one place, so everybody plays in the same running program."]];
  steps.forEach(([where, when, why], i) => {
    const x = 0.6 + i * 4.2;
    panel(s, x, 1.9, 3.7, 3.2, i === 2 ? C.text2 : C.background2);
    const main = i === 2 ? C.background1 : C.text1;
    text(s, where, x + 0.3, 2.15, 3.2, 0.45, { fontSize: 22, bold: true, color: i === 2 ? C.background1 : GREEN });
    text(s, when, x + 0.3, 2.65, 3.2, 0.6, { fontSize: 14, bold: true, color: main });
    text(s, why, x + 0.3, 3.35, 3.2, 1.6, { fontSize: 16, color: main });
    if (i < 2) s.addShape(pres.ShapeType.rightArrow, { x: x + 3.78, y: 3.35, w: 0.34, h: 0.3, fill: { color: GREEN }, line: { color: GREEN, width: 0 }, objectName: named("Arrow") });
  });
  claims.push({ slide: page, text: "can see all users", source: MSG }, { slide: page, text: "the clock starts ticking", source: MSG });
  text(s, "One new requirement can change the technical answer. This is why the questions come before the code.", 0.6, 5.6, 12.1, 0.8, { fontSize: 20, bold: true, color: C.text2 });
}
{
  const s = slide(S1, S1, "The rules of the game",
    "Play one round on the board before you go on: write down a secret number and let the class guess. The rest of the deck is easier to follow when everybody knows the rules.\n\nThe number of possible secrets is 9 x 9 x 8 x 7 = 4,536: the first digit cannot be 0, and no digit is repeated.");
  text(s, "The secret number", 0.6, 1.75, 4, 0.35, { bold: true });
  tiles(s, "5174", "????", 0.6, 2.2, 0.8);
  text(s, bullets(["4 digits, all different, not starting with 0", fact("4,536 possible numbers", INTENT), "No limit on the number of guesses"]), 0.6, 3.4, 4.2, 1.6);
  text(s, [{ text: "Green: ", options: { bold: true, color: GREEN } }, { text: "in the correct place, counted with +", options: { breakLine: true } },
    { text: "Amber: ", options: { bold: true, color: AMBER } }, { text: "in the wrong place, counted with -", options: { breakLine: true } },
    { text: "Gray: ", options: { bold: true, color: GRAY } }, { text: "not in the secret number" }], 0.6, 5.3, 4.6, 1.1, { fontSize: 14, paraSpaceAfter: 4 });
  text(s, "Guess", 5.6, 1.75, 2, 0.35, { bold: true });
  text(s, "Answer", 9.0, 1.75, 2, 0.35, { bold: true });
  [["1234", "-00+", "+1 -1", "4 is in place, 1 is not"], ["6890", "0000", "0", "no digit is in the secret"], ["1745", "----", "-4", "all digits, no place right"], ["5174", "++++", "+4", "the player wins"]].forEach(([guess, marks, answer, why], i) => {
    const y = 2.2 + i * 1.12;
    tiles(s, guess, marks, 5.6, y, 0.7);
    text(s, answer, 9.0, y, 1.3, 0.7, { fontSize: 22, bold: true, valign: "middle" });
    text(s, why, 10.3, y, 2.4, 0.7, { fontSize: 14, valign: "middle", color: GRAY });
    claims.push({ slide: page, answer: { secret: "5174", guess, marks, expected: answer } });
  });
}
{
  const s = slide(S1, S1, "README.md: the entry to the project",
    "Open README.md. It was created together with intent.md, at the end of the questions, and it is updated after every stage. A new reader starts here: what the project is, how the method works, which stage is done, and how to run the game.\n\nThe status column is short on purpose. It says only what the author has really accepted.\n\nThe table shows the file at the end of version 1. Today it has one more column for each later version.");
  text(s, "Written at the same time as the intent, and updated after each stage. It tells a new reader:", 0.6, 1.7, 4.0, 1.0);
  text(s, bullets(["what the project is and who to ask", "how the method works", "which stage has been accepted", "what the host of a game must know", "how to run the game and its tests"]), 0.6, 2.85, 4.0, 3);
  table(s, ["Stage", "Question it answers", "Status"], [
    [fact("1. Plan", README), fact("What do we want, and why?", README), fact("accepted 2026-12-27", README, V1)],
    [fact("2. Design", README), fact("What exactly must the game do?", README), "accepted 2026-12-27"],
    [fact("3. Build", README), fact("How will we build it, and in what order?", README), fact("plan accepted and code built 2026-12-27", README, V1)],
    [fact("4. Test", README), fact("How do we know it works?", README), fact("all tests pass; waiting for the author's check", README, V1)],
    [fact("5. Deploy", README), fact("Is it good enough to release?", README), "not started"],
    [fact("6. Maintain", README), fact("What did we learn from using it?", README), "not started"],
  ], 5.0, 1.65, 7.7, [1.5, 3.4, 2.8], { rowH: [0.4, 0.65, 0.65, 0.65, 0.65, 0.65, 0.65], columns: { 0: { bold: true, color: GREEN } } });
  text(s, "README.md at the end of version 1, section “How the method works” (without the column of files)", 5.0, 6.35, 7.7, 0.3, { fontSize: 12, color: GRAY });
}
{
  const s = slide(S1, S1, "intent.md: what is wanted, and why",
    "Open intent/intent.md. Point out what is not in it: no programming language, no framework, no class names. It could be used for a version in another language.\n\nThe author's words are quoted without changes, and Claude's proposals are listed separately. A reader never has to guess who decided something.\n\nThe author accepted it at 01:05:21 with: 'I accept intent.md, commit it and start Stage 2'.");
  table(s, ["Section", "What it holds"], [
    ["The request", "the author's own words, unchanged"], ["Problem", "who needs the game, and for what"], ["Proposed outcome", "three use cases: play, see my history, see all history"],
    ["Constraints", "known limits, such as players without a password"], ["Out of scope", "what this version leaves out"], ["Open questions", "small points that Stage 2 must answer"],
  ], 0.6, 1.65, 5.9, [2.1, 3.8], { rowH: [0.4, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62], columns: { 0: { bold: true, color: GREEN } } });
  ["The request", "Problem", "Proposed outcome", "Constraints", "Out of scope", "Open questions"].forEach((h) => claims.push({ slide: page, text: h, source: INTENT }));
  panel(s, 6.9, 1.7, 5.8, 3.75);
  text(s, [{ text: "From the file", options: { fontSize: 14, bold: true, color: GRAY, breakLine: true } },
    { text: "“" + fact("The game holds a 4-digit number in its memory and the player tries to find it by giving several guesses.", INTENT) + "”", options: { breakLine: true, paraSpaceAfter: 14 } },
    { text: fact("Players have no password. Anyone who enters a player's name can see that player's games. This is a known limitation, accepted by the author.", INTENT), options: { breakLine: true, paraSpaceAfter: 14 } },
    { text: "Open question 1: " + fact("Are “Ada” and “ada” the same player?", INTENT) }], 7.2, 1.95, 5.2, 3.7, { fontSize: 17 });
  text(s, [{ text: "Accepted by the author: ", options: { bold: true, color: GREEN } }, { text: "“" + fact("I accept intent.md, commit it and start Stage 2", MSG) + "”" }], 0.6, 6.25, 12.1, 0.4, { fontSize: 18 });
}

// ---- Stage 2
{
  const s = slide(S2, S2, "spec.md: every requirement has an ID",
    "Open spec/spec.md, section 2. The intent says what is wanted. The spec says it so exactly that two people who read it expect the same behavior.\n\nThe ID is used again in the plan, in the diagrams, in the names of the tests and in the commit messages. 'Shall' marks something the game must do.");
  table(s, ["ID", "Requirement", "Origin"], [
    [fact("NG-Ans.2", SPEC), fact("The answer shall show - followed by the count of digits that are in the secret but in the wrong place.", SPEC), "intent"],
    [fact("NG-Gue.3", SPEC) + " *", fact("The game shall count a repeated valid guess as a new try.", SPEC), "D5"],
    [fact("NG-Sec.3", SPEC) + " *", fact("The game shall not send the secret to the player's browser before the game has ended.", SPEC), "D4"],
    [fact("NG-End.5", SPEC) + " *", fact("The game shall refuse guesses after it has ended.", SPEC, V1), "D8"],
  ], 0.6, 1.65, 12.1, [1.8, 9.0, 1.3], { fontSize: 16, rowH: [0.4, 0.68, 0.68, 0.68, 0.68], columns: { 0: { bold: true, color: GREEN } } });
  const notes = [["ID", "names one requirement in the plan, the tests and the commits"], ["Origin", "the intent, or a decision such as D5 with its reason"], ["*", "Claude noticed that something was missing (page 14)"]];
  notes.forEach(([k, v], i) => {
    panel(s, 0.6 + i * 4.1, 5.25, 3.9, 1.3);
    text(s, [{ text: k, options: { bold: true, fontSize: 18, color: GREEN, breakLine: true } }, { text: v, options: { fontSize: 14 } }], 0.85 + i * 4.1, 5.25, 3.45, 1.3, { valign: "middle" });
  });
}
{
  const s = slide(S2, S2, "Examples make a rule exact",
    "Open spec/spec.md, section 3. The first example is Question 2 of page 5. It contains all three cases in one guess: 4 is in its place, 1 and 2 are in the wrong place, and 9 is not in the secret.\n\nEach example became an automated test (page 25).");
  text(s, "The example from Question 2", 0.6, 1.75, 5, 0.35, { bold: true });
  text(s, "Secret", 0.6, 2.35, 1.2, 0.75, { valign: "middle" }); tiles(s, "4271", "????", 1.8, 2.35, 0.75);
  text(s, "Guess", 0.6, 3.35, 1.2, 0.75, { valign: "middle" }); tiles(s, "4129", "+--0", 1.8, 3.35, 0.75);
  text(s, "Answer", 0.6, 4.35, 1.2, 0.75, { valign: "middle" }); text(s, "+1 -2", 1.8, 4.35, 3, 0.75, { fontSize: 30, bold: true, valign: "middle" });
  claims.push({ slide: page, answer: { secret: "4271", guess: "4129", marks: "+--0", expected: "+1 -2" } });
  panel(s, 6.0, 1.75, 6.7, 2.9);
  text(s, [{ text: "An example about time", options: { bold: true, color: GREEN, fontSize: 18, breakLine: true, paraSpaceAfter: 8 } },
    { text: "Given ", options: { bold: true } }, { text: "a new game,", options: { breakLine: true, paraSpaceAfter: 6 } },
    { text: "when ", options: { bold: true } }, { text: "the player submits 1123 after 40 seconds and 1234 after another 30 seconds,", options: { breakLine: true, paraSpaceAfter: 6 } },
    { text: "then ", options: { bold: true } }, { text: "the game continues, because each wait was under 60 seconds, and the time taken for 1234 is 70 seconds." }], 6.3, 2.0, 6.1, 2.5, { fontSize: 17 });
  claims.push({ slide: page, text: "the player submits 1123 after 40 seconds and 1234 after another 30 seconds", source: SPEC });
  claims.push({ slide: page, text: "the game continues, because each wait was under 60 seconds, and the time taken for 1234 is 70 seconds", source: SPEC });
  text(s, "A sentence can be read in two ways. An example with numbers cannot, and a computer can check it.", 0.6, 5.75, 12.1, 0.8, { fontSize: 20, bold: true, color: C.text2 });
}
{
  const s = slide(S2, S2, "Four concerns that Claude raised, and the author's answers",
    "Open spec/spec.md, section 6. The playbook asks Claude to state concerns instead of hiding them. The author accepted the four proposals: 'all four is ok'.\n\nNot every concern leads to more code. The first is an accepted limit, and the last is left for a later version.");
  table(s, ["Concern", "Why it matters", "The author's answer"], [
    [fact("Anyone can play as anyone.", SPEC), "A person can type “Ada” and add games to Ada's history.", fact("accepted for a classroom game", SPEC)],
    [fact("Names are visible to others.", SPEC), "The best record shows a player's name to everyone.", "show a note that a nickname is allowed (NG-Start.6)"],
    [fact("The connection is not encrypted.", SPEC), "A skilled person on the same network could read the admin password.", "accepted; the README gives advice about the password"],
    [fact("Saved games cannot be deleted from the screens.", SPEC), "A game stays in the history, wanted or not.", fact("left out of this version", SPEC, V1)],
  ], 0.6, 1.7, 12.1, [3.7, 4.4, 4.0], { fontSize: 16, rowH: [0.45, 1.0, 1.0, 1.0, 1.0], columns: { 0: { bold: true, color: GREEN } } });
}
{
  const s = slide(S2, "Stages 1 and 2", "Where the author corrected Claude",
    "This page is as important as the page about gaps. Claude's proposals were reasonable, but the author knows how the game will be used.\n\nThe last row happened during Stage 3: Claude had promised the marks in the plan but had not put them in the files. The author looked for them and noticed. When Claude counted again, four more requirements needed the mark (*).\n\nThe author's own words are in slides/source/evidence/author-messages.txt at 00:36:30, 01:18:02 and 13:52:43.");
  table(s, ["Claude proposed or did", "The author decided", "Now in the spec"], [
    ["A fixed time limit of 5 minutes", "Too much: 60 seconds, and the player can change it", "NG-Start.4"],
    ["A new admin password at every start", "It stays, and the admin can change it at any time", "D10, NG-Adm.1, NG-Adm.5"],
    ["Pages in English only", "The player can switch between English and Turkish", "D13, NG-Lang.1"],
    ["Marks for its additions, promised but missing in the files", "“I did not see any marks”", "the marks, and section 9"],
  ], 0.6, 1.7, 12.1, [4.0, 4.6, 3.5], { fontSize: 16, rowH: [0.45, 0.85, 0.85, 0.85, 0.85], columns: { 2: { bold: true, color: GREEN } } });
  claims.push({ slide: page, text: "I did not see any marks", source: MSG });
  panel(s, 0.6, 5.85, 12.1, 0.8, C.text2);
  text(s, fact("Claude finds gaps, but the author decides.", SPEC), 0.9, 5.85, 11.5, 0.8, { fontSize: 20, bold: true, color: C.background1, valign: "middle" });
}
{
  const s = slide(S2, S2, "Who contributed what to the 48 requirements of version 1",
    "The count is in the introduction of spec.md, and check-deck.py counts the marks again.\n\nA high number of marks does not mean that Claude designed the game. The 13 requirements without a mark are its core: the secret, the answers, the records and the history. Most marked ones are about wrong input, unclear cases and security.\n\nTwo of the 26 were added in Stage 3, because of the author's questions about the plan (page 17).");
  s.addChart(pres.ChartType.bar, [{ name: "Requirements", labels: ["The author asked for it", "(*) Claude completed a detail", "* Claude noticed a gap"], values: [13, 9, 26] }], {
    x: 0.5, y: 1.6, w: 7.6, h: 4.6, barDir: "bar", catAxisOrientation: "maxMin", chartColors: [THEME.colors.accent1], barGapWidthPct: 55, showValue: true, dataLabelPosition: "outEnd", dataLabelColor: C.text1,
    dataLabelFontSize: 18, dataLabelFontBold: true, dataLabelFontFace: "+mn-lt", catAxisLabelColor: C.text1, catAxisLabelFontSize: 14, catAxisLabelFontFace: "+mn-lt", valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 30,
    valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, showTitle: true, title: "Number of requirements in spec.md, version 1", titleFontSize: 14, titleColor: C.text1, titleFontFace: "+mn-lt", altText: "Bar chart: 13 requirements from the author, 9 completed by Claude, 26 proposed by Claude", objectName: "Chart of requirements" });
  claims.push({ slide: page, counts: { none: 13, "(*)": 9, "*": 26 }, at: V1 });
  text(s, "One example of each", 8.5, 1.75, 4.2, 0.35, { bold: true, fontSize: 18 });
  [["No mark", "The player tries to find a 4-digit number (NG-Sec.1)."], ["(*)", "The author asked for a time limit. Claude added the allowed range, 10 to 600 seconds (NG-Start.4)."], ["*", "Nobody had said what happens after an invalid guess such as 1123 (NG-Gue.2)."]].forEach(([mark, example], i) =>
    text(s, [{ text: mark, options: { bold: true, color: GREEN, fontSize: 18, breakLine: true } }, { text: example, options: { fontSize: 16 } }], 8.5, 2.3 + i * 1.35, 4.2, 1.25));
}
{
  const s = slide(S2, S2, "The kinds of gaps Claude noticed",
    "Open spec/spec.md, section 9. Give the class only the first column and the original request, and ask them to find the questions themselves. Then compare with the table.\n\nThe row about dependent requirements is the least obvious: one sentence about an admin made it necessary that all people play in one shared program.\n\nThe Turkish letters: the small form of I is i in English but dotless in Turkish. Without a rule, one person could become two players (decision D15).");
  table(s, ["Kind of gap", "The question nobody had asked", "Example"], [
    [fact("Wrong input", SPEC), "What if the player types 1123, or a limit of 5 seconds?", "NG-Gue.2"],
    [fact("Unclear cases", SPEC), fact("Is a repeated guess a new try?", SPEC), "NG-Gue.3"],
    [fact("One word, two meanings", SPEC), fact("Is “time” the limit for an absent player, or the time a player needed?", SPEC), "NG-Time.4"],
    [fact("Cheating", SPEC), fact("Could a player read the secret, or change a time, in their own browser?", SPEC), "NG-Sec.3"],
    [fact("Privacy and security", SPEC), fact("Who sets the first admin password?", SPEC), "NG-Adm.1"],
    [fact("Requirements that depend on each other", SPEC), fact("How can an admin see all users if everyone has a separate copy of the game?", SPEC), "NG-Mul.1"],
    [fact("Language", SPEC), fact("Are “Işıl” and “IŞIL” the same player?", SPEC), "NG-Start.3"],
  ], 0.6, 1.6, 12.1, [3.6, 6.9, 1.6], { fontSize: 15, rowH: [0.4, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6], columns: { 0: { bold: true, color: GREEN } } });
}

// ---- Stage 3
{
  const s = slide(S3, S3, "plan.md: how it will be built, in what order",
    "Open java/plan/plan.md. The spec names no programming language. The plan is the first file that does: plain Java 25.\n\nThe plan was a draft for several hours. The author read it, asked questions and only then accepted it.");
  const parts = [[fact("Files", PLAN), "which packages and classes there will be"], [fact("Order of work", PLAN), "nine steps, each with its tests and one commit"], [fact("Risks", PLAN), "what could go wrong, and how a test would show it"],
    [fact("Proof", PLAN), "how we will show that it works"], [fact("Not chosen", PLAN), "Spring Boot and a database: more than the game needs"]];
  parts.forEach(([name, meaning], i) => text(s, [{ text: name, options: { bold: true, fontSize: 18, color: GREEN, breakLine: true } }, { text: meaning, options: { fontSize: 16 } }], 0.6, 1.75 + i * 0.95, 5.4, 0.85));
  panel(s, 6.4, 1.7, 6.3, 4.4);
  text(s, "The nine steps", 6.7, 1.9, 5.6, 0.35, { bold: true, fontSize: 18 });
  text(s, ["Project rules and an empty project", "Secret, guess and answer", "A whole game with its two kinds of time", "Best game and player names", "Saving and reading games", "Admin password", "Web server", "Pages in both languages", "Test.md, README and the final check"].map((t, i, all) => ({ text: t, options: { bullet: { type: "number", numberStartAt: i + 1, indent: 24 }, breakLine: i < all.length - 1, paraSpaceAfter: 5 } })), 6.7, 2.4, 5.7, 3.9, { fontSize: 16 });
}
{
  const s = slide(S3, S3, "Questions that improved the plan",
    "Each question found something the plan had not said. The playbook advises improving the plan until an engineer who did not see the conversation could build from it.\n\nTwo answers were visible to the host of the game, so they became new requirements in the spec. The others are technical and stayed in the plan. This is a good moment to discuss the difference between 'what' and 'how'.");
  table(s, ["The author asked", "Result", "Where it is written"], [
    ["Where is the file with the saved games?", "The host chooses the folder; it is not in the program's own folder", "new requirement NG-His.5"],
    ["Can the host choose the port?", "Yes, with --port; without it, 8080", "new requirement NG-Host.1"],
    ["How is the language choice stored?", "In the player's own browser", "plan.md"],
    ["How are the pages produced without servlets?", "Fixed page files, and a small server that is part of the JDK", "plan.md"],
    ["Which packages will the code have?", "game, history, admin, web", "plan.md"],
    ["Can we have diagrams, and work test-first?", "Three class and six sequence diagrams; tests first in every step", "java/design/, plan.md"],
  ], 0.6, 1.65, 12.1, [4.2, 4.5, 3.4], { fontSize: 15, rowH: [0.4, 0.72, 0.72, 0.72, 0.72, 0.72, 0.72], columns: { 2: { bold: true, color: GREEN } } });
}
{
  const s = slide(S3, S3, "The build that started without approval",
    "This really happened. Claude had asked three things in one message: whether the language storage was fine, whether to accept the plan, and whether to start. The author answered only the first. Claude took it as a yes to everything and wrote 'accepted by the author' in the plan, which was not true.\n\nThe history on this computer was reset, so these two commits are no longer in git log. The times come from the conversation.\n\nDiscuss: a false approval in the history is worse than code written too early, because the history is the record of who approved what.");
  const events = [["16:37:13", "The author", "“yup, that's fine”, about storing the language", GREEN], ["16:37:28", "Claude", "commits the plan as “accepted”", RED], ["16:38:50", "Claude", "commits the first step of the build", RED],
    ["16:38:54", "The author", "stops Claude: “I am still reviewing the plan”", GREEN], ["16:41:52", "Claude", "has removed the build, at the author's request", GREEN]];
  events.forEach(([time, who, what, color], i) => {
    const x = 0.6 + i * 2.45;
    s.addText(time, { shape: pres.ShapeType.roundRect, rectRadius: 0.06, x, y: 1.75, w: 2.3, h: 0.5, margin: 0, fill: { color }, color: C.background1, fontSize: 16, bold: true, align: "center", valign: "middle", objectName: named("Time") });
    text(s, [{ text: who, options: { bold: true, breakLine: true } }, { text: what }], x + 0.05, 2.4, 2.2, 1.5, { fontSize: 15 });
  });
  claims.push({ slide: page, text: "I am still reviewing the plan", source: MSG }, { slide: page, text: "yup, that's fine", source: MSG });
  events.forEach(([time]) => claims.push({ slide: page, text: time, source: "slides/source/evidence/removed-commits.txt" }));
  panel(s, 0.6, 4.1, 5.9, 2.0); panel(s, 6.8, 4.1, 5.9, 2.0);
  text(s, [{ text: "Causes", options: { bold: true, fontSize: 18, color: RED, breakLine: true, paraSpaceAfter: 6 } }, ...bullets(["One message asked for several approvals.", "An unclear answer was read as a yes to all."])], 0.9, 4.3, 5.3, 1.7);
  text(s, [{ text: "Rules since then", options: { bold: true, fontSize: 18, color: GREEN, breakLine: true, paraSpaceAfter: 6 } }, ...bullets(["Ask for one approval at a time.", "Never write “accepted” before it is true.", "If an answer is unclear, ask again."])], 7.1, 4.3, 5.3, 1.7);
}
{
  const s = slide(S3, S3, "CLAUDE.md: rules that Claude reads in every session",
    "Open CLAUDE.md in the project, then the global file. The author asked to keep the points that are useful in other projects too: root package, diagrams and test-driven development. The approval rule was added by Claude after the event on page 18.\n\nA rule in this file is advice that Claude reads. It does not technically prevent an action.");
  const col = (x, title, where, items) => {
    panel(s, x, 1.7, 5.9, 4.3);
    text(s, [{ text: title, options: { bold: true, fontSize: 20, color: GREEN, breakLine: true } }, { text: where, options: { fontSize: 14, fontFace: CODE, color: GRAY } }], x + 0.3, 1.9, 5.3, 0.75);
    text(s, bullets(items), x + 0.3, 2.85, 5.3, 3.5, { fontSize: 16 });
  };
  const GLOBAL = "~/.claude/CLAUDE.md";
  col(0.6, "For all projects", GLOBAL, [fact("Name the packages inside it after what they do in the domain", GLOBAL) + ".", "Draw class and sequence diagrams before the code.", fact("Write the test first, run it and see it fail for the expected reason", GLOBAL) + ".", fact("Build only after the author has clearly accepted the plan.", GLOBAL)]);
  col(6.8, "For this project", "NumberGame/CLAUDE.md", [fact("Behavior that is not in the spec is a gap: ask the author, do not guess.", "CLAUDE.md"), fact("Every test names its requirement ID", "CLAUDE.md") + ".", fact("The secret never goes to the browser before the game has ended", "CLAUDE.md") + ".", "The commands to test, build and run the game."]);
}
{
  const s = slide(S3, S3, "The classes that hold the rules of the game",
    "This is a simplified picture for the slide. The complete diagram is java/design/class-2-game.png, with all methods and types.\n\nA GameNumber is used for the secret and for a guess, because both follow the same rule. The game package uses none of the other packages. A test checks this by reading the imports.");
  const w = 9.9, h = w * 697 / 1696;
  picture(s, "slide-class-game.png", "Class diagram: Game has a secret GameNumber and many Turns; each Turn has a guess and an Answer; Game creates a FinishedGame", (13.33 - w) / 2, 1.65, w, h);
  text(s, [{ text: "Drawn before the code. ", options: { bold: true, color: GREEN } }, { text: "All diagrams are in java/design/. When the code differs, the diagram is changed in the same commit." }], 0.6, 6.0, 12.1, 0.7, { fontSize: 18 });
}
{
  const s = slide(S3, S3, "One guess, from the player to the answer",
    "This is a simplified picture for the slide. The complete diagram is java/design/sequence-2-make-a-guess.png. It also shows an invalid guess, a guess that comes too late, and a win.\n\nThe secret stays in the Java program. The browser receives only the answer.\n\nThis is the design of version 1. Since the corrections on page 61, a class GamePlay stands between GameServer and Game.\n\nDrawing the complete diagram changed the design: it showed a third case, a guess that arrives just after the time limit.");
  const h = 4.9, w = h * 1377 / 822;
  picture(s, "slide-sequence-guess.png", "Sequence diagram: the player enters 1234, the page sends it to GameServer, Game asks the secret for the answer, and +1 -1 goes back to the player", 0.6, 1.6, w, h);
  text(s, [{ text: "How to read it", options: { bold: true, color: GREEN, fontSize: 18, breakLine: true, paraSpaceAfter: 8 } }, ...bullets(["Time runs from top to bottom.", "A solid arrow is a request.", "A dashed arrow is a reply.", "The secret is 5174, so 1234 gives +1 -1."])], 9.3, 1.8, 3.4, 3.6);
}
{
  const s = slide(S3, S3, "Test-driven development: the records after a win",
    "All tests were green, but the screenshot of a won game still showed 'No record yet' at the top. A person or a tool has to look at the real screen: tests find only what they check.\n\nThe mistake was not corrected at once. First a test was written that failed for this reason. The test is in GameServerTest, method updatesTheRecordsAfterAWin.");
  [["1", "See the problem", "The page still said “No record yet” after a win. No test had checked it."], ["2", "Write a test that fails", "The new test expects a best game with 2 tries."], ["3", "Correct the code", "The reply after a win now contains the new records."], ["4", "Run all tests", "The new test and all earlier ones pass."]].forEach(([n, name, what], i) => {
    const y = 1.75 + i * 1.2;
    s.addText(n, { shape: pres.ShapeType.roundRect, rectRadius: 0.06, x: 0.6, y, w: 0.55, h: 0.55, margin: 0, fill: { color: i === 1 ? RED : GREEN }, color: C.background1, fontSize: 20, bold: true, align: "center", valign: "middle", objectName: named("Step") });
    text(s, [{ text: name, options: { bold: true, fontSize: 18, breakLine: true } }, { text: what, options: { fontSize: 15 } }], 1.35, y, 3.95, 1.1);
  });
  const T = "java/src/test/java/dev/kaldiroglu/numbergame/web/GameServerTest.java";
  text(s, "The test", 5.7, 1.7, 5, 0.3, { bold: true, fontSize: 14 });
  code(s, ["String id = startGame(\"Ada\");", "guess(id, \"1234\");", "Reply reply = guess(id, \"5174\");", "", "assertEquals(2, reply.body()", "    .path(\"yourBest\").path(\"tries\").asInt());"].join("\n"), 5.7, 2.05, 7.0, 1.75, 14);
  ["String id = startGame(\"Ada\");", "Reply reply = guess(id, \"5174\");", "assertEquals(2, reply.body().path(\"yourBest\").path(\"tries\").asInt());"].forEach((t) => claims.push({ slide: page, text: t, source: T }));
  text(s, "Before the correction", 5.7, 4.05, 5, 0.3, { bold: true, fontSize: 14, color: RED });
  code(s, fact("expected: <2> but was: <0>", "slides/source/evidence/test-runs.txt"), 5.7, 4.4, 7.0, 0.6, 14);
  text(s, "After the correction, at the end of the build", 5.7, 5.25, 6, 0.3, { bold: true, fontSize: 14, color: GREEN });
  code(s, fact("Tests run: 119, Failures: 0, Errors: 0, Skipped: 0", "slides/source/evidence/test-runs.txt") + "\nBUILD SUCCESS", 5.7, 5.6, 7.0, 0.85, 14);
}

// ---- Stage 4
{
  const s = slide(S4, S4, "The finished game",
    "Start the game now and play a round, instead of explaining the pictures. In the folder java: mvn package, then java -jar target/number-game.jar, then open http://localhost:8080.\n\nShow three things live: change the language during a game and see that the clock goes on; enter 1123; let another person join from a second device.\n\nThe pictures show version 1 and were taken by the automated browser test. Since version 3, a guess is entered in four places (page 42).");
  const w = 3.9, h = w * 1200 / 1420;
  [["1-start.png", "Start page with a box for the name and a time limit of 60 seconds", "Start: a name and a time limit"], ["3-game-turkish.png", "A running game in Turkish with two guesses and their answers", "During a game, switched to Turkish"], ["4-won.png", "A won game with the secret number in green, a congratulation and the best-game note", "Won: number, tries and time"]].forEach(([file, alt, caption], i) => {
    const x = 0.6 + i * 4.1;
    s.addImage({ path: path.join(HERE, "images", file), altText: alt, x, y: 1.75, w, h, objectName: named("Screen") });
    s.addShape(pres.ShapeType.rect, { x, y: 1.75, w, h, fill: { color: C.background1, transparency: 100 }, line: { color: LINE, width: 1 }, objectName: named("Frame") });
    text(s, caption, x, 1.75 + h + 0.15, w, 0.35, { bold: true });
  });
  text(s, "The program runs on one computer. Other people on the same network open its address in their own browser.", 0.6, 6.05, 12.1, 0.6, { fontSize: 18 });
}
{
  const s = slide(S4, S4, "Three kinds of tests",
    "Open Test.md. Unit tests are fast and show exactly where a mistake is. The browser test is slower, but only it shows that all parts work together.\n\nThe numbers are those of version 1. Page 33 shows version 2.\n\nThe number 119 contains the unit and the integration tests. Three requirements can be seen only on a page, so only the browser test checks them: NG-Lang.1, NG-Lang.3 and NG-Lang.4.");
  [["Unit test", "One class alone", "Is the answer to 1234 correct?", "game, history, admin"], ["Integration test", "The real server, without a browser", "Does any reply during a game contain the secret?", "GameServerTest"], ["End-to-end test", "The finished program in a real browser", "Is the clock still right after a change of language?", "check-pages.mjs"]].forEach(([name, what, question, where], i) => {
    const x = 0.6 + i * 4.1;
    panel(s, x, 1.7, 3.9, 2.6);
    text(s, [{ text: name, options: { bold: true, fontSize: 20, color: GREEN, breakLine: true } }, { text: what, options: { bold: true, breakLine: true, paraSpaceAfter: 8 } }, { text: question, options: { breakLine: true, paraSpaceAfter: 8 } }, { text: where, options: { fontSize: 14, color: GRAY } }], x + 0.25, 1.9, 3.45, 2.5);
  });
  text(s, "Results of version 1", 0.6, 4.5, 6, 0.35, { bold: true, fontSize: 18 });
  [["119", "Java tests passed"], ["36", "browser checks passed"], ["48", "of 48 requirements have a test"]].forEach(([n, label], i) => {
    text(s, n, 0.6 + i * 4.1, 4.85, 3.9, 0.95, { fontSize: 54, bold: true, color: C.text2, valign: "middle" });
    text(s, label, 0.6 + i * 4.1, 5.85, 3.9, 0.4, { fontSize: 16 });
  });
  claims.push({ slide: page, text: "Tests run: 119, Failures: 0", source: "slides/source/evidence/test-runs.txt", hidden: true }, { slide: page, text: "36 ok, 0 failed", source: "slides/source/evidence/test-runs.txt", hidden: true }, { slide: page, coverage: 48, at: V1 });
}
{
  const s = slide(S4, S4, "One requirement, from the author's words to the test",
    "This page is the center of the lesson. Search for NG-Ans.2 in the project while the page is visible: git grep NG-Ans.2. It finds the spec and the test.\n\nIt also works in the other direction. If a test fails, its name says which requirement is broken, and the spec says where that requirement came from.\n\nA test named RequirementCoverageTest compares the IDs in the spec and in the tests. When NG-Sec.3 was removed from the tests as an experiment, it failed.");
  const T = "java/src/test/java/dev/kaldiroglu/numbergame/game/AnswerTest.java";
  const G = "java/src/main/java/dev/kaldiroglu/numbergame/game/GameNumber.java";
  const row = (i, name, value, isCode) => {
    const y = 1.65 + i * 1.02;
    text(s, name, 0.6, y, 2.6, 0.88, { bold: true, color: GREEN, valign: "middle", fontSize: 16 });
    panel(s, 3.3, y, 9.4, 0.88);
    text(s, value, 3.55, y, 8.95, 0.88, { valign: "middle", fontSize: isCode ? 14 : 16, fontFace: isCode ? CODE : undefined });
  };
  row(0, "The author said", "“" + fact("- (minus) for each digit in wrong place", MSG) + "”");
  row(1, "intent.md", fact("- counts the digits that are in the secret number but in the wrong place.", INTENT));
  row(2, "spec.md, NG-Ans.2", fact("The answer shall show - followed by the count of digits that are in the secret but in the wrong place.", SPEC));
  row(3, "AnswerTest", [{ text: "@DisplayName(\"NG-Ans.1, NG-Ans.2, NG-Ans.3: the answers …\")", options: { breakLine: true } }, { text: "\"4271, 4129, +1 -2\"" }], true);
  row(4, "GameNumber", [{ text: "} else if (digits.indexOf(digit) >= 0) {", options: { breakLine: true } }, { text: "    misplaced++;" }], true);
  claims.push({ slide: page, text: "NG-Ans.1, NG-Ans.2, NG-Ans.3: the answers", source: T }, { slide: page, text: "\"4271, 4129, +1 -2\"", source: T }, { slide: page, text: "} else if (digits.indexOf(digit) >= 0) {", source: G }, { slide: page, text: "misplaced++;", source: G });
}

// ---- Version 2
{
  const s = slide(SV, "Version 2: Plan", "Using the game led to a second request",
    "Open intent/intent-2-delete-games.md. In the playbook, experience from using the software becomes the next intent. Here it took only a few games.\n\nThe wish 'delete some game records' could mean many things. Claude asked which games and why. The test player XXX was the answer: the whole player had to go. Claude then asked whether one single game should also be possible, and the author wanted both.\n\nShow page 12 again: leaving out deletion was a decision in version 1, so nobody had to wonder whether it had been forgotten.");
  panel(s, 0.6, 1.7, 5.2, 3.7);
  text(s, [{ text: "The author wrote", options: { fontSize: 14, bold: true, color: GRAY, breakLine: true, paraSpaceAfter: 8 } },
    { text: "“" + fact("Maybe we can add a delete functionality for admin. It may want to delete some game records.", MSG) + "”", options: { breakLine: true, paraSpaceAfter: 14 } },
    { text: "“" + fact("For example just to test, I played as a user XXX", MSG) + "”", options: { breakLine: true, paraSpaceAfter: 14 } },
    { text: "“" + fact("Deleting only one game or deleting a user which also deletes all its games", MSG) + "”" }], 0.9, 1.95, 4.6, 3.3, { fontSize: 18 });
  table(s, ["Stage", "File in version 2"], [["1. Plan", "intent/intent-2-delete-games.md"], ["2. Design", "spec/spec.md"], ["3. Build", "java/plan/plan-2-delete-games.md, then the code in three steps"], ["4. Test", "the tests, and the results in Test.md"]],
    6.3, 1.65, 6.4, [1.4, 5.0], { fontSize: 16, rowH: [0.4, 0.8, 0.8, 0.8, 0.8], columns: { 0: { bold: true, color: GREEN } } });
  ["intent/intent-2-delete-games.md", "java/plan/plan-2-delete-games.md"].forEach((f) => claims.push({ slide: page, exists: f }));
  text(s, "The same stages again, for a smaller request. Concern 4 of version 1 (page 12) became the second intent.", 0.6, 5.85, 12.1, 0.8, { fontSize: 20, bold: true, color: C.text2 });
}
{
  const s = slide(SV, "Version 2: Plan", "New files and updated files",
    "The author asked why there was a second intent and a second plan, but only one spec. Claude had chosen this without saying so. After the discussion, the author accepted it as a rule. It is now in README.md and CLAUDE.md.\n\nThe playbook does not answer the question directly. It calls the intent and the spec a file pair: 'The file pair records what was asked for and what was decided.' This could also be read as one spec for each request. Ask the class which one they would choose for a large system, and why.");
  claims.push({ slide: page, text: "The file pair records what was asked for and what was decided.", source: "playbook", hidden: true });
  table(s, ["File", "What it describes", "New request", "In this project"], [
    ["Intent", fact("one request: who wanted what, and why", README), fact("a new file", README), "intent.md\nintent-2-delete-games.md"],
    ["Spec", fact("what the game must do now", README), fact("the same file is updated", README), "spec.md"],
    ["Plan", fact("how one request is built", README), "a new file", "plan.md\nplan-2-delete-games.md"],
    ["Diagrams", fact("the design as it is now", README), fact("the same files are updated", README), "class diagram 3\nsequence diagram 5"],
  ], 0.6, 1.65, 12.1, [1.5, 4.5, 2.8, 3.3], { fontSize: 16, rowH: [0.4, 0.75, 0.75, 0.75, 0.75], columns: { 0: { bold: true, color: GREEN } } });
  panel(s, 0.6, 5.55, 5.9, 1.1); panel(s, 6.8, 5.55, 5.9, 1.1);
  text(s, [{ text: "It describes a moment", options: { bold: true, fontSize: 18, color: GREEN, breakLine: true } }, { text: "A past request does not change. Write a new file." }], 0.9, 5.55, 5.4, 1.1, { valign: "middle" });
  text(s, [{ text: "It describes the present", options: { bold: true, fontSize: 18, color: GREEN, breakLine: true } }, { text: "The rules of today have changed. Update the file." }], 7.1, 5.55, 5.4, 1.1, { valign: "middle" });
}
{
  const s = slide(SV, "Version 2: Design", "Why there is only one spec.md",
    "Run both commands live. The first shows every accepted change of the spec. The second prints the spec as it was just before version 2, with 48 requirements.\n\nThe spec also marks what is new: a note at the beginning, IDs that start with NG-Del, and a separate column in the table of marks.");
  panel(s, 0.6, 1.7, 5.9, 3.1); panel(s, 6.8, 1.7, 5.9, 3.1);
  text(s, [{ text: "With one file for each version", options: { bold: true, fontSize: 18, color: RED, breakLine: true, paraSpaceAfter: 8 } },
    { text: "Version 1: ", options: { bold: true } }, { text: "“" + fact("Saved games cannot be deleted from the screens.", SPEC, V1) + "”", options: { breakLine: true, paraSpaceAfter: 8 } },
    { text: "Version 2: ", options: { bold: true } }, { text: "“" + fact("The admin shall be able to delete one saved game of a player.", SPEC) + "”", options: { breakLine: true, paraSpaceAfter: 8 } },
    { text: "A reader needs both files, and they contradict each other." }], 0.9, 1.95, 5.3, 2.7);
  text(s, [{ text: "With one file that is updated", options: { bold: true, fontSize: 18, color: GREEN, breakLine: true, paraSpaceAfter: 8 } },
    ...bullets(["The file always holds the rules of today.", "One test compares its list of requirements with the names of all tests.", "Git keeps every earlier version."])], 7.1, 1.95, 5.3, 2.7);
  text(s, "The earlier versions are still there", 0.6, 5.1, 8, 0.35, { bold: true, fontSize: 18 });
  code(s, "git log --oneline -- spec/spec.md\ngit show 3129b9d:spec/spec.md", 0.6, 5.55, 12.1, 0.95, 16);
  claims.push({ slide: page, counts: { none: 13, "(*)": 9, "*": 26 }, at: "3129b9d" });
}
{
  const s = slide(SV, "Version 2: Design", "spec.md, version 2: what was added",
    "Open spec/spec.md and search for NG-Del. Only 2 of the 10 new requirements say what the author asked for directly. The others answer questions such as: what if the admin chooses the wrong game, or the program stops halfway?\n\nNG-Adm.7 was not in the intent. While the admin could only read, a missing sign-out was a small matter. When the admin can delete, it is not. Claude raised it as concern 6, and the author accepted it.");
  table(s, ["ID", "Requirement", "Origin"], [
    [fact("NG-Del.2", SPEC), fact("The admin shall be able to delete a player. This deletes all saved games of that player, and the player shall no longer be in the list of players.", SPEC), "intent 2; D18"],
    [fact("NG-Del.3", SPEC) + " *", fact("Before deleting, the game shall show what will be deleted, say that it cannot be undone, and ask the admin to confirm.", SPEC), "intent 2"],
    [fact("NG-Del.5", SPEC) + " *", fact("After a deletion, the records shall be those of the games that are left.", SPEC), "intent 2; D19"],
    [fact("NG-Adm.7", SPEC) + " *", fact("The admin shall be able to sign out from every admin page.", SPEC), "concern 6"],
  ], 0.6, 1.65, 12.1, [1.8, 8.5, 1.8], { fontSize: 16, rowH: [0.4, 0.8, 0.8, 0.65, 0.65], columns: { 0: { bold: true, color: GREEN } } });
  [["48", "requirements unchanged"], ["10", "requirements added"], ["58", "requirements in version 2"]].forEach(([n, label], i) => {
    text(s, n, 0.6 + i * 4.1, 5.15, 1.3, 0.95, { fontSize: 48, bold: true, color: C.text2, valign: "middle" });
    text(s, label, 1.75 + i * 4.1, 5.15, 2.7, 0.95, { fontSize: 16, valign: "middle" });
  });
  text(s, "Of the 10 added: 2 without a mark (the author), 1 with (*) (completed by Claude), 7 with * (noticed by Claude)", 0.6, 6.25, 12.1, 0.35, { fontSize: 15 });
  claims.push({ slide: page, unchanged: 48, added: 10, from: V1, to: V2 }, { slide: page, counts: { none: 15, "(*)": 10, "*": 33 }, at: V2 });
}
{
  const s = slide(SV, "Version 2: Design", "The author's question about NG-Del.6",
    "The draft said only that the game refuses the request. That players do not see the buttons was written beside a sketch of the screen, but not in a requirement. Only a requirement has an ID, and only an ID must have a test. The author's question closed this gap before the spec was accepted.\n\nThe second half is still necessary. A person who knows how web pages work can send the request without the button. Compare NG-Sec.3 on page 10: the secret is not hidden on the page, it is never sent.\n\nThe question is reworded a little on this page. The author's own words are in slides/source/evidence/author-messages.txt, at 12:02:36.");
  const row = (y, h, name, value, dark) => {
    panel(s, 3.1, y, 9.6, h, dark ? C.text2 : C.background2);
    text(s, name, 0.6, y, 2.3, h, { bold: true, color: GREEN, valign: "middle", fontSize: 18 });
    text(s, value, 3.4, y, 9.0, h, { valign: "middle", fontSize: 17, color: dark ? C.background1 : C.text1 });
  };
  row(1.7, 0.95, "The draft", fact("The game shall refuse every request to delete that does not come from a signed-in admin, and shall then delete nothing.", "slides/source/evidence/draft-wording.txt"));
  row(2.8, 0.95, "The author asked", "Only the admin should see the delete mechanism. A user should not see it and then use it, right?", true);
  row(3.9, 1.2, "Accepted", [{ text: fact("Only a signed-in admin shall see the buttons to delete, and only on the admin's pages.", SPEC) + " ", options: { bold: true } }, { text: fact("The game shall also refuse every request to delete that does not come from a signed-in admin, and shall then delete nothing.", SPEC) }]);
  panel(s, 0.6, 5.45, 5.9, 1.25); panel(s, 6.8, 5.45, 5.9, 1.25);
  text(s, [{ text: "Not visible", options: { bold: true, fontSize: 18, color: GREEN, breakLine: true } }, { text: "keeps the page simple for players" }], 0.9, 5.45, 5.3, 1.25, { valign: "middle" });
  text(s, [{ text: "Refused", options: { bold: true, fontSize: 18, color: GREEN, breakLine: true } }, { text: "protects the games, also from a request sent without the page" }], 7.1, 5.45, 5.3, 1.25, { valign: "middle" });
}
{
  const s = slide(SV, "Version 2: Build", "Deleting one player without losing the other games",
    "Open java/plan/plan-2-delete-games.md. The plan names this as the riskiest step, because the program replaces the file with everybody's games for the first time.\n\nAsk the class what would happen if the program changed the old file directly and stopped halfway.\n\nTwo tests in GameHistoryTest check this: keepsEverythingIfWritingFails and ignoresAHalfWrittenNewFile. The complete sequence diagram is java/design/sequence-7-admin-deletes.png.");
  const file = (x, name, lines, color) => {
    panel(s, x, 2.35, 3.5, 1.95);
    text(s, name, x + 0.25, 2.5, 3.0, 0.35, { bold: true, fontFace: CODE, fontSize: 15, color });
    text(s, lines.map((l, i) => ({ text: l, options: { breakLine: i < lines.length - 1 } })), x + 0.25, 2.95, 3.0, 1.25, { fontSize: 16 });
  };
  ["1. The file before", "2. Write the lines that stay", "3. Replace the old file"].forEach((t, i) => text(s, t, 0.6 + i * 4.3, 1.75, 3.9, 0.4, { bold: true, fontSize: 17 }));
  file(0.6, "games.jsonl", ["a game of Ada", "a game of Grace", "a game of Ada"], GRAY);
  file(4.9, "games.jsonl.new", ["a game of Grace"], AMBER);
  file(9.2, "games.jsonl", ["a game of Grace"], GREEN);
  [4.33, 8.63].forEach((x) => s.addShape(pres.ShapeType.rightArrow, { x, y: 3.15, w: 0.34, h: 0.3, fill: { color: GREEN }, line: { color: GREEN, width: 0 }, objectName: named("Arrow") }));
  claims.push({ slide: page, text: "games.jsonl.new", source: PLAN2 });
  table(s, ["If the program stops", "After the next start"], [["during step 2", "the old file is complete: nothing is deleted"], ["after step 3", "the new file is complete: all of Ada's games are deleted"]], 0.6, 4.65, 12.1, [3.6, 8.5], { fontSize: 16, rowH: [0.4, 0.5, 0.5], columns: { 0: { bold: true, color: GREEN } } });
  text(s, "“" + fact("So there is always one complete file: the old one or the new one, never a half", PLAN2) + "” (NG-Del.7)", 0.6, 6.3, 12.1, 0.4, { fontSize: 17, bold: true, color: C.text2 });
}
{
  const s = slide(SV, "Version 2: Test", "The admin's new buttons",
    "Show it live: sign in as admin, open a player who was made up for a test, press Delete and then Cancel, and then really delete the player. Open My history as a player and show that the buttons are not there.\n\nCancel is selected first, so pressing Enter by mistake deletes nothing. The question is part of the page, so it is in the chosen language. The browser's own question window would use the language of the browser.\n\nThe pictures were taken by the automated browser test.");
  const screen = (file, alt, x, y, w) => {
    const h = w * 1010 / 1800;
    picture(s, file, alt, x, y, w, h);
    s.addShape(pres.ShapeType.rect, { x, y, w, h, fill: { color: C.background1, transparency: 100 }, line: { color: LINE, width: 1 }, objectName: named("Frame") });
  };
  screen("9-admin-history.png", "The admin's page with the games of Ada: a Delete button beside each game, and the buttons Delete player and Sign out", 0.6, 1.7, 6.7);
  screen("10-question.png", "The question Delete this game, with date, number and result, and the buttons Delete and Cancel", 8.3, 1.7, 4.4);
  screen("11-question-turkish.png", "The question about deleting the player Ada, in Turkish", 8.3, 4.35, 4.4);
  text(s, bullets(["The admin can delete one game or the whole player.", "The game asks first and says that it cannot be undone.", "Players do not see these buttons."]), 0.6, 5.65, 7.2, 1.1, { fontSize: 16, paraSpaceAfter: 2 });
}
{
  const s = slide(SV, "Version 2: Test", "The tests failed first, because the spec had changed",
    "Nobody had changed the code when the first two tests failed. RequirementCoverageTest found ten requirements without a test, and PagesTest found texts that were not on the pages. The plan said in advance that these two would fail until step 3.\n\nThe browser test found one more mistake: the admin's history was 11 pixels too wide for a phone. It was corrected before the step was committed.\n\nAll lines are in slides/source/evidence/test-runs.txt.");
  const RUNS = "slides/source/evidence/test-runs.txt";
  const moments = [["The spec is accepted, no code has changed", "119", "2", "After the spec was changed, no code changed"], ["Step 1: deleting in the saved games", "127", "2", "After step 1, the saved games"], ["Step 2: the web server", "133", "2", "After step 2, the web server"], ["Step 3: the pages", "133", "0", "After step 3, the pages"]];
  table(s, ["Moment", "Java tests", "Failed"], moments.map(([m, run, failed]) => [m, run, { text: failed, options: { bold: true, color: failed === "0" ? GREEN : RED } }]), 0.6, 1.65, 12.1, [8.1, 2.2, 1.8], { fontSize: 17, rowH: [0.4, 0.6, 0.6, 0.6, 0.6], columns: { 0: { bold: true } } });
  moments.forEach(([, run, failed, label]) => claims.push({ slide: page, text: `${label}: Tests run: ${run}, Failures: ${failed}`, source: RUNS, hidden: true }));
  [["133", "Java tests passed"], ["50", "browser checks passed"], ["58", "of 58 requirements have a test"]].forEach(([n, label], i) => {
    text(s, n, 0.6 + i * 4.1, 4.95, 3.9, 0.95, { fontSize: 54, bold: true, color: C.text2, valign: "middle" });
    text(s, label, 0.6 + i * 4.1, 5.95, 3.9, 0.4, { fontSize: 16 });
  });
  claims.push({ slide: page, text: "50 ok, 0 failed", source: RUNS, hidden: true }, { slide: page, coverage: 58, at: V2 });
}

// ---- Stage 5
{
  const s = slide(S6, S6, "REVIEW.md: the rules of the review",
    "Open REVIEW.md. The structure follows the example in the playbook: three passes, the meaning of Important, a limit for nits, and what not to report.\n\nThe list of accepted limits saves work. Without it, the reviewer would spend time on decisions that the author has already made.\n\nThe author accepted the file with: 'yup, I accept REVIEW.md, start the review'.");
  table(s, ["Pass", "What it looks for", "One place to look at closely"], [
    [fact("Bugs", REVIEW), fact("wrong logic, forgotten cases, and things that go wrong only sometimes", REVIEW), fact("games that end while the admin is deleting", REVIEW)],
    [fact("Security", REVIEW), fact("what a curious student on the same network could do", REVIEW), fact("learning the secret before the game has ended", REVIEW)],
    [fact("Compliance", REVIEW), fact("does the program do what the files say?", REVIEW), fact("a test that names a requirement but does not really check it", REVIEW)],
  ], 0.6, 1.65, 12.1, [1.9, 5.4, 4.8], { fontSize: 16, rowH: [0.4, 0.75, 0.75, 0.75], columns: { 0: { bold: true, color: GREEN } } });
  panel(s, 0.6, 4.6, 5.9, 2.1); panel(s, 6.8, 4.6, 5.9, 2.1);
  text(s, [{ text: "Important", options: { bold: true, fontSize: 18, color: RED, breakLine: true, paraSpaceAfter: 6 } },
    { text: fact("The game behaves wrongly, a game is lost, the secret or the password can be learned, or a requirement is not met.", REVIEW), options: { breakLine: true, paraSpaceAfter: 6 } },
    { text: fact("A finding without an example is not reported as Important.", REVIEW), options: { bold: true } }], 0.9, 4.75, 5.3, 1.85, { fontSize: 15 });
  text(s, [{ text: "Not reported: accepted limits, such as", options: { bold: true, fontSize: 18, color: GREEN, breakLine: true, paraSpaceAfter: 6 } },
    ...bullets(["anyone can play under any name", "the connection is not encrypted", "a deletion cannot be undone"])], 7.1, 4.75, 5.3, 1.85, { fontSize: 15 });
  claims.push({ slide: page, text: "yup, I accept REVIEW.md, start the review", source: MSG, hidden: true }, { slide: page, text: "Anyone can play under any name", source: REVIEW, hidden: true }, { slide: page, text: "The connection is not encrypted", source: REVIEW, hidden: true }, { slide: page, text: "A deletion cannot be undone", source: REVIEW, hidden: true });
}
{
  const s = slide(S6, S6, "An independent reviewer",
    "The Claude that built the game would easily overlook its own mistakes. The reviewer is a separate Claude session with an empty memory. Its complete assignment is in slides/source/evidence/review-prompt.txt.\n\nThe slides folder was left out of the copy because it quotes the author's messages. The git history was removed for the same reason.\n\nThe review is also a test of the files: if somebody who knows only the files cannot understand something, the files are missing something. Ask the class what a person who joins a project would need to read first.");
  const PROMPT = "slides/source/evidence/review-prompt.txt";
  panel(s, 0.6, 1.7, 5.9, 2.75); panel(s, 6.8, 1.7, 5.9, 2.75);
  text(s, [{ text: "The reviewer has", options: { bold: true, fontSize: 18, color: GREEN, breakLine: true, paraSpaceAfter: 8 } }, ...bullets(["a copy of the project's files", "the rules in REVIEW.md", "the tools to run the game and its tests"])], 0.9, 1.95, 5.3, 2.4, { fontSize: 17 });
  text(s, [{ text: "The reviewer does not have", options: { bold: true, fontSize: 18, color: RED, breakLine: true, paraSpaceAfter: 8 } }, ...bullets(["the conversation in which the game was built", "the git history and the slides", "access to the author's real saved games"])], 7.1, 1.95, 5.3, 2.4, { fontSize: 17 });
  text(s, "From its assignment", 0.6, 4.75, 6, 0.35, { bold: true, fontSize: 18 });
  text(s, bullets(["“" + fact("do not trust that a green test or a sentence in a document is true.", PROMPT) + "”", "“" + fact("Finding nothing in an area is a valid result: say what you tried.", PROMPT) + "”"]), 0.6, 5.2, 12.1, 0.8, { fontSize: 17 });
  text(s, [{ text: "The reviewer reports and changes nothing. ", options: {} }, { text: "The author decides about every finding.", options: { color: GREEN } }], 0.6, 6.25, 12.1, 0.45, { fontSize: 20, bold: true });
  claims.push({ slide: page, text: "The reviewer changes nothing", source: REVIEW, hidden: true }, { slide: page, text: "The author decides about every finding", source: REVIEW, hidden: true });
}

{
  const s = slide(S6, S6, "review-1.md: what the reviewer found",
    "Open review/review-1.md. Every finding has an example with real steps, a proposal and the author's decision. Before the findings were shown to the author, the Claude session that had built the game repeated the experiments. All of them happened again.\n\nThe author decided about all findings with one message: 'yup, I agree with all your suggestions'.\n\nFinding 11b is different from the others. The game stayed as it was, and the spec got an exception, because Cancel is one click away. A review can also show that the spec is wrong.\n\nAsk the class why these findings have something in common. Most of them are about moments when something goes wrong: a full disk, a slow connection, a damaged file.");
  table(s, ["#", "Pass", "What happens", "Decision"], [
    ["1", "Bugs", fact("A game that cannot be saved at once is lost for good.", REVIEW1), "correct it"],
    ["2", "Bugs", fact("One damaged byte in the saved games stops the whole program from starting.", REVIEW1), "correct it"],
    ["4", "Security", fact("The admin password can stay on the page after signing out.", REVIEW1), "correct it"],
    ["5", "Bugs", fact("A late reply changes the wrong game or opens the wrong page.", REVIEW1), "correct it"],
    ["8", "Compliance", fact("A second window still shows the Delete buttons after signing out.", REVIEW1), "correct it"],
    ["11b", "Compliance", fact("The language cannot be switched while the question before a deletion is open.", REVIEW1), "change the spec"],
  ], 0.6, 1.65, 12.1, [0.8, 1.7, 7.5, 2.1], { fontSize: 16, rowH: [0.4, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6], columns: { 0: { bold: true, color: GREEN } } });
  text(s, [{ text: fact("11 Important findings and 5 nits.", REVIEW1) + " ", options: { bold: true, color: C.text2 } }, { text: "Six of them are shown here." }], 0.6, 6.0, 12.1, 0.4, { fontSize: 20 });
  claims.push({ slide: page, text: "yup, I agree with all your suggestions", source: MSG, hidden: true }, { slide: page, text: "Every one of them happened again.", source: REVIEW1, hidden: true });
}
{
  const s = slide(S6, S6, "Finding 2: one damaged letter stopped the program",
    "In the file, most English letters take one byte, and the Turkish letter ş takes two. If a copy or a save stops between these two bytes, half a letter is left.\n\nThe plan of version 1 had promised that the other games still load, and a test checked it. But the test cut the line between two letters. The reviewer cut it inside a letter.\n\nThe reason: the program read the whole file as one text, and reading failed at the damaged place. Now it reads each line separately. The test is survivesADamagedLetter in GameHistoryTest.\n\nAsk the class for other data that would find the same mistake.");
  const lines = [["a game of Ada", GREEN], ["a game of Grace", GREEN], ["a game of Işıl, cut inside the ş", RED]];
  [["Before", 0.6], ["After the correction", 6.8]].forEach(([title, x], side) => {
    panel(s, x, 1.7, 5.9, 3.35);
    text(s, title, x + 0.3, 1.9, 5.3, 0.4, { bold: true, fontSize: 20, color: side ? GREEN : RED });
    lines.forEach(([line], i) => text(s, `line ${i + 1}: ${line}`, x + 0.3, 2.5 + i * 0.42, 5.3, 0.38, { fontSize: 17, color: i === 2 ? RED : C.text1 }));
    text(s, side ? "Line 3 is skipped with a message. The games of Ada and Grace are there." : "The program does not start. Nobody can play or see a game.", x + 0.3, 4.0, 5.3, 0.8, { fontSize: 17, bold: true });
  });
  text(s, [{ text: "The plan had promised: ", options: { bold: true } }, { text: "“" + fact("An incomplete last line is reported and skipped; the other games still load.", PLAN) + "”" }], 0.6, 5.4, 12.1, 0.4, { fontSize: 17 });
  text(s, "A test checked this, but only with a line cut between two letters.", 0.6, 5.95, 12.1, 0.45, { fontSize: 20, bold: true, color: C.text2 });
  claims.push({ slide: page, text: "survivesADamagedLetter", source: "java/src/test/java/dev/kaldiroglu/numbergame/history/GameHistoryTest.java", hidden: true }, { slide: page, text: "the last line is cut in the middle of the letter ş, which takes two bytes", source: REVIEW1, hidden: true });
}
{
  const s = slide(S6, S6, "Deliberate mistakes show what the tests do not check",
    "The reviewer made 14 mistakes in a copy of the program, one at a time, and ran all tests after each one. If the tests still pass, nobody checks that behavior. The tests noticed 3 of the 14.\n\nThe game was correct in these places. Only the checks were missing. If somebody had broken the behavior later, no test would have failed.\n\nAfter the corrections, the same 14 mistakes were made again. One new test was itself too weak and was corrected too. All results are in slides/source/evidence/deliberate-mistakes.txt.\n\nThis method has a name: mutation testing. An exercise: let the class break one line of the game and see whether a test fails.");
  const M = "slides/source/evidence/deliberate-mistakes.txt";
  const yes = () => ({ text: "noticed", options: { bold: true, color: GREEN } });
  const mistakes = [["Every game has the same secret", 0, "Sec.2 Main always uses the same secret"], ["The details of a game show no answers and no times", 0, "Adm.3/His.4 details page shows no answer and no time"], ["The option to reset the admin password does nothing", 0, "Adm.6 --reset-admin-password ignored by Main"],
    ["The sign-in page has no language switch", 0, "Start.6/Lang.1 no switch on admin pages"], ["A game can be deleted without signing in", 1, "Del.6 delete game without requireAdmin"]];
  table(s, ["Mistake made on purpose", "Before the review", "After the corrections"], mistakes.map(([m, before]) => [m, before ? yes() : { text: "not noticed", options: { bold: true, color: RED } }, yes()]), 0.6, 1.65, 12.1, [6.9, 2.5, 2.7], { fontSize: 17, rowH: [0.4, 0.52, 0.52, 0.52, 0.52, 0.52] });
  mistakes.forEach(([, before, line]) => claims.push({ slide: page, text: `${line} => maven ${before ? "FAIL" : "PASS | browser PASS"}`, source: M, hidden: true }));
  [["3 of 14", "noticed before the review"], ["14 of 14", "noticed after the corrections"], ["154 + 61", "Java tests and browser checks after the review"]].forEach(([n, label], i) => {
    text(s, n, 0.6 + i * 4.1, 5.0, 3.9, 0.9, { fontSize: 44, bold: true, color: C.text2, valign: "middle" });
    text(s, label, 0.6 + i * 4.1, 5.95, 3.9, 0.4, { fontSize: 16 });
  });
  claims.push({ slide: page, mistakes: [3, 14] }, { slide: page, text: "After all corrections: Tests run: 154, Failures: 0", source: "slides/source/evidence/test-runs.txt", hidden: true }, { slide: page, text: "61 ok, 0 failed", source: "slides/source/evidence/test-runs.txt", hidden: true });
}

// ---- Version 3
{
  const s = slide(SV3, "Version 3: Working rule", "A new rule: the author reviews the tests before the code",
    "The rule is in CLAUDE.md. It was added after version 2. Page 43 shows the first two steps that used it, so the class can compare both ways of working.\n\nIn versions 1 and 2, Claude wrote the tests first, but the author saw the tests and the code together, in one commit for each step. When Claude writes both, the same misunderstanding can be in both, and all tests pass.\n\nPage 37 shows why it helps: a person reading the test could have asked what happens when the line is cut inside the letter. Page 38 shows its limit: a missing test is harder to see than a wrong one.\n\nIt takes the author's time, so it applies only to risky steps. Nobody has to read all the Java code for it: the example at the bottom of the page can be checked by anybody who knows the rules of the game.\n\nAsk the class which steps of their own project they would review in this way.");
  panel(s, 0.6, 1.65, 12.1, 0.95);
  text(s, [{ text: "The author asked: ", options: { bold: true, color: GREEN } }, { text: "“" + fact("What if I wanted to review tests after you have written the unit test before writing the production code", MSG) + " …?”" }], 0.9, 1.65, 11.5, 0.95, { fontSize: 17, valign: "middle" });
  const steps = [["Claude", "writes the tests and sees them fail"], ["Claude", "commits only the tests and shows the failures"], ["The author", "accepts or corrects the tests, or adds cases"], ["Claude", "writes the code; accepted tests stay as they are"]];
  steps.forEach(([who, what], i) => {
    const x = 0.6 + i * 3.1, dark = who !== "Claude";
    panel(s, x, 2.95, 2.8, 1.55, dark ? C.text2 : C.background2);
    text(s, [{ text: `${i + 1}. ${who}`, options: { bold: true, fontSize: 18, color: dark ? C.background1 : GREEN, breakLine: true } }, { text: what, options: { fontSize: 16, color: dark ? C.background1 : C.text1 } }], x + 0.2, 2.95, 2.45, 1.55, { valign: "middle" });
    if (i < 3) s.addShape(pres.ShapeType.rightArrow, { x: x + 2.83, y: 3.6, w: 0.24, h: 0.25, fill: { color: GREEN }, line: { color: GREEN, width: 0 }, objectName: named("Arrow") });
  });
  text(s, "Only for risky steps", 0.6, 4.85, 5.7, 0.4, { bold: true, fontSize: 18 });
  text(s, bullets(["the rules of the game", "saving and deleting games", "the admin's access"]), 0.6, 5.3, 5.7, 1.2, { fontSize: 16 });
  text(s, "What the author can check, from AnswerTest", 6.8, 4.85, 5.9, 0.4, { bold: true, fontSize: 18 });
  table(s, ["Secret", "Guess", "Expected answer"], [["5174", "1234", "+1 -1"], ["4271", "4129", "+1 -2"]], 6.8, 5.3, 5.9, [1.6, 1.6, 2.7], { fontSize: 16, rowH: [0.38, 0.4, 0.4] });
  const TEST = "java/src/test/java/dev/kaldiroglu/numbergame/game/AnswerTest.java";
  ["\"5174, 1234, +1 -1\"", "\"4271, 4129, +1 -2\""].forEach((row) => claims.push({ slide: page, text: row, source: TEST, hidden: true }));
  ["In a risky step, the author reviews the tests before the code is written.", "Commit only the failing tests, show the failures and wait.", "An accepted test changes only when the author agrees."].forEach((rule) => claims.push({ slide: page, text: rule, source: "CLAUDE.md", hidden: true }));
}
{
  const s = slide(SV3, "Version 3: Plan", "Two requests, and one open question for each",
    "Open intent/intent-3-enter-digits-in-any-order.md and intent/intent-4-show-the-secret-to-learners.md. The first idea came from playing, the second one from thinking about how to teach the game.\n\nEach request got its own intent, because each can be accepted or refused alone. Both went into one version of the spec.\n\nClaude wrote each open question with possible answers and a suggestion, and the author decided. The author also changed the drafts: first underscores instead of brackets, and later the dark gray rectangles (page 42).");
  const request = (x, title, quote) => {
    panel(s, x, 1.7, 5.9, 1.85);
    text(s, [{ text: title, options: { bold: true, fontSize: 18, color: GREEN, breakLine: true, paraSpaceAfter: 8 } }, { text: "“" + quote + "”" }], x + 0.3, 1.9, 5.3, 1.5, { fontSize: 17 });
  };
  request(0.6, "Intent 3: digits in any order", fact("I should be able to put that digit in the third place so that I can think more clearly.", MSG));
  request(6.8, "Intent 4: a game for lessons", fact("the host should be able to launch the game such that the game prints out the secret number each time a player starts the game.", MSG));
  table(s, ["Open question", "The author's decision", "Reason"], [
    [fact("What happens to the four digits after the answer to a guess?", INTENT3), "They stay. (Changed later, page 46)", "A digit that the player is sure about is not entered again."],
    [fact("Are the games saved while the flag is used?", INTENT4), "They are not saved.", "Somebody who sees the secret can win with the first guess."],
  ], 0.6, 4.0, 12.1, [4.6, 2.7, 4.8], { fontSize: 16, rowH: [0.4, 0.75, 0.75], columns: { 1: { bold: true, color: GREEN } } });
  claims.push({ slide: page, text: "yup, the digits should stay", source: MSG, hidden: true }, { slide: page, text: "games should not be saved", source: MSG, hidden: true }, { slide: page, text: "Somebody who sees the secret can win with the first guess.", source: SPEC, at: V3 });
}
{
  const s = slide(SV3, "Version 3: Design", "spec.md, version 3: one decision led to another",
    "Open spec/spec.md, section 5, and read D24 and D25. This page shows the spec as it was first accepted; the author changed D24 later (page 46). The author decided that the digits stay. Only then did a new problem appear: pressing Enter twice would send the same guess again, and since version 1 a repeated guess counts as a new try.\n\nClaude proposed D25, and the author accepted it with the spec. It also turned a change of the page into a change of the rules of the game. So this step became a risky one, and the author reviewed its tests (page 43).\n\nThe exception is as small as possible: only the same guess twice in a row is refused.\n\nThe one requirement with an exception is NG-His.1: every ended game is saved, except in a lesson.");
  const chain = [["D24 (changed later, page 46)", "The digits stay in their places after a guess."], ["The problem", "Pressing Enter twice by mistake would cost a try."], ["D25", "The same guess twice in a row is refused, and does not count as a try."]];
  chain.forEach(([name, what], i) => {
    const x = 0.6 + i * 4.15;
    panel(s, x, 1.7, 3.8, 1.55, i === 1 ? C.text2 : C.background2);
    text(s, [{ text: name, options: { bold: true, fontSize: 18, color: i === 1 ? C.background1 : GREEN, breakLine: true } }, { text: what, options: { fontSize: 16, color: i === 1 ? C.background1 : C.text1 } }], x + 0.2, 1.7, 3.4, 1.55, { valign: "middle" });
    if (i < 2) s.addShape(pres.ShapeType.rightArrow, { x: x + 3.84, y: 2.35, w: 0.27, h: 0.25, fill: { color: GREEN }, line: { color: GREEN, width: 0 }, objectName: named("Arrow") });
  });
  [chain[0][1], chain[2][1]].forEach((t) => claims.push({ slide: page, text: t, source: SPEC, at: V3 }));
  claims.push({ slide: page, text: "pressing Enter twice by mistake would cost a try.", source: SPEC, at: V3, hidden: true });
  table(s, ["Guesses, one after the other", "What the game does", "Tries"], [["5174, 5174", "refuses the second one: “" + fact("This is the same as your last guess. Change at least one digit.", SPEC, V3) + "”", "1"], ["5174, 6890, 5174", "accepts all three", "3"]],
    0.6, 3.6, 12.1, [3.4, 7.5, 1.2], { fontSize: 16, rowH: [0.4, 0.5, 0.5], columns: { 0: { bold: true } } });
  claims.push({ slide: page, text: "after `5174` and `6890`, the guess `5174` is valid and counts as a new try", source: SPEC, at: V3, hidden: true });
  [["57", "requirements unchanged"], ["1", "requirement with a new exception"], ["12", "requirements added"], ["70", "requirements in version 3"]].forEach(([n, label], i) => {
    text(s, n, 0.6 + i * 3.05, 5.4, 1.1, 0.95, { fontSize: 44, bold: true, color: C.text2, valign: "middle" });
    text(s, label, 1.7 + i * 3.05, 5.4, 1.8, 0.95, { fontSize: 15, valign: "middle" });
  });
  claims.push({ slide: page, unchanged: 57, changed: 1, added: 12, from: "b5f74f8", to: V3 }, { slide: page, counts: { none: 17, "(*)": 12, "*": 41 }, at: V3 });
}
{
  const s = slide(SV3, "Version 3: Build", "Four places for the digits of a guess",
    "Show it live: start a game, choose the third place and enter 7. Then choose the first place and enter 5 and 1. The 7 is skipped, so the digit that the player is sure about is not overwritten by mistake.\n\nThe table is from section 3 of the spec, a little shortened. Each row became a check in the browser test. The picture shows the moment after the second row and was taken by that test.\n\nThe form of the places was the author's idea. The spec says that a place looks like a digit of the number at the end of a game. This can be checked: the browser test compares color, size and font of both.\n\nCompare page 23: in version 1 there was one box for the whole guess.");
  table(s, ["What Ada does", "The places", "Chosen"], [
    ["starts a game", "_ _ _ _", "first"], ["chooses the third place and enters 7", "_ _ 7 _", "fourth"], ["chooses the first place and enters 5", "5 _ 7 _", "second"],
    ["enters 1", "5 1 7 _", "fourth"], ["sends the guess, which is invalid", "5 1 7 _", "fourth"], ["enters 6, sends it, gets the answer", "_ _ _ _", "first"],
  ], 0.6, 1.65, 6.6, [3.8, 1.7, 1.1], { fontSize: 15, rowH: [0.4, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5], columns: { 1: { fontFace: CODE, bold: true, color: GREEN } } });
  ["| starts a game | `_ _ _ _` | first |", "| chooses the third place and enters 7 | `_ _ 7 _` | fourth |", "| chooses the first place and enters 5 | `5 _ 7 _` | second |", "| enters 1 | `5 1 7 _` | fourth", "| sends the guess, which is invalid | `5 1 7 _` | fourth", "| enters 6, sends the guess and gets the answer | `_ _ _ _` | first |"].forEach((row) => claims.push({ slide: page, text: row, source: SPEC, at: V3B, hidden: true }));
  ["_ _ 7 _, 4", "5 _ 7 _, 2", "5 1 7 _, 4", "_ _ _ _, 1"].forEach((t) => claims.push({ slide: page, text: `"${t}"`, source: BROWSER, at: V3B, hidden: true }));
  const w = 5.1, h = w * 1010 / 1800;
  picture(s, "13-places.png", "The game page with four dark gray places. The third one shows 7, the others an underscore, and the fourth one is marked", 7.6, 1.7, w, h);
  s.addShape(pres.ShapeType.rect, { x: 7.6, y: 1.7, w, h, fill: { color: C.background1, transparency: 100 }, line: { color: LINE, width: 1 }, objectName: named("Frame") });
  text(s, "After the second row", 7.6, 4.68, w, 0.35, { bold: true, fontSize: 15 });
  panel(s, 0.6, 5.5, 12.1, 1.2);
  text(s, [{ text: "The author, reviewing the spec: ", options: { bold: true, color: GREEN } }, { text: "“" + fact("The placeholders are dark gray rectangles, they would look nicer.", MSG) + "”", options: { breakLine: true, paraSpaceAfter: 4 } },
    { text: "In the spec: ", options: { bold: true, color: GREEN } }, { text: "“" + fact("Each place shall look like a digit of the number at the end of a game: a dark gray rectangle with a white digit.", SPEC, V3) + "” (NG-Gue.6)" }], 0.9, 5.5, 11.5, 1.2, { fontSize: 16, valign: "middle" });
  claims.push({ slide: page, text: "a place looks like a digit of the number at the end of a game", source: BROWSER, at: V3, hidden: true });
}
{
  const s = slide(SV3, "Version 3: Build", "The first two steps with tests reviewed before the code",
    "Show it live: git show 22ef2b1 contains only tests and one new, unused reason. git show 3d130e2 contains only the code. Both build steps use the rule from page 39.\n\nThe test cases stood in the plan in plain words, so the author could check them without reading Java. The full lists are in the two plan files of version 3.\n\nThe one test that still failed after each step was the check that every requirement has a test. The tests for the pages came in the last step.\n\nThe author agreed in advance that two older tests had to change: they sent the same guess again and again, which is not allowed any more.\n\nThe author accepted both groups of tests without a change. Ask the class: does this mean that the review was not necessary?");
  const steps = [["16:45", "22ef2b1", "Version 3, step 2: failing tests for the same guess twice in a row, for the author's review", "step 2, only the tests", "161", "9"], ["16:47", "3d130e2", "Version 3, step 2: refuse the same guess twice in a row (NG-Gue.11)", "step 2, with the code", "161", "1"],
    ["16:49", "ccee241", "Version 3, step 3: failing tests for showing the secret, for the author's review", "step 3, only the tests", "168", "7"], ["16:53", "c63d158", "Version 3, step 3: show the secret to learners with --show-secret (NG-Show.1 to NG-Show.5)", "step 3, with the code", "168", "1"]];
  table(s, ["Time", "Commit", "Message", "Tests", "Failed"], steps.map(([t, h, m, , run, failed], i) => [t, { text: h, options: { fontFace: CODE } }, m.replace("Version 3, ", ""), run, { text: failed, options: { bold: true, color: i % 2 ? GRAY : RED } }]), 0.6, 1.65, 12.1, [0.9, 1.4, 8.1, 0.8, 0.9], { fontSize: 15, rowH: [0.4, 0.48, 0.48, 0.48, 0.48], columns: { 0: { bold: true, color: GREEN } } });
  steps.forEach(([time, hash, subject, label, run, failed]) => claims.push({ slide: page, commit: { time: "12-28 " + time, hash, subject } }, { slide: page, text: `Version 3, ${label}: Tests run: ${run}, Failures: ${failed}`, source: RUNS3, hidden: true }));
  claims.push({ slide: page, same_tests: ["22ef2b1", "3d130e2"] }, { slide: page, same_tests: ["ccee241", "c63d158"] });
  text(s, "Two of the test cases that the author accepted", 0.6, 4.25, 12.1, 0.4, { bold: true, fontSize: 18 });
  table(s, ["Step", "Test case, from the plan"], [
    ["2", fact("A guess, another guess, and the first one again: all three count, so 3 tries.", PLAN3)],
    ["3", fact("With the flag, a win with the first guess: no \"best game so far\", and the records stay as they were.", PLAN4)],
  ], 0.6, 4.7, 12.1, [1.0, 11.1], { fontSize: 16, rowH: [0.4, 0.45, 0.45], columns: { 0: { bold: true, color: GREEN } } });
  text(s, "Between the tests and the code of a step, no test was changed.", 0.6, 6.1, 12.1, 0.4, { fontSize: 20, bold: true, color: C.text2 });
  text(s, "The 1 failed test checks that every requirement has a test. The tests for the pages were still missing.", 0.6, 6.52, 12.1, 0.3, { fontSize: 14 });
}
{
  const s = slide(SV3, "Version 3: Build", "--show-secret: the secret appears only in the host's window",
    "Use this in the first minutes of a lesson about the game. Start the program with the flag, show the terminal to the class, and let one student play. The class can check each answer against the secret.\n\nThe most important rule stays true without an exception: the secret never goes to the browser before the game has ended (NG-Sec.3, page 10). A test looks for the secret in every reply.\n\nThe questions in the table were raised by Claude while writing the intent and the spec. The author asked only for the flag, and decided that the games are not saved.");
  text(s, "The host's window", 0.6, 1.65, 7.2, 0.4, { bold: true, fontSize: 18 });
  code(s, [{ text: "java -jar target/number-game.jar --show-secret", options: { bold: true, breakLine: true } }, { text: "...", options: { breakLine: true } }, { text: fact("Every secret is shown in this window, and games are not saved.", "java/src/main/java/dev/kaldiroglu/numbergame/StartMessage.java"), options: { breakLine: true } }, { text: "...", options: { breakLine: true } }, { text: fact("Ada started a game. The secret is 5174.", SPEC, V3), options: { bold: true, color: GREEN } }], 0.6, 2.1, 7.2, 1.85, 13);
  text(s, "Ada's page", 8.2, 1.65, 4.5, 0.4, { bold: true, fontSize: 18 });
  panel(s, 8.2, 2.1, 4.5, 1.85);
  tiles(s, "1234", "-00+", 8.5, 2.4, 0.6);
  text(s, "+1 -1", 11.45, 2.4, 1.1, 0.6, { bold: true, fontSize: 22, valign: "middle" });
  text(s, "No secret before the end of the game", 8.5, 3.25, 4.0, 0.5, { fontSize: 15, valign: "middle" });
  claims.push({ slide: page, answer: { secret: "5174", guess: "1234", marks: "-00+", expected: "+1 -1" } }, { slide: page, text: "java -jar target/number-game.jar --show-secret", source: README });
  table(s, ["Question", "Answer", "Requirement"], [
    ["Could a lesson change the real records?", "No game is saved, and the records stay as they were.", "NG-Show.4 *"],
    ["What if the host forgets that the flag is on?", "The program says it at the start, and the flag is only for one start.", "NG-Show.3 *\nNG-Show.5 *"],
    ["What if several people play at the same time?", "The player's name stands beside each secret.", "NG-Show.2 (*)"],
  ], 0.6, 4.35, 12.1, [4.5, 5.3, 2.3], { fontSize: 15, rowH: [0.4, 0.6, 0.6, 0.6], columns: { 0: { bold: true }, 2: { color: GREEN } } });
  ["| NG-Show.4 `*` | With the flag, the program shall not save games.", "| NG-Show.3 `*` | With the flag, the program shall say at the start that it shows the secrets and does not save games.", "| NG-Show.5 `*` | The flag shall apply only to the start at which it is given.", "| NG-Show.2 `(*)` | The program shall print the secret together with the player's name"].forEach((t) => claims.push({ slide: page, text: t, source: SPEC, at: V3, hidden: true }));
}
{
  const s = slide(SV3, "Version 3: Test", "Test results, and what only a real phone can show",
    "The numbers include the change on page 46. All result lines are in slides/source/evidence/test-runs.txt, and the mistakes are at the end of deliberate-mistakes.txt.\n\nThis time the deliberate mistakes were made before the review, by the Claude session that built the game. Page 38 shows why. It is not the same as an independent review, because this session knows its own tests.\n\nA phone does not always say which key was pressed. The browser test can only imitate this. So the plan says that the author tries it on a real phone.\n\nAsk the class for other things that only a person can check.");
  [["168", "Java tests passed"], ["86", "browser checks passed"], ["70", "of 70 requirements have a test"]].forEach(([n, label], i) => {
    text(s, n, 0.6 + i * 4.1, 1.6, 3.9, 0.95, { fontSize: 54, bold: true, color: C.text2, valign: "middle" });
    text(s, label, 0.6 + i * 4.1, 2.6, 3.9, 0.4, { fontSize: 16 });
  });
  claims.push({ slide: page, text: "Java tests after the author's check: Tests run: 168, Failures: 0", source: RUNS3, hidden: true }, { slide: page, text: "Browser checks after the author's check, on the new page: 86 ok, 0 failed", source: RUNS3, hidden: true }, { slide: page, coverage: 70, at: V3B });
  const M = "slides/source/evidence/deliberate-mistakes.txt";
  const made = [["A filled place is not skipped", "browser test", "a filled place is not skipped => NOTICED by the browser test"], ["The places are not cleared after an answer", "browser test", "the places are not cleared after an answer => NOTICED by the browser test"], ["Every earlier guess is refused, not only the last one", "GameTest", "every earlier guess is refused, not only the last => NOTICED by GameTest"], ["The secrets are printed without the flag", "MainTest", "secrets are always printed => NOTICED by MainTest"]];
  table(s, ["Mistake made on purpose (4 of 7)", "Noticed by"], made.map(([m, by]) => [m, { text: by, options: { bold: true, color: GREEN } }]), 0.6, 3.3, 12.1, [9.0, 3.1], { fontSize: 16, rowH: [0.4, 0.45, 0.45, 0.45, 0.45] });
  made.forEach(([, , line]) => claims.push({ slide: page, text: line, source: M, hidden: true }));
  panel(s, 0.6, 5.8, 12.1, 0.95);
  text(s, [{ text: "Not shown by any test: ", options: { bold: true, color: RED } }, { text: "whether the places work on a real phone. " }, { text: "“" + fact("The browser test can only simulate a phone, so the author tries it on a real one.", PLAN3) + "”" }], 0.9, 5.8, 11.5, 0.95, { fontSize: 16, valign: "middle" });
}

{
  const s = slide(SV3, "Version 3: Test", "The author's check changed one decision",
    "Show both states live, if there is time: git show b5c857d is the last code commit before the change, and git show 7437516 is the change itself.\n\nNothing was broken. All tests passed, and the game did exactly what the spec said. The spec said something that was not good to play with. Only a person who played could notice it.\n\nThe spec was changed first, then the browser checks, which failed, and then the page. The intent keeps the first decision, with a note, because it describes a moment. The spec shows only the decision that is valid now.\n\nClaude proposed the two rows 'invalid guess' and 'the same guess again', because the author's message did not say anything about them. The author agreed to both.\n\nAsk the class: could a sketch or a quick prototype have shown this earlier? What would that have cost?");
  panel(s, 0.6, 1.65, 12.1, 0.95);
  text(s, [{ text: "The author, after playing: ", options: { bold: true, color: GREEN } }, { text: "“" + fact("my guess still stays there, the placeholders should be cleared", MSG) + "”" }], 0.9, 1.65, 11.5, 0.95, { fontSize: 18, valign: "middle" });
  table(s, ["After", "First decision", "Now"], [
    ["a guess that gets an answer", "the digits stay", { text: "the places are empty", options: { bold: true, color: GREEN } }],
    ["an invalid guess, such as 1123", "the digits stay", "the digits stay, so one of them can be corrected"],
    ["the same guess twice in a row", "refused, not a try", "refused, not a try"],
  ], 0.6, 2.9, 12.1, [4.0, 3.2, 4.9], { fontSize: 16, rowH: [0.4, 0.5, 0.5, 0.5], columns: { 0: { bold: true } } });
  claims.push({ slide: page, text: "The digits stay in their places after a guess.", source: SPEC, at: V3, hidden: true }, { slide: page, text: "After a guess gets an answer, the four places shall be empty and the first one chosen. After an invalid guess, the digits shall stay", source: SPEC, at: V3B, hidden: true }, { slide: page, text: "The game shall treat a guess as invalid if it is the same as the last guess that got an answer.", source: SPEC, at: V3B, hidden: true });
  const order = [["1. Spec", "NG-Gue.10 and D24"], ["2. Browser checks", "3 checks failed"], ["3. Page", "all 86 checks passed"], ["4. Documents", "Test.md, README.md, slides"]];
  order.forEach(([name, what], i) => {
    const x = 0.6 + i * 3.1;
    panel(s, x, 5.1, 2.8, 0.95);
    text(s, [{ text: name, options: { bold: true, fontSize: 17, color: GREEN, breakLine: true } }, { text: what, options: { fontSize: 15 } }], x + 0.2, 5.1, 2.5, 0.95, { valign: "middle" });
    if (i < 3) s.addShape(pres.ShapeType.rightArrow, { x: x + 2.83, y: 5.45, w: 0.24, h: 0.25, fill: { color: GREEN }, line: { color: GREEN, width: 0 }, objectName: named("Arrow") });
  });
  claims.push({ slide: page, text: "Browser checks after the author's check, on the old page: 83 ok, 3 failed", source: RUNS3, hidden: true }, { slide: page, text: "Browser checks after the author's check, on the new page: 86 ok, 0 failed", source: RUNS3, hidden: true });
  text(s, "All tests had passed. They check the spec, not whether the spec is right.", 0.6, 6.3, 12.1, 0.45, { fontSize: 20, bold: true, color: C.text2 });
}

{
  const s = slide(SV3, "Version 3: Deploy", "review-2.md: what the reviewer found in version 3",
    "Open review/review-2.md. The reviewer was again a separate Claude session that knew only the files. Its assignment is in slides/source/evidence/review-prompt-2.txt.\n\nREVIEW.md was written for version 2. Before this review it got three more points: look closely at the four places and at the flag, and do not report that the flag shows the secrets in the host's window. The author had asked for this in intent 4.\n\nFinding 1 comes from two rules that are both right. Ended games leave the memory, because they are in the saved games. Games of a lesson are not saved. Together, the rules made a game disappear before the page could ask for its ending. A test that checks one requirement at a time rarely finds this.\n\nFinding 2 has the same reason: the rule that refuses the same guess twice is right, and so is the message about a lost connection. Together, they hid an answer.\n\nBefore the findings were shown to the author, the four experiments were repeated. All four problems happened again. The author agreed to all proposals.");
  table(s, ["#", "Pass", "What happens", "New?", "Decision"], [
    ["1", "Bugs", fact("In a lesson, a game that reaches the time limit can disappear instead of ending.", REVIEW2), "yes", "correct it"],
    ["2", "Bugs", fact("If the reply to a guess is lost, the page refuses the guess and does not show its answer.", REVIEW2), "yes", "correct it"],
    ["3", "Bugs", fact("A late reply can still open the wrong page or put an error above an ended game.", REVIEW2), "no", "correct it"],
    ["4", "Security", fact("In a lesson, a player's name can erase lines in the host's window.", REVIEW2), "yes", "correct it"],
    ["nit 3", "Bugs", fact("Digits typed before the answer arrives are erased.", REVIEW2), "yes", { text: "accept it", options: { bold: true, color: AMBER } }],
  ], 0.6, 1.65, 12.1, [0.9, 1.3, 7.3, 1.0, 1.6], { fontSize: 16, rowH: [0.4, 0.65, 0.65, 0.65, 0.65, 0.65], columns: { 0: { bold: true, color: GREEN } } });
  text(s, [{ text: fact("4 Important findings and 5 nits.", REVIEW2) + " ", options: { bold: true, color: C.text2 } }, { text: "One nit is shown. New means: not in version 2." }], 0.6, 5.7, 12.1, 0.4, { fontSize: 20 });
  text(s, "The author may also accept a finding as it is. Here, the answer usually arrives before the next key.", 0.6, 6.25, 12.1, 0.4, { fontSize: 17 });
  ["Version 3 brought findings 1, 2 and 4.", "Every one of them happened again.", "In a local network the answer usually arrives before the next key"].forEach((t) => claims.push({ slide: page, text: t, source: REVIEW2, hidden: true }));
  ["the four places for a guess (version 3)", "the flag `--show-secret` (version 3)", "the secrets are printed in the host's window (version 3"].forEach((t) => claims.push({ slide: page, text: t, source: REVIEW, at: "77953c0", hidden: true }));
  claims.push({ slide: page, exists: "slides/source/evidence/review-prompt-2.txt" });
}
{
  const s = slide(SV3, "Version 3: Deploy", "A repeated mistake leads to a rule in CLAUDE.md",
    "REVIEW.md says it: if the same kind of mistake is found a second time, a rule against it is added to CLAUDE.md. Claude reads this file at the start of every session, so the rule also reaches a session that knows nothing about the reviews.\n\nThe example: on a slow connection, a player presses Start game and then Admin. While the password is being typed, the reply to Start game arrives and the page jumps to the game.\n\nAfter review 1, the examples of the finding were corrected, but nobody looked for the same kind of mistake in other places. With the rule, the whole page was searched, and two more places were found that the reviewer had not reported.\n\nAsk the class: which rule would they write after a mistake that they have made twice?");
  const box = (x, title, lines, color) => {
    panel(s, x, 1.65, 3.85, 2.15);
    text(s, [{ text: title, options: { bold: true, fontSize: 18, color, breakLine: true, paraSpaceAfter: 6 } }, { text: lines }], x + 0.25, 1.85, 3.35, 1.8, { fontSize: 16 });
  };
  box(0.6, "Review 1, finding 5", "A late reply changes the wrong game or opens the wrong page. Three examples were corrected.", RED);
  box(4.72, "Review 2, finding 3", "A late reply still opens the wrong page, in two other examples.", RED);
  box(8.85, "Search with the new rule", "Two more late replies: after signing out, and after deleting a player's last game.", GREEN);
  [4.47, 8.6].forEach((x) => s.addShape(pres.ShapeType.rightArrow, { x, y: 2.6, w: 0.23, h: 0.25, fill: { color: GREEN }, line: { color: GREEN, width: 0 }, objectName: named("Arrow") }));
  text(s, "The rule in CLAUDE.md", 0.6, 4.15, 12.1, 0.4, { bold: true, fontSize: 18 });
  panel(s, 0.6, 4.6, 12.1, 1.05, C.text2);
  text(s, fact("A reply from the program may arrive late. Before it changes the page, the code checks that the person is still on the same page and that the game has not ended.", "CLAUDE.md"), 0.9, 4.6, 11.5, 1.05, { fontSize: 18, color: C.background1, valign: "middle" });
  text(s, "Correcting an example is not the same as correcting the kind of mistake.", 0.6, 6.05, 12.1, 0.45, { fontSize: 20, bold: true, color: C.text2 });
  claims.push({ slide: page, text: "If the same kind of mistake is found a second time, a rule against it is added to `CLAUDE.md`.", source: REVIEW, hidden: true }, { slide: page, text: "A late reply changes the wrong game or opens the wrong page.", source: REVIEW1, hidden: true },
    { slide: page, text: "Finding 3 is the second mistake of the same kind, after finding 5 of review 1.", source: REVIEW2, hidden: true }, { slide: page, text: "Two more were found and corrected: after signing out, a late reply could close a game that was started meanwhile, and after deleting a player's last game, a late reply could close another page.", source: REVIEW2, hidden: true },
    { slide: page, text: "a late sign-out does not close a game that was started meanwhile", source: BROWSER, hidden: true }, { slide: page, text: "a late reply after deleting does not close another page", source: BROWSER, hidden: true });
}
{
  const s = slide(SV3, "Version 3: Deploy", "The corrections, and the tests after review 2",
    "The order was the same as before: decisions, spec, failing tests, code. For findings 1 and 4, the author reviewed the failing tests before the code (the rule from page 39). Show it live: git show 1ddd06f contains only tests, and git show 232b276 contains the code, two diagrams and the plans.\n\nFour of the new tests passed from the beginning. They check that names such as O'Neill-Şahin stay allowed. Without them, a rule that is too strict would pass all failing tests.\n\nThe reviewer had made six deliberate mistakes that no test noticed. They were made again after the checks had been added. All six are noticed now. The results are at the end of slides/source/evidence/deliberate-mistakes.txt.\n\nThe spec has one more requirement now, NG-Gue.13, about pasting a number. The review found this gap: the spec said nothing about it.");
  const commits = [["19:55", "8adf3d8", "Stage 5, version 3: the findings of review 2 and the author's decisions"], ["19:55", "0f82c5c", "Spec: the author's decisions after review 2 (NG-Start.2, NG-Gue.8, NG-Gue.12, NG-Gue.13, D30 to D32)"], ["20:01", "c6b0ccb", "Review 2, findings 2 and 3, nits 2, 4 and 5: correct the page"],
    ["20:01", "1ddd06f", "Review 2, findings 1 and 4: failing tests for the author to review"], ["20:07", "232b276", "Review 2, findings 1 and 4: show the ending in a lesson, and refuse names with control characters"]];
  table(s, ["Time", "Commit", "Message"], commits.map(([t, h, m]) => [t, { text: h, options: { fontFace: CODE } }, m]), 0.6, 1.65, 12.1, [0.9, 1.4, 9.8], { fontSize: 15, rowH: [0.4, 0.46, 0.46, 0.46, 0.46, 0.46], columns: { 0: { bold: true, color: GREEN } } });
  commits.forEach(([time, hash, subject]) => claims.push({ slide: page, commit: { time: "12-28 " + time, hash, subject } }));
  claims.push({ slide: page, same_tests: ["1ddd06f", "232b276"] });
  [["182", "Java tests passed"], ["104", "browser checks passed"], ["71", "of 71 requirements have a test"], ["6 of 6", "deliberate mistakes noticed"]].forEach(([n, label], i) => {
    text(s, n, 0.6 + i * 3.1, 4.65, 2.9, 0.9, { fontSize: 44, bold: true, color: C.text2, valign: "middle" });
    text(s, label, 0.6 + i * 3.1, 5.6, 2.9, 0.4, { fontSize: 15 });
  });
  text(s, "Between the author's review of the tests and the code, no test was changed.", 0.6, 6.3, 12.1, 0.45, { fontSize: 20, bold: true, color: C.text2 });
  ["Findings 1 and 4, only the tests: Tests run: 182, Failures: 10", "Findings 1 and 4, with the code: Tests run: 182, Failures: 0", "Browser checks after review 2: 104 ok, 0 failed"].forEach((t) => claims.push({ slide: page, text: t, source: RUNS3, hidden: true }));
  claims.push({ slide: page, coverage: 71, at: V3C });
  const M = "slides/source/evidence/deliberate-mistakes.txt";
  ["without the flag, the secret is printed in other words", "with the flag, the warning at the start is missing", "after the fourth place, the first empty one is not chosen", "a new game starts with the digits of the last one", "the mark always stays on the first place", "the places are yellow with black digits"].forEach((t) => claims.push({ slide: page, text: `${t} => NOTICED`, source: M, hidden: true }));
}

// ---- Version 4
const [INTENT5, PLAN5] = ["intent/intent-5-choose-the-number-of-digits.md", "java/plan/plan-5-choose-the-number-of-digits.md"];
{
  const s = slide(SV4, "Version 4: Plan", "The fifth intent: the player chooses the number of digits",
    "Open intent/intent-5-choose-the-number-of-digits.md. The request was a question: 'What do you think?' So Claude first gave an opinion and measured something, before it wrote the intent.\n\nThe measurement: a small program plays against itself. It remembers every answer and guesses only numbers that are still possible. A person usually needs more tries. The question behind it was whether 2 digits are really easier. They are, but not because of fewer tries: with 2 digits, an answer also tells the player less.\n\nThis led to a decision. Somebody could think that a win with 2 digits is always quicker and should therefore not count. Instead, each number of digits has its own records.\n\nClaude proposed a separate page with pictures for children who cannot read yet, and left it out of this version. The author made clear that 2 digits belong to version 4.\n\nAsk the class: which other fixed number in their own project might somebody want to change one day?");
  panel(s, 0.6, 1.65, 12.1, 1.15);
  text(s, [{ text: "The author asked: ", options: { bold: true, color: GREEN } }, { text: "“" + fact("What if I want to make the number of digits in the secret configurable, starting with 2 up to 5 digits. For 2 digits, it might be fun for kids", MSG) + " …”" }], 0.9, 1.65, 11.5, 1.15, { fontSize: 17, valign: "middle" });
  text(s, "How difficult is each number of digits?", 0.6, 3.1, 5.9, 0.4, { bold: true, fontSize: 18 });
  const levels = [["2", "81", "about 5"], ["3", "648", "about 5"], ["4", "4,536", "about 5"], ["5", "27,216", "about 6"]];
  table(s, ["Digits", "Secrets", "Average tries of a program"], levels, 0.6, 3.55, 5.9, [0.9, 1.9, 3.1], { fontSize: 16, rowH: [0.4, 0.42, 0.42, 0.42, 0.42], columns: { 0: { bold: true, color: GREEN } } });
  levels.forEach((row) => claims.push({ slide: page, text: `| ${row.join(" | ")} |`, source: INTENT5, hidden: true }));
  text(s, "Decisions in the intent", 7.0, 3.1, 5.7, 0.4, { bold: true, fontSize: 18 });
  text(s, bullets(["The choice is 2, 3, 4 or 5. It is 4 if the player changes nothing.", "Each number of digits has its own records.", "The next game starts with the last choice, as long as the page stays open."]), 7.0, 3.55, 5.7, 2.2, { fontSize: 16 });
  ["the player chooses how many digits the secret has: 2, 3, 4 or 5.", "It is 4 if the player changes nothing.", "Each number of digits has its own records.", "**The last choice,** as long as the page stays open.", "Fewer digits do not mean fewer tries, because each answer also tells the player less."].forEach((q) => claims.push({ slide: page, text: q, source: INTENT5, hidden: true }));
  text(s, "Fewer digits do not mean fewer tries. The player has less to remember and to combine.", 0.6, 6.15, 12.1, 0.45, { fontSize: 20, bold: true, color: C.text2 });
}
{
  const s = slide(SV4, "Version 4: Design", "spec.md, version 4: what changes when 4 is no longer fixed",
    "Open spec/spec.md and search for 'What is new in version 4'. A new choice on one page changed eight requirements in three groups: the secret, the guess, and the records.\n\nThe last row is the least visible one. The games that were already saved do not say how many digits they have. They do not have to, because the saved secret shows it. So the format of the file stays as it was, and old and new games can be in the same file.\n\nThere is one cost, and the author accepted it (concern 7): if the host goes back to version 3, that program skips the games with 2, 3 or 5 digits. They stay in the file.\n\nThe words in the first three rows are from the spec and from the texts of the pages. Versions 1 and 2 had the same rule for these parts.");
  table(s, ["Part of the game", "Version 3", "Version 4", "Source"], [
    ["The secret", "4 digits", "2, 3, 4 or 5 digits, chosen before the game", "NG-Start.7 (*)"],
    ["The answer that wins", "+4", "+2, +3, +4 or +5", "NG-End.1"],
    ["The message about a repeated digit", fact("All 4 digits must be different.", SPEC, V3C), fact("All digits must be different.", SPEC, V4), "D34 *"],
    ["The records", "for all games together", "for each number of digits", "NG-Rec.4 *"],
    ["The file with the saved games", "does not name the number of digits", "the same format: the saved secret shows it", "D35 *"],
  ], 0.6, 1.65, 12.1, [3.4, 3.4, 3.7, 1.6], { fontSize: 15, rowH: [0.4, 0.58, 0.58, 0.58, 0.58, 0.58], columns: { 0: { bold: true }, 2: { bold: true, color: GREEN } } });
  ["the player shall be able to choose the number of digits: 2, 3, 4 or 5.", "Each number of digits shall have its own records.", "The number of digits is not saved separately. The saved secret shows it."].forEach((q) => claims.push({ slide: page, text: q, source: SPEC, at: V4, hidden: true }));
  [["63", "requirements unchanged"], ["8", "requirements changed"], ["5", "requirements added"], ["76", "requirements after intent 5"]].forEach(([n, label], i) => {
    text(s, n, 0.6 + i * 3.05, 5.5, 1.1, 0.95, { fontSize: 44, bold: true, color: C.text2, valign: "middle" });
    text(s, label, 1.7 + i * 3.05, 5.5, 1.8, 0.95, { fontSize: 15, valign: "middle" });
  });
  claims.push({ slide: page, unchanged: 63, changed: 8, added: 5, from: V3C, to: V4 }, { slide: page, counts: { none: 17, "(*)": 14, "*": 45 }, at: V4 });
}
{
  const s = slide(SV4, "Version 4: Build", "The tests of the rules, reviewed before the code",
    "Show it live: git show 6ee2e82 contains the tests and empty methods, and git show 597c275 contains the code.\n\nThe rules and the records are a risky step, so the rule from page 39 applies. The server and the page are not in the list of risky steps. Claude wrote their tests first too, but the author sees them together with the code.\n\nThe three test cases are from the plan. Look at the second one: a fixed 4 that somebody forgets could let a player win with +4 in a game with 5 digits.\n\nAfter the review, one test was added. Page 54 shows why. No accepted test was changed, and this is checked with git: between the two commits, no line of a test was removed.\n\nThe 2 failed tests waited for the pages: one checks that every requirement has a test, the other one that every text of the spec is on a page.");
  const steps = [["19:37", "6ee2e82", "Version 4, step 2: failing tests for the number of digits, for the author's review", "237", "40"], ["21:27", "597c275", "Version 4, step 2: the rules and the records work with 2 to 5 digits", "238", "2"],
    ["21:29", "81080c8", "Version 4, step 3: the server starts games with 2 to 5 digits", "255", "2"], ["21:32", "11d30d8", "Version 4, step 4: the page offers 2, 3, 4 or 5 digits", "255", "0"]];
  table(s, ["Time", "Commit", "Message", "Tests", "Failed"], steps.map(([t, h, m, run, failed], i) => [t, { text: h, options: { fontFace: CODE } }, m.replace("Version 4, ", ""), run, { text: failed, options: { bold: true, color: i ? GRAY : RED } }]), 0.6, 1.65, 12.1, [0.9, 1.4, 8.1, 0.8, 0.9], { fontSize: 15, rowH: [0.4, 0.48, 0.48, 0.48, 0.48], columns: { 0: { bold: true, color: GREEN } } });
  steps.forEach(([time, hash, subject]) => claims.push({ slide: page, commit: { time: "12-29 " + time, hash, subject } }));
  ["step 2, only the tests: Tests run: 237, Failures: 23, Errors: 17", "step 2, with the code: Tests run: 238, Failures: 2, Errors: 0", "step 3, with the code: Tests run: 255, Failures: 2, Errors: 0", "step 4, with the pages: Tests run: 255, Failures: 0, Errors: 0"].forEach((q) => claims.push({ slide: page, text: "Version 4, " + q, source: RUNS3, hidden: true }));
  claims.push({ slide: page, only_added_tests: ["6ee2e82", "597c275"], added: 1 });
  text(s, "Three of the test cases that the author accepted", 0.6, 4.2, 12.1, 0.4, { bold: true, fontSize: 18 });
  table(s, ["About", "Test case, from the plan"], [
    ["Secrets", "W" + fact("ith 2, 3, 4 and 5 digits, exactly 81, 648, 4,536 and 27,216 different secrets occur, and none is favored.", PLAN5)],
    ["A win", fact("With 3 digits, +2 is not a win. With 5 digits, +4 is not a win.", PLAN5)],
    ["Records", "A" + fact(" win with 2 digits and 1 try does not change the records with 4 digits, for one player and for all players.", PLAN5)],
  ], 0.6, 4.65, 12.1, [1.4, 10.7], { fontSize: 15, rowH: [0.38, 0.42, 0.42, 0.42], columns: { 0: { bold: true, color: GREEN } } });
  text(s, "After the review, one test was added. No accepted test was changed.", 0.6, 6.45, 12.1, 0.4, { fontSize: 20, bold: true, color: C.text2 });
}
{
  const s = slide(SV4, "Version 4: Build", "The game with 2 and with 5 digits",
    "Show it live: play one game with 2 digits together with the class. Then let the class guess how long a game with 5 digits takes.\n\nThe pictures were taken by the browser test. The two on the right come from a simulated phone with a screen that is 360 pixels wide. Five places just fit next to each other, and a requirement says so (NG-Gue.14).\n\nCompare page 42: the places look the same as in version 3. Only their number changes.\n\nThe four buttons on the start page are also a decision (D36): the player sees all choices and cannot enter a wrong one, and a child can choose without typing.");
  const framed = (file, alt, x, y, w, h, caption) => {
    text(s, caption, x, y, w, 0.35, { bold: true, fontSize: 15 });
    picture(s, file, alt, x, y + 0.4, w, h);
    s.addShape(pres.ShapeType.rect, { x, y: y + 0.4, w, h, fill: { color: C.background1, transparency: 100 }, line: { color: LINE, width: 1 }, objectName: named("Frame") });
  };
  framed("16-start-with-digits.png", "Start page with the name, four buttons for 2, 3, 4 and 5 digits, of which 4 is chosen, and the time limit", 0.6, 1.6, 3.3, 3.3 * 870 / 1344, "The choice, with 4 at first");
  framed("15-two-digits.png", "The game page with two places, the title Records with 2 digits, and the message All digits must be different", 0.6, 4.35, 3.3, 3.3 * 870 / 1344, "A game with 2 digits");
  framed("17-five-digits-phone.png", "The game page on a phone with the five places 5, 1, 7, 4 and 0 next to each other", 4.4, 1.6, 2.75, 2.75 * 1130 / 720, "5 digits on a phone");
  framed("18-five-digits-won-phone.png", "The end of a won game on a phone: five green digits and the message about the best game with 5 digits", 7.6, 1.6, 2.4, 2.4 * 1380 / 720, "A win with 5 digits");
  text(s, "The same everywhere", 10.4, 1.6, 2.3, 0.35, { bold: true, fontSize: 15, color: GREEN });
  text(s, bullets(["as many places as digits", "the title names the number of digits of the records", "so does a message such as “Enter exactly 2 digits.”"]), 10.4, 2.05, 2.3, 3.6, { fontSize: 15 });
  claims.push({ slide: page, text: "Enter exactly 2 digits.", source: SPEC, at: V4 });
  claims.push({ slide: page, text: "Records with 2 digits", source: BROWSER, at: V4, hidden: true });
  claims.push({ slide: page, text: "five places are next to each other on a screen that is 360 pixels wide", source: BROWSER, at: V4, hidden: true });
}
{
  const s = slide(SV4, "Version 4: Test", "Deliberate mistakes: 35 of 37 noticed, two tests added",
    "All 37 mistakes are at the end of slides/source/evidence/deliberate-mistakes.txt. Most of them leave a fixed 4 in one place. This was the main risk in the plan.\n\nThe second one is worth a discussion. The spec says that 4 is chosen when the page is opened. The first check loaded the page again and found 4, so it passed. But Chrome never brings back an old choice in that case. The check would have passed with the mistake too. Chrome does bring the choice back when the player uses the Back button. The new check does this.\n\nThe first one: with 0 digits, no number is ever valid, so the search goes on forever. The page and the server never ask for this. The check stays in the rules, because another programmer could.\n\nThe author's five saved games were copied and read with version 4. Every guess, answer and time is the same as before.\n\nThe numbers at the top are those of this moment. Page 55 adds a few more tests.\n\nNobody has reported a try on a real phone or with a child yet. Page 56 shows what the review found later.");
  [["255", "Java tests passed"], ["128", "browser checks passed"], ["76", "of 76 requirements had a test"]].forEach(([n, label], i) => {
    text(s, n, 0.6 + i * 4.1, 1.6, 3.9, 0.95, { fontSize: 54, bold: true, color: C.text2, valign: "middle" });
    text(s, label, 0.6 + i * 4.1, 2.6, 3.9, 0.4, { fontSize: 16 });
  });
  claims.push({ slide: page, text: "Version 4, step 4, with the pages: Tests run: 255, Failures: 0", source: RUNS3, hidden: true }, { slide: page, text: "Browser checks of version 4: 128 ok, 0 failed", source: RUNS3, hidden: true }, { slide: page, coverage: 76, at: V4 }, { slide: page, mistakes4: [37, 2] });
  const M = "slides/source/evidence/deliberate-mistakes.txt";
  table(s, ["Mistake that no test noticed at first", "Why it was not noticed", "The test that was added"], [
    ["No check for a secret with 0 digits", "With 1 or 6 digits, another check also refuses. With 0, the search never ends.", "A secret with 0 digits is refused at once."],
    ["The Back button brings back an old choice", "The first check loaded the page again. Chrome never restores the choice then.", "The check also uses the Back button."],
  ], 0.6, 3.3, 12.1, [3.7, 4.9, 3.5], { fontSize: 15, rowH: [0.4, 0.75, 0.75], columns: { 0: { bold: true }, 2: { color: GREEN, bold: true } } });
  ["now by GameNumberTest.doesNotSearchForeverForASecretWithoutDigits", "the browser's Back button brings back an old choice => NOT NOTICED at first; now by the browser test"].forEach((q) => claims.push({ slide: page, text: q, source: M, hidden: true }));
  claims.push({ slide: page, text: "also when the player comes back with the browser's Back button", source: BROWSER, hidden: true });
  text(s, "A check that cannot fail does not check anything.", 0.6, 5.4, 12.1, 0.45, { fontSize: 20, bold: true, color: C.text2 });
  panel(s, 0.6, 5.98, 12.1, 0.8);
  text(s, [{ text: "The saved games: ", options: { bold: true, color: GREEN } }, { text: "version 4 read a copy of the author's 5 saved games. All 5 are unchanged and count for 4 digits." }], 0.9, 5.98, 11.5, 0.8, { fontSize: 16, valign: "middle" });
  claims.push({ slide: page, text: "A copy of the author's 5 real saved games, read with version 4: games 5, equal 5, warnings 0; all count for 4 digits.", source: RUNS3, hidden: true });
}

{
  const [INTENT6, PLAN6] = ["intent/intent-6-information-about-the-digits.md", "java/plan/plan-6-information-about-the-digits.md"];
  const s = slide(SV4, "Version 4: all stages of a small request", "The sixth intent: a page about the digits",
    "Show it live: open the page on the start page of the game, and switch to Turkish. 4,536 becomes 4.536.\n\nThis request came after version 4 was built. It is small, and it still got an intent, requirements, a plan and tests. Each file is short, and the author accepted each one with one word.\n\nPage 50 said 'about 5'. That was enough for a decision, but not for a page that players read. So Claude measured again, with one decimal.\n\nThe question in the intent was: whose average? The page shows the average of a computer program, and says so. The author's own games are not enough for an average yet.\n\nThe test does not compare the numbers with a list. It counts the secrets, plays 365,000 games and compares the results with the page. The games always use the same random numbers, so the test gives the same result every time.\n\nNo step was risky in the sense of page 39, because the rules, the saved games and the admin's access did not change. So the author did not review the tests first.");
  panel(s, 0.6, 1.65, 12.1, 0.95);
  text(s, [{ text: "The author asked: ", options: { bold: true, color: GREEN } }, { text: "“" + fact("Can you make an info page to show how many numbers available for each case of secret number and average number of tries to find the number?", MSG) + "”" }], 0.9, 1.65, 11.5, 0.95, { fontSize: 16, valign: "middle" });
  table(s, ["Stage", "What it added"], [
    ["Plan", "one question: whose average does the page show?"],
    ["Design", "6 requirements, for example that Turkish writes 4.536 and 5,4"],
    ["Build", "only the page changed, not the rules or the server"],
    ["Test", "2 Java tests and 12 browser checks"],
  ], 0.6, 2.85, 6.4, [1.1, 5.3], { fontSize: 15, rowH: [0.4, 0.55, 0.55, 0.55, 0.55], columns: { 0: { bold: true, color: GREEN } } });
  picture(s, "19-about-the-digits.png", "The page About the digits: 81, 648, 4,536 and 27,216 possible numbers, and 5.2, 5.2, 5.4 and 5.9 average tries", 7.5, 2.85, 5.2, 5.2 * 906 / 1344);
  s.addShape(pres.ShapeType.rect, { x: 7.5, y: 2.85, w: 5.2, h: 5.2 * 906 / 1344, fill: { color: C.background1, transparency: 100 }, line: { color: LINE, width: 1 }, objectName: named("Frame") });
  text(s, [{ text: "Now in total: ", options: { bold: true } }, { text: "82 requirements, 257 Java tests, 140 browser checks" }], 0.6, 5.7, 6.4, 0.4, { fontSize: 15 });
  text(s, "A test counts the numbers and plays the games again. It fails if the page shows another number.", 0.6, 6.5, 12.1, 0.4, { fontSize: 18, bold: true, color: C.text2 });
  claims.push({ slide: page, unchanged: 76, changed: 0, added: 6, from: V4, to: V4B }, { slide: page, coverage: 82, at: V4B }, { slide: page, counts: { none: 18, "(*)": 15, "*": 49 }, at: V4B }, { slide: page, mistakes6: [14, 0] }, { slide: page, browser_checks_added: ["243084a", V4B], added: 12 });
  ["Whose average does the page show?", "A test counts the possible numbers again, and another one measures the averages again, so that the page\n  cannot show a wrong number."].forEach((q) => claims.push({ slide: page, text: q, source: INTENT6, hidden: true }));
  claims.push({ slide: page, text: "4.536 and 5,4 in Turkish", source: SPEC, hidden: true }, { slide: page, text: "**Only the page changes.**", source: PLAN6, hidden: true }, { slide: page, text: "No step is risky in the sense of `CLAUDE.md`", source: PLAN6, hidden: true });
  [["2", "81", "5.2"], ["3", "648", "5.2"], ["4", "4,536", "5.4"], ["5", "27,216", "5.9"]].forEach((row) => claims.push({ slide: page, text: `| ${row.join(" | ")} |`, source: SPEC, hidden: true }));
  ["with the page: Tests run: 257, Failures: 0", "AboutTheDigitsTest: Tests run: 2, Failures: 2", "Browser checks with the page about the digits: 140 ok, 0 failed"].forEach((q) => claims.push({ slide: page, text: q, source: RUNS3, hidden: true }));
  claims.push({ slide: page, text: "plays 365,000 games", source: "Test.md", hidden: true });
}

{
  const s = slide(SV4, "Version 4: Deploy", "review-3.md: what the reviewer found in version 4",
    "Open review/review-3.md and REVIEW.md. The reviewer was again a separate Claude session that knew only the files. Its assignment is in slides/source/evidence/review-prompt-3.txt.\n\nREVIEW.md is not finished once and for all. It still named the four places of version 3. A reviewer who follows such a line could miss the games with 2 or 5 digits. The author agreed to the changes before the review started.\n\nFinding 1: each line of the file with the saved games is one game. If one letter is damaged, only that line should be lost. After review 1, this was corrected for damaged letters that cannot be read at all. A damaged word 'id' can still be read, so the program accepted a game without an id.\n\nFinding 2: the browser test checks a phone, but only with the short name Lea.\n\nThe nits are about the tests, not about the game. The reviewer made mistakes on purpose, and all tests still passed.\n\nBefore the findings were shown to the author, both experiments were repeated. Both problems happened again. The author agreed to all proposals.");
  text(s, "REVIEW.md was updated first", 0.6, 1.6, 12.1, 0.4, { bold: true, fontSize: 18 });
  table(s, ["Pass", "Changed for version 4"], [
    ["Bugs", "two to five places instead of four; a fixed 4 that somebody forgot; records that mix games"],
    ["Security", "a request that asks for a wrong number of digits, sent without using the page"],
    ["Not reported", "two limits that the author had already accepted"],
  ], 0.6, 2.0, 12.1, [1.7, 10.4], { fontSize: 15, rowH: [0.38, 0.42, 0.42, 0.42], columns: { 0: { bold: true, color: GREEN } } });
  text(s, fact("2 Important findings and 5 nits.", REVIEW3), 0.6, 4.0, 12.1, 0.4, { bold: true, fontSize: 18 });
  table(s, ["#", "What happens", "New?", "Proposed"], [
    ["1", fact("One damaged letter in a saved game can break the games of other players.", REVIEW3), "no", "correct"],
    ["2", fact("A long name without spaces makes the page of a game wider than a phone.", REVIEW3), "no", "correct"],
    ["nits", "Tests do not notice some deliberate mistakes. The game itself is correct.", "", "add checks"],
  ], 0.6, 4.4, 12.1, [1.0, 8.4, 1.0, 1.7], { fontSize: 16, rowH: [0.38, 0.5, 0.5, 0.5], columns: { 0: { bold: true, color: GREEN } } });
  text(s, "New means: not in version 3. Both findings are older, and the earlier reviews had missed them.", 0.6, 6.45, 12.1, 0.4, { fontSize: 17 });
  ["Neither Important finding is new in the program: version 3 behaves in the same way.", "Both happened again.", "The game itself is correct in all five.", "| 1 | Bugs |", "| 2 | Compliance |"].forEach((q) => claims.push({ slide: page, text: q, source: REVIEW3, hidden: true }));
  ["the two to five places for a guess (versions 3 and 4)", "a fixed 4 that somebody forgot, and records that mix games with different numbers of digits", "a request that asks for a wrong number of digits, sent without using the page", "(version 4; concern 7)", "(version 4; D37)"].forEach((q) => claims.push({ slide: page, text: q, source: REVIEW, hidden: true }));
  claims.push({ slide: page, exists: "slides/source/evidence/review-prompt-3.txt" }, { slide: page, text: "damaged letter costs only its line", source: REVIEW1, hidden: true });
}

{
  const s = slide(SV4, "Version 4: Deploy", "A second rule in CLAUDE.md, for damaged lines",
    "The first rule of this kind is on page 48. The reason is the same: REVIEW.md asks for a rule if the same kind of mistake is found a second time.\n\nThe saved games are lines of text in one file. After review 1, the program skipped every line that it could not read. A line in which the word 'id' is damaged can still be read. It is a game without an id, and the program accepted it. Later, when it searched for the game of another player, it compared the ids and failed.\n\nShow the correction live: git show c5f91c5. The check is in FinishedGame, so no part of the program can create a game that is not complete.\n\nThe experiment is the reviewer's: a small program damages one character of a saved line, opens the file and tries everything with the other game. Then it damages the next character.\n\nAsk the class: where does their own program accept data that can be read but is not complete?");
  const box = (x, title, lines, color) => {
    panel(s, x, 1.65, 3.85, 2.15);
    text(s, [{ text: title, options: { bold: true, fontSize: 18, color, breakLine: true, paraSpaceAfter: 6 } }, { text: lines }], x + 0.25, 1.85, 3.35, 1.8, { fontSize: 16 });
  };
  box(0.6, "Review 1, finding 2", "One damaged byte in the saved games stops the whole program from starting.", RED);
  box(4.72, "Review 3, finding 1", "One damaged letter in a saved game can break the games of other players.", RED);
  box(8.85, "Experiment", "788 small changes in one saved line. Positions that disturb another game: 8 before the correction, 0 after it.", GREEN);
  [4.47, 8.6].forEach((x) => s.addShape(pres.ShapeType.rightArrow, { x, y: 2.6, w: 0.23, h: 0.25, fill: { color: GREEN }, line: { color: GREEN, width: 0 }, objectName: named("Arrow") }));
  text(s, "The rule in CLAUDE.md", 0.6, 4.15, 12.1, 0.4, { bold: true, fontSize: 18 });
  panel(s, 0.6, 4.6, 12.1, 1.05, C.text2);
  text(s, fact("A line of the saved games is read completely or skipped. Every value that a game needs is checked when the line is read, so that a damaged line costs only itself.", "CLAUDE.md"), 0.9, 4.6, 11.5, 1.05, { fontSize: 18, color: C.background1, valign: "middle" });
  text(s, "A line that can be read is not always complete.", 0.6, 6.05, 12.1, 0.45, { fontSize: 20, bold: true, color: C.text2 });
  claims.push({ slide: page, text: "One damaged byte in the saved games stops the whole program from starting.", source: REVIEW1, hidden: true }, { slide: page, text: "One damaged letter in a saved game can break the games of other players.", source: REVIEW3, hidden: true },
    { slide: page, text: "788 small changes in one saved line, before the correction: trouble at 8 positions", source: RUNS3, hidden: true }, { slide: page, text: "788 small changes in one saved line, after the correction: trouble at 0 positions", source: RUNS3, hidden: true },
    { slide: page, text: "Finding 1 is the second mistake of the same kind, after finding 2 of review 1.", source: REVIEW3, hidden: true });
}
{
  const s = slide(SV4, "Version 4: Deploy", "The corrections, and the tests after review 3",
    "The author agreed to all proposals. For finding 1, the author reviewed the failing tests before the code (the rule from page 39), because saving games is a risky step.\n\nOf the 13 new test cases for finding 1, 4 failed at first. The other 9 passed from the beginning. They damage the words that the program already checked, and they stay useful if somebody adds a value to the saved games later.\n\nThe nine deliberate mistakes: six are from the nits, and three are new, for the long names. The first attempt to repeat them did not count, because the copies of the program did not compile. A test must fail for the expected reason.\n\nOne other test failed once while the computer was very busy. It was repeated with and without the correction before anybody called it a coincidence. This is written in review/review-3.md.");
  const commits = [["00:29", "fe58659", "Stage 5, version 4: the author's decisions about review 3, and a new rule"], ["00:31", "4f12584", "Review 3, finding 2 and the nits: long names fit on a phone, and the missing checks"],
    ["00:38", "94d0ef3", "Review 3, finding 1: failing tests for the author to review"], ["00:47", "c5f91c5", "Review 3, finding 1: a line without an id or a result is skipped"]];
  table(s, ["Time", "Commit", "Message"], commits.map(([t, h, m]) => [t, { text: h, options: { fontFace: CODE } }, m]), 0.6, 1.65, 12.1, [0.9, 1.4, 9.8], { fontSize: 15, rowH: [0.4, 0.5, 0.5, 0.5, 0.5], columns: { 0: { bold: true, color: GREEN } } });
  commits.forEach(([time, hash, subject]) => claims.push({ slide: page, commit: { time: "12-30 " + time, hash, subject } }));
  claims.push({ slide: page, same_tests: ["94d0ef3", "c5f91c5"] });
  [["273", "Java tests passed"], ["146", "browser checks passed"], ["82", "of 82 requirements have a test"], ["9 of 9", "deliberate mistakes noticed"]].forEach(([n, label], i) => {
    text(s, n, 0.6 + i * 3.1, 4.5, 2.9, 0.9, { fontSize: 44, bold: true, color: C.text2, valign: "middle" });
    text(s, label, 0.6 + i * 3.1, 5.45, 2.9, 0.4, { fontSize: 15 });
  });
  text(s, "Between the author's review of the tests and the code, no test was changed.", 0.6, 6.2, 12.1, 0.45, { fontSize: 20, bold: true, color: C.text2 });
  ["Finding 1, only the tests: Tests run: 273, Failures: 3, Errors: 1", "Finding 1, with the code, again: Tests run: 273, Failures: 0", "Browser checks after review 3: 146 ok, 0 failed"].forEach((t) => claims.push({ slide: page, text: t, source: RUNS3, hidden: true }));
  claims.push({ slide: page, coverage: 82, at: "c5f91c5" }, { slide: page, mistakes7: [9, 9] });
}

{
  const [INTENT7, PLAN7, H] = ["intent/intent-7-how-to-play.md", "java/plan/plan-7-how-to-play.md", "0700020"];
  const s = slide(SV4, "Version 4: all stages of a small request", "The seventh intent: a page that explains how to play",
    "Show it live: press How to play on the start page, and switch to Turkish.\n\nThis request came after the review, when Claude asked the author to stop the running game before the final build. It went through all stages, as the page about the digits did.\n\nWriting the rules for a player was also a check of the rules. The first text said 'guesses' where the game counts tries, and it did not say that a guess that is not allowed does not count as a try. Claude noticed both when it compared the text with the words in section 1 of spec.md, and told the author.\n\nThe open question was whether the page can be opened during a game. The time limit would keep running while the player reads, so the author chose: only before a game.\n\nWhat the test compares: it takes the four guesses and the answers from the page and asks the game's own class for the answers. It also compares 60, 10 and 600 seconds with the values that the game uses. A test cannot understand a sentence. The sentences are compared with the spec by reading.\n\nReview 4 is a small review of what changed after review 3. The reviewer compared each sentence with the running game. The page did not say that the same guess cannot be sent twice in a row. The text in the spec had the same gap, so the test that compares the two could not notice it. The author agreed to all proposals.\n\nReview 4 also found a list that was wider than a phone. This was the second mistake of this kind, after the long names in review 3, so CLAUDE.md got a third rule from a review. The new check measures every page in both languages. It found the same problem in My history, which the reviewer had not seen.\n\nThe picture on the right shows the page after these corrections.");
  panel(s, 0.6, 1.65, 6.2, 1.15);
  text(s, [{ text: "The author asked for: ", options: { bold: true, color: GREEN } }, { text: "“" + fact("info page regarding how to play the game including timing restrictions", MSG) + "”" }], 0.85, 1.65, 5.7, 1.15, { fontSize: 16, valign: "middle" });
  table(s, ["Stage", "What it added"], [
    ["Plan", "can the page also be opened during a game?"],
    ["Design", "6 requirements, and the texts in English and Turkish"],
    ["Build", "only the page changed, not the rules"],
    ["Test", "4 Java tests and 13 browser checks"],
  ], 0.6, 3.0, 6.2, [1.0, 5.2], { fontSize: 15, rowH: [0.4, 0.5, 0.5, 0.5, 0.5], columns: { 0: { bold: true, color: GREEN } } });
  text(s, [{ text: "Now in total: ", options: { bold: true } }, { text: "88 requirements, 277 Java tests and 160 browser checks" }], 7.15, 5.25, 5.55, 0.7, { fontSize: 15 });
  text(s, "A test compares the example and the time limits on the page with the real game.", 0.6, 5.7, 6.2, 0.7, { fontSize: 18, bold: true, color: C.text2 });
  text(s, [{ text: "Review 4: ", options: { bold: true, color: GREEN } }, { text: "one rule for a guess was missing on the page, and two sentences were not exact. The spec had the same gaps, so no test noticed them." }], 0.6, 6.42, 12.1, 0.6, { fontSize: 15 });
  [["25-how-to-play-answer.png", "The part The answer of the page: 6890 gets 0, 1234 gets +1 -1, 1745 gets -4 and 5174 gets +4", 7.15, 1329], ["26-how-to-play-time.png", "The part The time of the page: 60 seconds for each guess, 10 to 600 to choose from, what starts the limit again, and what happens when it passes", 10.0, 1098]].forEach(([file, alt, x, height]) => {
    picture(s, file, alt, x, 1.65, 2.7, 2.7 * height / 1200);
    s.addShape(pres.ShapeType.rect, { x, y: 1.65, w: 2.7, h: 2.7 * height / 1200, fill: { color: C.background1, transparency: 100 }, line: { color: LINE, width: 1 }, objectName: named("Frame") });
  });
  text(s, "Two parts of the page, as wide as on a phone", 7.15, 4.8, 5.55, 0.35, { fontSize: 14, color: C.text2 });
  claims.push({ slide: page, unchanged: 82, changed: 0, added: 6, from: V4B, to: H }, { slide: page, coverage: 88, at: H }, { slide: page, counts: { none: 18, "(*)": 18, "*": 52 }, at: H }, { slide: page, mistakes_intent7: [11, 11] }, { slide: page, browser_checks_added: ["c5f91c5", H], added: 13 });
  claims.push({ slide: page, text: "Can the page also be opened during a game?", source: INTENT7, hidden: true }, { slide: page, text: "The author chose the first answer on 2026-12-30: only before a game.", source: INTENT7, hidden: true }, { slide: page, text: "**Only the page changes,**", source: PLAN7, hidden: true }, { slide: page, text: "**A test cannot compare a whole sentence with the game.**", source: PLAN7, hidden: true });
  ["**1 Important finding and 3 nits.** No sentence on the page is wrong in a normal game, but one rule is missing and two sentences are not exact.", "The test compares the page with the text in the spec, and both had the same gap.", "Nit 3 is the second page that is wider than a phone, after finding 2 of review 3."].forEach((q) => claims.push({ slide: page, text: q, source: "review/review-4.md", hidden: true }));
  claims.push({ slide: page, text: "Every page fits a screen that is 360 pixels wide.", source: "CLAUDE.md", hidden: true });
  ["With the page: Tests run: 277, Failures: 0", 'Browser checks with the page "How to play": 159 ok, 0 failed', "Browser checks after review 4: 160 ok, 0 failed", "With the new style: Tests run: 277, Failures: 0"].forEach((q) => claims.push({ slide: page, text: q, source: RUNS3, hidden: true }));
  ["<td>6890</td><td>0</td>", "<td>1234</td><td>+1 -1</td>", "<td>1745</td><td>-4</td>", "<td>5174</td><td>+4</td>"].forEach((q) => claims.push({ slide: page, text: q, source: "java/src/main/resources/web/index.html", hidden: true }));
}

{
  const ARCH = "java/design/architecture.md";
  const s = slide(SV4, "Version 4: the structure of the code", "The architecture: the rules know nothing about the rest",
    "Open java/design/architecture.md, and then java/design/class-1-packages.svg, which also shows that Main uses web, history, admin and game.\n\nThe author asked about the architecture after the release: which principles were applied, and which qualities were considered? The plans describe the packages, but they do not name the principles. So this file was written afterwards, from the code.\n\nPorts and adapters is also called hexagonal architecture. The rules are in the middle, and everything technical is around them. This program is close to it, but it is not a complete example.\n\nAsk the class: how can a test protect a picture? PackageArrowsTest reads the arrows of class diagram 1 and compares them with the imports in the code. So the diagram and the code cannot differ unnoticed.\n\nThis page shows the structure after the corrections on page 61. The last weak point stays on purpose: an interface with only one implementation would be more code without a benefit today.");
  const box = (name, what, x, y, w, dark) => {
    s.addShape(pres.ShapeType.roundRect, { x, y, w, h: 0.62, rectRadius: 0.06, fill: { color: dark ? GREEN : C.background2 }, line: { color: dark ? GREEN : LINE, width: 1 }, objectName: named("Package") });
    text(s, [{ text: name, options: { bold: true, fontSize: 16, fontFace: CODE, breakLine: true } }, { text: what, options: { fontSize: 13 } }], x + 0.1, y, w - 0.2, 0.62, { align: "center", valign: "middle", color: dark ? C.background1 : C.text1 });
  };
  const arrow = (x, from, to) => s.addShape(pres.ShapeType.line, { x, y: from, w: 0, h: to - from, line: { color: C.text2, width: 1.75, endArrowType: "triangle" }, objectName: named("Arrow") });
  const rows = [1.6, 2.6, 3.55, 4.5], bottom = (row) => rows[row] + 0.62;
  box("web", "the server for the browser", 0.6, rows[0], 5.3);
  box("play", "playing a game", 1.6, rows[1], 1.8);
  box("admin", "the password", 4.3, rows[1], 1.6);
  box("history", "saved games", 0.6, rows[2], 2.0);
  box("game", "the rules", 0.6, rows[3], 3.5, true);
  arrow(2.5, bottom(0), rows[1]); arrow(5.1, bottom(0), rows[1]); arrow(1.1, bottom(0), rows[2]); arrow(3.75, bottom(0), rows[3]);
  arrow(2.1, bottom(1), rows[2]); arrow(3.0, bottom(1), rows[3]); arrow(1.6, bottom(2), rows[3]);
  text(s, "An arrow means “uses”. No arrow leaves game.", 0.6, 5.25, 5.3, 0.35, { fontSize: 14, color: C.text2 });
  table(s, ["Principle", "Where to see it"], [
    ["Dependencies point to the rules", "game imports only the Java library, and a test checks this"],
    ["Dependency inversion", "Game receives a clock, and a function to call when the game ends"],
    ["No invalid objects", "a GameNumber that breaks the rules cannot be created"],
    ["Information hiding", "SavedGame defines the saved values, separate from the rules"],
  ], 6.3, 1.6, 6.4, [2.3, 4.1], { fontSize: 14, rowH: [0.38, 0.66, 0.66, 0.66, 0.66], columns: { 0: { bold: true, color: GREEN } } });
  text(s, [{ text: "Qualities: ", options: { bold: true, color: GREEN } }, { text: "easy to test, reliable, secure, easy to change" }], 6.3, 5.25, 6.4, 0.35, { fontSize: 15 });
  text(s, [{ text: "What could be better: ", options: { bold: true, color: RED } }, { text: "web and play use the class that writes the file directly. A second kind of storage would need an interface between them." }], 0.6, 6.0, 12.1, 0.7, { fontSize: 18 });
  claims.push({ slide: page, uses: { "": ["admin", "game", "history", "web"], web: ["admin", "game", "history", "play"], play: ["game", "history"], history: ["game"], admin: [], game: [] } }, { slide: page, classes_named_in: ARCH });
  ["`game` imports only the Java library. `PackageRuleTest` fails if this changes.", "`Game` receives a clock, and a function to call when the game ends.", "`SavedGame` defines which values of a game are in the file.", "**`web` and `play` use `GameHistory` directly, and `GameHistory` writes files.**", "`PackageArrowsTest` compares all arrows of the picture above with the code."].forEach((q) => claims.push({ slide: page, text: q, source: ARCH, hidden: true }));
  [["Clock clock,\n            Consumer<FinishedGame> whenEnded", "game/Game.java"], ["throw new IllegalArgumentException(\"Not a valid number: \"", "game/GameNumber.java"], ["record SavedGame(", "history/SavedGame.java"]].forEach(([q, file]) => claims.push({ slide: page, text: q, source: "java/src/main/java/dev/kaldiroglu/numbergame/" + file, hidden: true }));
  claims.push({ slide: page, text: "Did you pay attention to any architectural property or quality?", source: MSG, hidden: true });
}

{
  const ARCH = "java/design/architecture.md", PLANS = "java/plan/plan-structure.md", WEB = "java/src/main/java/dev/kaldiroglu/numbergame/web/";
  const s = slide(SV4, "Version 4: the structure of the code", "Four weak points of the structure, corrected after the release",
    "Open java/plan/plan-structure.md and the section 'What was corrected' in java/design/architecture.md.\n\nThe author asked about the architecture. Claude then criticized its own code and named five weak points. All tests were green, and the four reviews had not found these points, because REVIEW.md does not ask about the structure. The author agreed to correct four of them: 'yup, do them and then push them'.\n\nChanging the structure of code without changing what it does is called refactoring. It needs tests that do not know the structure. GameServerTest uses only the addresses of the server, and the browser test uses only the pages. Both stayed exactly the same, so they can show that the game stayed the same.\n\nThe admin's access is a risky step. So the author reviewed its failing tests before the code was written, as on page 39.\n\nAsk the class: how can a test find a mistake that somebody will make next year? AdminSignInTest asks for addresses that do not exist. The program must ask for the sign-in before it looks for the address. Then a new address is protected, even if nobody thinks of it. Such an unknown address is also the only case in which a reply of the program changed: from 'not found' to 'sign-in needed'.\n\n14 mistakes were made on purpose, and the new tests noticed all of them.");
  table(s, ["Weak point", "Correction", "New test"], [
    ["GameServer did too much", "GamePlay plays the game, and AdminRequests answers the admin", "GamePlayTest, without a web server"],
    ["The limits of 10 and 600 seconds were not with the rules", "Game refuses any other time limit", "TimeLimitTest"],
    ["Each address of the admin checked the sign-in itself", "one check for every address under /api/admin", "AdminSignInTest, reviewed by the author first"],
    ["Only the rule about game had a test", "all arrows between the packages are checked", "PackageArrowsTest, compares the code with the diagram"],
  ], 0.6, 1.65, 12.1, [3.9, 4.5, 3.7], { fontSize: 15, rowH: [0.38, 0.66, 0.66, 0.66, 0.66], columns: { 0: { bold: true, color: RED } } });
  [["314 → 205", "lines in GameServer"], ["309", "Java tests, 32 of them new"], ["160", "browser checks, none changed"]].forEach(([n, label], i) => {
    text(s, [{ text: n, options: { bold: true, fontSize: 26, color: GREEN, breakLine: true } }, { text: label, options: { fontSize: 15 } }], 0.6 + i * 4.1, 5.0, 3.9, 0.9);
  });
  text(s, [{ text: "The game stayed the same: ", options: { bold: true, color: GREEN } }, { text: "the tests that use the program from outside did not change, and they still pass." }], 0.6, 6.15, 12.1, 0.6, { fontSize: 18 });
  claims.push({ slide: page, lines_of: { file: WEB + "GameServer.java", at: "087403f", lines: 314 } }, { slide: page, lines_of: { file: WEB + "GameServer.java", at: "29352d4", lines: 205 } }, { slide: page, mistakes_structure: [14, 14] }, { slide: page, same_tests: ["c0f77f5", "29352d4"] }, { slide: page, classes_named_in: PLANS });
  claims.push({ slide: page, same_files: { from: "v4.0", to: "29352d4", files: ["java/src/test/java/dev/kaldiroglu/numbergame/web/GameServerTest.java", "java/src/test/browser/check-pages.mjs", "java/src/main/resources/web"] } });
  ["Step 4, with the code: Tests run: 309, Failures: 0 / Browser checks: 160 ok, 0 failed", "With the new style: Tests run: 277, Failures: 0"].forEach((q) => claims.push({ slide: page, text: q, source: RUNS3, hidden: true }));
  ["`AdminRequests` checks it once, for every address under `/api/admin`.", "`PackageArrowsTest` compares all packages and arrows with class diagram 1.", "They are in `Game`, with the other rules.", "The first version of this file named five weak points."].forEach((q) => claims.push({ slide: page, text: q, source: ARCH, hidden: true }));
  claims.push({ slide: page, text: "**Step 4 is risky**", source: PLANS, hidden: true }, { slide: page, text: "yup, do them and then push them", source: MSG, hidden: true });
}

// ---- Version 5
const [INTENT8, INTENT9, INTENT10, INTENT11, PLAN11, REVIEW5, MISTAKES] = ["intent/intent-8-no-upper-time-limit.md", "intent/intent-9-best-games-in-the-history.md", "intent/intent-10-cross-out-digits.md", "intent/intent-11-ask-about-one-digit.md", "java/plan/plan-11-ask-about-one-digit.md", "review/review-5.md", "slides/source/evidence/deliberate-mistakes.txt"];
const JAVA = "java/src/main/java/dev/kaldiroglu/numbergame/";
{
  const s = slide(SV5, "Version 5: Plan", "Intents 8 to 11: four requests for one version",
    "Open the four files intent/intent-8 to intent-11. They are short, because each one describes only what changes.\n\nWhy four files and not one? The author made the requests one after the other, and each one has its own decision. If the author had refused one of them, the other three files would have stayed as they are. The spec, the version number and the review are shared.\n\nThe third column is worth a discussion. The author described what the player should see. The question of Claude was always about a case that the request did not mention: what happens to a game without a time limit when the player leaves it? May a crossed digit still be used?\n\nFor intent 9 the author offered two ideas and asked for an opinion. The second idea, a table that can be sorted, is in the section 'Out of scope' with the reason why it was left out.");
  table(s, ["Intent", "The author asked for", "A question to decide", "The author decided"], [
    ["8", "a time limit without an upper bound; 0 means no limit", "What happens to a game without a limit when the player leaves?", "It never ends by itself and is not saved."],
    ["9", "the best games in the player's history", "One best game for each number of digits, or a table that can be sorted?", "One for each number of digits."],
    ["10", "digits from 0 to 9 that the player can cross out", "Can a crossed digit still be used in a guess?", "Yes, the crosses are only notes."],
    ["11", "a hint for new learners", "Does a hint count as a try?", "Yes, as one try. There is no limit on hints."],
  ], 0.6, 1.65, 12.1, [0.9, 3.7, 4.1, 3.4], { fontSize: 16, rowH: [0.4, 0.85, 0.85, 0.85, 0.85], columns: { 0: { bold: true, color: GREEN, fontSize: 20 }, 3: { bold: true } } });
  text(s, "Each request has its own file, because each one could be accepted or refused alone.", 0.6, 6.0, 12.1, 0.45, { fontSize: 20, bold: true, color: C.text2 });
  [["there shall be no upper bound, which is 600 now", MSG], ["But then 0 would not really mean \"no time limit\".", INTENT8], ["It is not saved, so it is not in the history.", INTENT8], ["The author chose the first idea on 2026-12-31. The section *Out of scope* says why the second one was left out.", INTENT9], ["Can the player still use a crossed digit in a guess?", INTENT10], ["The crosses are only the notes of the player.", INTENT10], ["The hint counts as one try.", INTENT11], ["There is no limit on the number of hints.", SPEC], ["Do you think we should limit the number of hypotheses? I don't think so", MSG]].forEach(([q, source]) => claims.push({ slide: page, text: q, source, hidden: true }));
}
{
  const s = slide(SV5, "Version 5: Plan", "Intent 11: the author corrects a misunderstanding",
    "Open intent/intent-11-ask-about-one-digit.md. Both messages of the author are in it.\n\nThe first message could be read in two ways: 'If that digit is there in the secret number'. Claude read it as 'anywhere in the secret'. Before writing the file, it described this understanding with an example. The author saw at once that it was not what was meant.\n\nCompare the two columns with the class. The secret is 5174, and the player puts 7 in the first place. With the first understanding, the answer is true, because there is a 7. With the author's rule, the answer is false, because 7 is in the third place. And the answer false does not say that 7 is somewhere else (NG-Hint.3).\n\nWhat would this misunderstanding have cost later? The spec, the tests and the code would all have agreed with each other, and all of them would have been wrong. No test can find such a mistake. Only the author can.");
  panel(s, 0.6, 1.65, 12.1, 0.95);
  text(s, [{ text: "The author corrected: ", options: { bold: true, color: GREEN } }, { text: "“" + fact("The player asks about that specific number in a specific digit, not just the number.", MSG) + "”" }], 0.9, 1.65, 11.5, 0.95, { fontSize: 18, valign: "middle" });
  text(s, "The secret", 0.6, 2.95, 2.6, 0.35, { bold: true, fontSize: 16, color: GRAY });
  tiles(s, "5174", "????", 0.6, 3.35, 0.62);
  text(s, "The player asks", 4.2, 2.95, 3, 0.35, { bold: true, fontSize: 16, color: GRAY });
  tiles(s, "7___", "0000", 4.2, 3.35, 0.62);
  const box = (x, title, rule, answer, why, dark) => {
    panel(s, x, 4.35, 5.9, 1.55, dark ? C.text2 : C.background2);
    const color = dark ? C.background1 : C.text1;
    text(s, [{ text: title, options: { bold: true, fontSize: 18, color: dark ? C.background1 : RED, breakLine: true, paraSpaceAfter: 4 } }, { text: rule, options: { breakLine: true, paraSpaceAfter: 4 } }, { text: "Answer: " + answer, options: { bold: true } }, { text: why }], x + 0.3, 4.52, 5.3, 1.3, { fontSize: 16, color });
  };
  box(0.6, "Claude's first understanding", "Is 7 anywhere in the secret?", "true", ", 7 is in the third place", false);
  box(6.8, "The author's rule", "Is 7 in the first place?", "false", ", and nothing about the other places", true);
  text(s, "Claude first described its understanding. So the mistake cost only one message.", 0.6, 6.25, 12.1, 0.45, { fontSize: 20, bold: true, color: C.text2 });
  ["Claude first understood that the question is about a digit anywhere in the secret. The author corrected this:", "| `7 _ _ _` | false | The first digit is not 7. It can still be in another place. |"].forEach((q) => claims.push({ slide: page, text: q, source: INTENT11, hidden: true }));
  claims.push({ slide: page, text: "With the answer false, the game shall not say whether the digit is in another place.", source: SPEC, hidden: true }, { slide: page, text: "it should give less information than you have understood", source: MSG, hidden: true });
}
{
  const s = slide(SV5, "Version 5: Design", "spec.md, version 5: what changed, and three decisions",
    "Open spec/spec.md and show git diff v4.0 HEAD -- spec/spec.md.\n\nThe four intents together brought 28 new requirements. 12 older ones got other words, for example because a rule for guesses is now also true for questions. The remaining 76 are unchanged, letter by letter. A script counts this.\n\nThe marks of the 28 new ones: 6 without a mark, 3 with (*) and 19 with *. Most of the text comes from Claude, but the ideas come from the author.\n\nD48 is a good example of a decision that nobody asked for. A question costs a try. Many players press Enter. If they press it too early, they should not lose a try.\n\nConcern 8 was tried out before it was answered. The first idea was to save the hint in a field of its own. The released version 4 then read the file without any message and showed a game with 3 tries as a game with 2. Now version 4 leaves such a game out and says so. This is a general question for every program with saved data: what does the old version do with new data?");
  [["76", "unchanged"], ["12", "changed"], ["28", "new"], ["116", "requirements now"]].forEach(([n, label], i) => {
    text(s, n, 0.6 + i * 3.1, 1.6, 2.9, 0.8, { fontSize: 44, bold: true, color: i === 3 ? GREEN : C.text2, valign: "middle" });
    text(s, label, 0.6 + i * 3.1, 2.42, 2.9, 0.35, { fontSize: 16 });
  });
  table(s, ["", "Decision", "Reason"], [
    ["D41", "0 means no time limit. A game without a limit never ends by itself.", "Ending it after a long time would mean that 0 is a time limit after all."],
    ["D45", fact("A hint counts as one try.", SPEC), "If hints were free, a player could ask until the whole secret is known."],
    ["D48", fact("Only the button asks a question. The Enter key always sends a guess.", SPEC), "A question costs a try. Nobody should lose one by pressing Enter too early."],
  ], 0.6, 3.05, 12.1, [0.9, 5.4, 5.8], { fontSize: 16, rowH: [0.4, 0.66, 0.66, 0.66], columns: { 0: { bold: true, color: GREEN } } });
  text(s, [{ text: "Concern 8: ", options: { bold: true, color: RED } }, { text: "version 4 does not know hints. With a separate field for hints, it would show a game with 3 tries as one with 2. So hints are saved among the guesses. Version 4 then skips the game and says so." }], 0.6, 5.85, 12.1, 0.9, { fontSize: 17 });
  claims.push({ slide: page, unchanged: 76, changed: 12, added: 28, from: "v4.0", to: V5 }, { slide: page, coverage: 116, at: V5 }, { slide: page, counts: { none: 24, "(*)": 21, "*": 71 }, at: V5 });
  ["The time limit 0 means no time limit. Such a game never ends by itself.", "would mean that 0 is a time limit after all", "If hints were free, a player could ask until the whole secret is known", "a game with 3 tries appears with 2", "Answer: save hints among\n   the guesses."].forEach((q) => claims.push({ slide: page, text: q, source: SPEC, hidden: true }));
  claims.push({ slide: page, text: "it skipped the game with a hint and said so", source: RUNS3, hidden: true });
}
{
  const s = slide(SV5, "Version 5: Build", "A turn is a guess or a hint",
    "Open game/Turn.java, game/Guess.java and game/Hint.java.\n\nBefore version 5, Turn was a record for a guess and its answer. A game keeps a list of its turns, and the number of tries is the length of this list. So the rule 'a hint counts as one try' needed no new code for counting: a hint is one more entry in the same list. The records at the top of the page work with hints without any change.\n\nA sealed interface names all its kinds after the word permits. If a switch handles only the guess, the program does not compile. The compiler finds the forgotten place, not the player.\n\nThe work was divided into two commits. The first one only changed names and made Guess the first kind of Turn. All tests had to give the same results as before. The second one added the hint. If both had been in one commit, a mistake would have been harder to find. Show both: git show bd74c49 and git show ee005e1.");
  code(s, [
    fact("public sealed interface Turn permits Guess, Hint {", JAVA + "game/Turn.java"),
    "    " + fact("Duration timeTaken();", JAVA + "game/Turn.java"),
    "}",
    "",
    fact("public record Guess(GameNumber number, Answer answer, Duration timeTaken)", JAVA + "game/Guess.java"),
    "        " + fact("implements Turn { }", JAVA + "game/Guess.java"),
    "",
    fact("public record Hint(Question question, boolean answer, Duration timeTaken)", JAVA + "game/Hint.java"),
    "        " + fact("implements Turn { }", JAVA + "game/Hint.java"),
  ].join("\n"), 0.6, 1.65, 12.1, 2.55, 15);
  [["Tries", "The number of tries is the number of turns. A hint is one more turn, so it counts as one try."], ["No forgotten case", "Sealed means that there is no third kind. A switch that forgets one of the two does not compile."], ["Two commits", "First only new names, with the same behavior. Then the hint. A mistake is easier to find this way."]].forEach(([title, body], i) => {
    text(s, [{ text: title, options: { bold: true, fontSize: 18, color: GREEN, breakLine: true, paraSpaceAfter: 4 } }, { text: body, options: { fontSize: 16 } }], 0.6 + i * 4.15, 4.5, 3.8, 1.6);
  });
  text(s, "The rule “a hint counts as one try” needed no code for counting.", 0.6, 6.3, 12.1, 0.45, { fontSize: 20, bold: true, color: C.text2 });
  ["are still the number of turns. So the records work with hints without any change.", "*Sealed* means that there can be no third kind.", "This is a commit of its own."].forEach((q) => claims.push({ slide: page, text: q, source: PLAN11, hidden: true }));
  claims.push({ slide: page, commit: { time: "12-31 11:05", hash: "bd74c49", subject: "Plan 11, step 2: names that also fit questions, without a change of behavior" } }, { slide: page, commit: { time: "12-31 11:11", hash: "ee005e1", subject: "Plan 11, step 3: the hints and how they are saved; the author accepted the tests" } });
}
{
  const HINT = "java/src/test/java/dev/kaldiroglu/numbergame/game/HintTest.java";
  const s = slide(SV5, "Version 5: Build", "An accepted test that contradicted the spec",
    "Show it live: git show a01ced7. It changes one line.\n\nThe hints are a risky step, so the author had reviewed and accepted the failing tests before the code was written (page 39). One of them says that some questions can never be created. '__7' was in this list, because it has only three places, and the examples have four. But the player can choose 3 digits, and then '__7' is a question like any other.\n\nThe code was right, and this test stayed red. Claude could have changed the code so that the test passes. Then the game with 3 digits would be broken. It could also have changed the test without a word. Then the author's review of the tests would be worth nothing. The rule in CLAUDE.md is: 'An accepted test changes only when the author agrees.'\n\nSo the author got one question, and the answer was 'yup'.\n\nAsk the class: a test is red. How do you find out whether the code or the test is wrong? Here, the spec decides. It is the only one of the three that says what the game must do.");
  text(s, "HintTest: “a question that is not allowed cannot be created”", 0.6, 1.6, 12.1, 0.4, { bold: true, fontSize: 18 });
  code(s, [{ text: "before   ", options: { color: RED, bold: true } }, { text: fact("@ValueSource(strings = {\"____\", \"5_7_\", \"0___\", \"__7\"})", HINT, "7c32618"), options: { breakLine: true } }, { text: "after    ", options: { color: GREEN, bold: true } }, { text: fact("@ValueSource(strings = {\"____\", \"5_7_\", \"0___\", \"__a_\"})", HINT) }], 0.6, 2.05, 12.1, 0.9, 15);
  table(s, ["", "What it says about __7", "Right?"], [
    ["The test", "never allowed", "no"],
    ["The code", "allowed in a game with 3 digits", "yes"],
    ["The spec", "one digit in one place, and the other places empty: allowed", "it decides"],
  ], 0.6, 3.2, 12.1, [2.2, 7.6, 2.3], { fontSize: 16, rowH: [0.4, 0.46, 0.46, 0.46], columns: { 0: { bold: true, color: GREEN }, 2: { bold: true } } });
  const steps = [["The code is written", "One accepted test stays red."], ["Claude reads the spec", "The test is wrong, not the code."], ["Claude asks the author", "Nothing changes before the answer."], ["The author agrees", "One line of the test is corrected."]];
  steps.forEach(([title, body], i) => {
    panel(s, 0.6 + i * 3.1, 5.25, 2.8, 1.0);
    text(s, [{ text: title, options: { bold: true, fontSize: 14, color: GREEN, breakLine: true } }, { text: body, options: { fontSize: 14 } }], 0.72 + i * 3.1, 5.25, 2.6, 1.0, { valign: "middle" });
    if (i < 3) s.addShape(pres.ShapeType.rightArrow, { x: 3.44 + i * 3.1, y: 5.63, w: 0.22, h: 0.24, fill: { color: GREEN }, line: { color: GREEN, width: 0 }, objectName: named("Arrow") });
  });
  text(s, "A red test shows a contradiction. The spec shows which side is wrong.", 0.6, 6.45, 12.1, 0.42, { fontSize: 20, bold: true, color: C.text2 });
  claims.push({ slide: page, text: "a question that is not allowed cannot be created", source: HINT, hidden: true }, { slide: page, text: "An accepted test changes only when the author agrees.", source: "CLAUDE.md", hidden: true }, { slide: page, text: "the player enters the digit in this place, leaves the other places empty", source: SPEC, hidden: true },
    { slide: page, commit: { time: "12-31 11:37", hash: "a01ced7", subject: "Plan 11: correct a test case that contradicted the spec, with the author's agreement" } }, { slide: page, text: "[about replacing \"__7\" with \"__a_\" in an accepted test]\nyup", source: MSG, hidden: true }, { slide: page, text: "One of them was the wrong case \"__7\" in an accepted test.", source: RUNS3, hidden: true });
}
{
  const s = slide(SV5, "Version 5: Test", "The page with crosses and questions",
    "Show it live. Start the program with --show-secret, so that the class can follow the answers: java -jar java/target/number-game.jar --show-secret. Such games are not saved.\n\nThe picture is from a real game. Read it from top to bottom. The answer to 9870 is 0, so none of these four digits is in the secret, and the player crossed them out. Then the player asked twice about one digit in one place. The two questions are in the same list as the guesses, with the numbers 3 and 4.\n\nThe page never crosses out a digit by itself. Finding out what an answer means is the game.\n\nOne deliberate mistake exchanged the rule of page 63: a question was true for a digit anywhere in the secret. HintTest noticed it.\n\nVersion 5 was also tried with a copy of the real saved games. Every line stayed the same.");
  picture(s, "27-crosses-and-questions.png", "The game screen: four empty places, the buttons Guess, Ask about one digit and Give up, the digits 0 to 9 with 0, 7, 8 and 9 crossed out, and a list with two guesses and two questions", 0.6, 1.65, 6.12, 5.1);
  s.addShape(pres.ShapeType.rect, { x: 0.6, y: 1.65, w: 6.12, h: 5.1, fill: { color: C.background1, transparency: 100 }, line: { color: LINE, width: 1 }, objectName: named("Frame") });
  table(s, ["On the page", "What it means"], [
    ["9870 → 0", "none of these digits is in the secret, so the player crossed them out"],
    ["_ _ 1 _ → true", "the third digit is 1"],
    ["_ 5 _ _ → false", "the second digit is not 5"],
    ["# 3 and # 4", "each question counts as one try"],
  ], 7.1, 1.65, 5.6, [2.1, 3.5], { fontSize: 15, rowH: [0.4, 0.66, 0.5, 0.5, 0.5], columns: { 0: { bold: true, color: GREEN } } });
  [["384", "Java tests passed"], ["222", "browser checks passed"], ["20 of 20", "deliberate mistakes noticed"]].forEach(([n, label], i) => {
    text(s, n, 7.1, 4.6 + i * 0.6, 2.1, 0.5, { fontSize: 26, bold: true, color: C.text2, valign: "middle" });
    text(s, label, 9.25, 4.6 + i * 0.6, 3.45, 0.5, { fontSize: 16, valign: "middle" });
  });
  text(s, "These are the results before the review.", 7.1, 6.45, 5.6, 0.35, { fontSize: 15, color: GRAY });
  claims.push({ slide: page, mistakes_version5: [20, 12] }, { slide: page, text: "true for a digit anywhere in the secret => NOTICED by HintTest", source: MISTAKES, hidden: true });
  ["with the author's agreement: Tests run: 384, Failures: 0", "Browser checks before the review: 222 ok, 0 failed", "read and saved again with version 5: every line is the same"].forEach((q) => claims.push({ slide: page, text: q, source: RUNS3, hidden: true }));
  claims.push({ slide: page, text: "The game never crosses out a digit by itself", source: INTENT10, hidden: true });
}
{
  const s = slide(SV5, "Version 5: Deploy", "review-5.md: two quick taps give up the game",
    "Open review/review-5.md. The reviewer was again a separate Claude session that knew only the files. Its assignment is in slides/source/evidence/review-prompt-5.txt.\n\nThe pictures are from Chrome with a screen that is 360 pixels wide. The red circle is the finger. It is at the same point of the screen in all pictures.\n\nBefore the correction: Ada pressed Guess with only one digit, so a message appeared at the top. Then she taps 'Ask about one digit'. The question is answered or refused, the message disappears, and everything moves up. The second tap now hits 'Give up'. The game is over.\n\nNeither part was a mistake alone. The message has been at the top since version 1. The button 'Give up' came below another button only in version 5. The tests checked every button, but no test tapped the same point of the screen twice.\n\nThe correction moves the message below the buttons. It can still appear and disappear, but it can no longer move them.\n\nAsk the class: where have they pressed the wrong button because a page moved?\n\nThe review was done in a simulated phone. Nobody has tried it on a real phone yet.");
  const pic = (file, alt, x, caption) => {
    picture(s, file, alt, x, 1.98, 2.775, 3.7);
    s.addShape(pres.ShapeType.rect, { x, y: 1.98, w: 2.775, h: 3.7, fill: { color: C.background1, transparency: 100 }, line: { color: LINE, width: 1 }, objectName: named("Frame") });
    text(s, caption, x, 5.74, 2.775, 0.32, { fontSize: 14, color: GRAY });
  };
  text(s, "Before: the buttons move", 0.6, 1.58, 5.8, 0.35, { bold: true, fontSize: 17, color: RED });
  text(s, "After: the buttons stay", 6.95, 1.58, 5.8, 0.35, { bold: true, fontSize: 17, color: GREEN });
  pic("28-two-taps-first.png", "Before the correction: a message at the top, and the finger on the button Ask about one digit", 0.6, "Before the first tap");
  pic("28-two-taps-second.png", "Before the correction, after the first tap: the message is gone, and the finger is on the button Give up", 3.55, "After it: on Give up");
  pic("28-two-taps-corrected-first.png", "After the correction: the message is below the buttons, and the finger is on the button Ask about one digit", 6.95, "Before the first tap");
  pic("28-two-taps-corrected-second.png", "After the correction, after the first tap: the finger is still on the button Ask about one digit", 9.9, "After it: the same button");
  text(s, fact("1 Important finding and 5 nits.", REVIEW5) + " No test had tapped the same point twice.", 0.6, 6.3, 12.1, 0.45, { fontSize: 19, bold: true, color: C.text2 });
  ["On a phone, a double tap on *Ask about one digit* can press *Give up*.", "Everything below it moves up by 60 pixels, and *Give up* is then under the finger.", "the browser test never clicked twice on the same point of the screen", "during a game, show the message below the three buttons", "A real phone, a screen reader, other browsers, Windows and Linux."].forEach((q) => claims.push({ slide: page, text: q, source: REVIEW5, hidden: true }));
  claims.push({ slide: page, exists: "slides/source/evidence/review-prompt-5.txt" });
}
{
  const s = slide(SV5, "Version 5: Deploy", "The corrections, and the tests after review 5",
    "The author agreed to all proposals with one word. Where a test was possible, it was written first, and it failed.\n\nThe browser test now taps twice on the same point of the screen, in English and in Turkish.\n\nNits 2 and 3 are not about the game. The reviewer made 12 mistakes on purpose, and all tests still passed. One example: the history showed the latest won game instead of the best one. In the test, both were the same game. So the test was right, but its example was too simple. New tests were added, and each of the 12 mistakes was made again to prove that it is noticed now.\n\nThe rule in CLAUDE.md is the fourth of its kind (the first one is on page 48). In review 4, the page How to play did not mention one rule for a guess (page 59). In review 5, it did not mention one for a question.\n\nThe author has not yet decided about the release of version 5.");
  table(s, ["Finding", "Correction", "Checked by"], [
    ["1", "messages appear below the buttons during a game", "two taps on the same point, in both languages"],
    ["nit 1", "How to play says which questions are refused", "PagesTest and the browser test"],
    ["nits 2, 3", "tests for 12 deliberate mistakes that no test had noticed", "making the 12 mistakes again"],
    ["nit 4", "the Tab key no longer changes the chosen place", "the browser test"],
    ["nit 5", "one sentence in architecture.md", "reading it"],
  ], 0.6, 1.6, 12.1, [1.3, 6.3, 4.5], { fontSize: 15, rowH: [0.38, 0.4, 0.4, 0.4, 0.4, 0.4], columns: { 0: { bold: true, color: GREEN } } });
  text(s, "The fourth rule in CLAUDE.md for a repeated mistake", 0.6, 4.2, 12.1, 0.35, { bold: true, fontSize: 17 });
  panel(s, 0.6, 4.6, 12.1, 0.95, C.text2);
  text(s, fact("The page *How to play* tells every reason for which a guess or a question is refused. If the spec gets a new reason, the text on the page changes in the same commit.", "CLAUDE.md").replaceAll("*", ""), 0.9, 4.6, 11.5, 0.95, { fontSize: 17, color: C.background1, valign: "middle" });
  claims[claims.length - 1].hidden = true;
  [["389", "Java tests passed"], ["232", "browser checks passed"], ["116", "of 116 requirements tested"], ["12 of 12", "mistakes now noticed"]].forEach(([n, label], i) => {
    text(s, n, 0.6 + i * 3.1, 5.72, 2.9, 0.65, { fontSize: 34, bold: true, color: C.text2, valign: "middle" });
    text(s, label, 0.6 + i * 3.1, 6.4, 2.9, 0.35, { fontSize: 15 });
  });
  ["With the corrections: Tests run: 389, Failures: 0", "Browser checks after review 5: 232 ok, 0 failed"].forEach((q) => claims.push({ slide: page, text: q, source: RUNS3, hidden: true }));
  ["the tests notice all 12 deliberate mistakes", "The history shows the latest won game instead of the best one. In the test, both are the same game.", "Finding 1 of review 4 was of the same kind: the page left out a rule."].forEach((q) => claims.push({ slide: page, text: q, source: REVIEW5, hidden: true }));
  claims.push({ slide: page, coverage: 116, at: V5B }, { slide: page, mistakes_version5: [20, 12] });
}

// ---- Summary
{
  const s = slide(S5, S5, "The git history shows who approved what, and when",
    "Show it live: git log --reverse --oneline. This page shows only the moments when the author accepted something. The build steps are between them.\n\nAll versions have the same pattern: intent, spec, plan, steps. The long time before the first plan was the author's reading and questions, not Claude's work.\n\nThe mistakes on page 18 are not in this list, because those commits were removed.\n\nA tag is a name for one commit. Nobody remembers b5f74f8, but everybody can say v2.0. A tag marks not only the code, but also the intents, the spec, the plans, the tests and the review of that moment. Show it live: git show v3.0 --stat, and git log --oneline v2.0..v3.0 for everything that version 3 added. A commit cannot contain its own ID, so the deck inside v5.0 does not show the tag v5.0. It was added to this page in a later commit.");
  const commits = [["12-27 01:05", "e752d94", "Stage 1: accept the intent for the Number Guessing Game"], ["12-27 01:24", "30482df", "Stage 2: accept the specification for the Number Guessing Game"], ["12-27 16:58", "4ddde13", "Stage 3: accept the plan and the design diagrams for the Java version"],
   
    ["12-28 11:20", "3129b9d", "Intent 2: accept that the admin can delete saved games"], ["12-28 12:04", "1d45964", "Stage 2, version 2: accept the requirements for deleting saved games"], ["12-28 12:09", "2a4f55b", "Stage 3, version 2: accept the plan and the diagrams for deleting saved games"],
    ["12-28 14:48", "b5f74f8", "Stage 5: the author accepts the game for release"], ["12-28 16:45", "6b807ce", "Stage 3, version 3: accept the plans and the diagrams"], ["12-28 19:17", "009d190", "Stage 4, version 3: the author accepts version 3"], ["12-28 23:28", "59f86c1", "Stage 5, version 3: the author accepts version 3 for release"], ["12-29 19:32", "d28b674", "Stage 3, version 4: accept the plan and the diagrams for choosing the number of digits"], ["12-30 12:42", "b1d1129", "Stage 5, version 4: the author accepts version 4 for release"], ["12-31 10:51", "40f7794", "Stage 3, version 5: accept plans 8 to 11 with their diagrams"], ["12-31 15:32", "ee7876b", "Stage 5, version 5: the author accepts version 5 for release"]];
  commits.forEach(([time, hash, subject]) => claims.push({ slide: page, commit: { time, hash, subject } }));
  table(s, ["Time", "Commit", "Message"], commits.map(([t, h, m]) => [t, { text: h, options: { fontFace: CODE } }, m]), 0.6, 1.48, 12.1, [1.7, 1.6, 8.8], { fontSize: 14, rowH: Array(15).fill(0.322), columns: { 0: { bold: true, color: GREEN } } });
  text(s, [{ text: "Tags", options: { bold: true, color: GREEN } }, { text: " are names for the released versions: v2.0 is b5f74f8, v3.0 is 59f86c1, v4.0 is b1d1129 and v5.0 is ee7876b." }], 0.6, 6.65, 12.1, 0.32, { fontSize: 14 });
  claims.push({ slide: page, tag: { name: "v2.0", hash: "b5f74f8" } }, { slide: page, tag: { name: "v3.0", hash: "59f86c1" } }, { slide: page, tag: { name: "v4.0", hash: "b1d1129" } }, { slide: page, tag: { name: "v5.0", hash: "ee7876b" } });
}
{
  const s = slide(S5, S5, "What the author did, and what Claude did",
    "Use this page to close the discussion. Ask the class which of the author's tasks could be given to Claude, and what would then be lost.\n\nThe author checked version 2 by deleting the test player in the real saved games, and then accepted it: 'yup, I deleted xxx, I accept version 2'. After the review and its corrections, the author tried the game again and accepted it for release: 'yup, I tried it, I accept it including D22 and D23'. Using the game then led to the next intents, as it did with version 2. The author tried version 3 twice, before and after the change on page 46, and then accepted it: 'yup, I tried it, I accept version 3'. After the review of version 3 and its corrections, the author accepted it for release with one word: 'yup'. The question before it named the release and the tag, so the short answer was clear.\n\nFor version 4, the first question was not clear. Claude asked in one sentence whether the author accepts the release or wants a change. The author answered 'nop, it is fine for now'. This could mean 'no change' or 'no release yet', so Claude asked again, only about the release, and the author answered 'yes'. One question should ask for one decision.\n\nVersion 5 shows the most important task of the author: to say what is meant. On page 63, one message corrected a misunderstanding that no test could have found. After the review and its corrections, the author tried the program and accepted it: 'Yup, I tried it and accept v 5'. The release was a separate question, and the author answered 'yup'.");
  const col = (x, title, items, dark) => {
    panel(s, x, 1.6, 5.9, 2.55, dark ? C.text2 : C.background2);
    text(s, title, x + 0.3, 1.78, 5.3, 0.4, { bold: true, fontSize: 20, color: dark ? C.background1 : GREEN });
    text(s, bullets(items), x + 0.3, 2.3, 5.3, 1.8, { fontSize: 17, color: dark ? C.background1 : C.text1 });
  };
  col(0.6, "The author", ["described the game and its rules", "answered questions and made the decisions", "corrected proposals and questioned the plan", "accepted each file, or did not"], true);
  col(6.8, "Claude", ["asked questions and pointed out gaps", "wrote the files, the code and the tests", "drew and updated the diagrams", "checked its work and reported mistakes"]);
  text(s, "Where the project is now", 0.6, 4.4, 6, 0.35, { bold: true, fontSize: 18 });
  text(s, bullets(["Version 2: accepted for release by the author on 2026-12-28, tag v2.0.", "Version 3: changed once (page 46), reviewed and corrected (pages 47 to 49), accepted the same day, tag v3.0.", "Version 4: accepted on 2026-12-29 (pages 50 to 55), reviewed and corrected (56 to 58), one more page and a small review of it (59), accepted for release on 2026-12-30, tag v4.0. The structure was corrected afterwards (61).", "Version 5: four requests, built, reviewed and corrected (62 to 69), tried and accepted by the author, and accepted for release on 2026-12-31, tag v5.0."]), 0.6, 4.8, 12.1, 2.1, { fontSize: 16 });
  claims.push({ slide: page, text: "the author asked for one more page; accepted by the author 2026-12-29 |", source: README, hidden: true }, { slide: page, text: "[23:03:11, about version 4 with the page about the digits] yup, it is ok", source: MSG, hidden: true });
  claims.push({ slide: page, text: "Yup, I tried it and accept v 5", source: MSG, hidden: true }, { slide: page, text: "all tests pass; tried and accepted by the author 2026-12-31", source: README, hidden: true }, { slide: page, text: "reviewed 2026-12-31, all findings corrected; accepted for release by the author 2026-12-31 |", source: README, hidden: true }, { slide: page, text: "about the release of version 5 with the tag v5.0", source: MSG, hidden: true });
  claims.push({ slide: page, text: "yup, I deleted xxx, I accept version 2", source: MSG, hidden: true }, { slide: page, text: "yup, I tried it, I accept it including D22 and D23", source: MSG, hidden: true }, { slide: page, text: "the author asked for one change after trying it; accepted by the author 2026-12-28 |", source: README, hidden: true }, { slide: page, text: "yup, I tried it, I accept version 3", source: MSG, hidden: true }, { slide: page, text: "about the release of version 3 with the tag v3.0", source: MSG, hidden: true }, { slide: page, text: "about the release of version 4 with the tag v4.0", source: MSG, hidden: true }, { slide: page, text: "nop, it is fine for now", source: MSG, hidden: true }, { slide: page, text: "on the same day, all findings corrected; accepted for release by the author 2026-12-30 |", source: README, hidden: true }, { slide: page, text: "all findings corrected or accepted; accepted for release by the author 2026-12-28", source: README, hidden: true });
}
{
  const s = slide(S5, S5, "Files to open during the lesson",
    "Open these files in this order. All paths start in the project folder NumberGame. The deck itself is in slides/, and slides/source/ holds the scripts that build and check it.");
  const files = [["README.md", "the purpose, the stages and their status", "8"], ["intent/", "eleven requests, one file for each", "9, 26, 40, 46, 50, 55, 59, 62, 63"], ["spec/spec.md", "requirements, examples, concerns and gaps", "10-15, 28-30, 41, 46, 49, 51, 55, 59, 64"], ["java/plan/", "twelve plans: order of work, risks and proof", "16, 17, 31, 43, 52, 55, 59, 61, 65"],
    ["CLAUDE.md", "the rules for this project", "19, 27, 39, 48, 57, 59, 66, 69"], ["java/design/", "14 diagrams in README.md, and architecture.md", "20, 21, 60, 61"], ["java/src/main/java/", "start with game/GameNumber.java and game/Game.java", "25, 65"], ["Test.md", "the kinds of tests and their results", "22, 24, 33, 45, 46, 49, 54, 55, 58, 59, 61, 67, 69"], ["REVIEW.md", "passes, levels and accepted limits", "34, 35, 47, 48, 56"], ["review/", "five reviews: findings, decisions and corrections", "36-38, 47-49, 56-59, 68, 69"]];
  files.forEach(([f]) => claims.push({ slide: page, exists: f }));
  table(s, ["File", "What to show", "Page"], files.map(([f, w, p]) => [{ text: f, options: { fontFace: CODE, bold: true, color: GREEN } }, w, p]), 0.6, 1.65, 12.1, [3.2, 5.1, 3.8], { fontSize: 15, rowH: [0.38, 0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 0.42, 0.42] });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  fs.writeFileSync(path.join(HERE, "claims.json"), JSON.stringify(claims, null, 1) + "\n");
  console.log(page + " slides, " + claims.length + " claims");
})();
