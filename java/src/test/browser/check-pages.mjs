// Plays the game in a real browser, against the real program, as a person would.
//
// Needs: Node.js, Google Chrome, the package puppeteer-core, and java/target/number-game.jar.
// Test.md shows how to run it.
//
// The program is started with its own temporary folder and port, so real saved games are not touched.
import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const PORT = 18080;
const ADDRESS = `http://localhost:${PORT}/`;
const PASSWORD = "first-secret";
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const here = dirname(fileURLToPath(import.meta.url));
const jar = resolve(here, "../../../target/number-game.jar");
const shots = resolve(process.argv[2] ?? "screenshots");
const data = mkdtempSync(join(tmpdir(), "number-game-"));
mkdirSync(shots, { recursive: true });

let failures = 0;
function check(ids, what, ok, seen = "") {
  console.log(`${ok ? "ok  " : "FAIL"}  ${ids}: ${what}${ok ? "" : `  (seen: ${seen})`}`);
  if (!ok) failures++;
}
const wait = (millis) => new Promise((done) => setTimeout(done, millis));

/** Starts the program. The typed lines answer its questions. Returns the process and its output. */
async function startProgram(typed) {
  const program = spawn("java", ["-jar", jar, "--port", PORT, "--data", data]);
  const output = { text: "" };
  program.stdout.on("data", (part) => (output.text += part));
  program.stderr.on("data", (part) => (output.text += part));
  program.stdin.end(typed);
  for (let i = 0; i < 100 && !output.text.includes("is running"); i++) await wait(100);
  return { program, output };
}
async function stopProgram(program) {
  const ended = new Promise((done) => program.once("exit", done));
  program.kill();
  await ended;
}

const answerTo = (secret, guess) => {
  const plus = [...guess].filter((d, i) => secret[i] === d).length;
  const minus = [...guess].filter((d) => secret.includes(d)).length - plus;
  return plus + minus === 0 ? "0" : [plus && `+${plus}`, minus && `-${minus}`].filter(Boolean).join(" ");
};
/** All valid numbers with this number of digits, for example 10 to 98. */
const numbersWith = (digits) => [...Array(9 * 10 ** (digits - 1)).keys()].map((n) => String(n + 10 ** (digits - 1)))
  .filter((n) => new Set(n).size === digits);

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });
const errors = [];
async function newPlayerPage() {
  const context = await browser.createBrowserContext(); // like another person's browser
  const page = await context.newPage();
  await page.setViewport({ width: 900, height: 760, deviceScaleFactor: 2 });
  page.setDefaultTimeout(8000);
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(ADDRESS);
  await page.waitForSelector("#start:not([hidden])");
  return page;
}
const textOf = (page, selector) => page.$eval(selector, (e) => e.textContent.trim());
const visible = (page, selector) => page.$eval(selector, (e) => e.offsetParent !== null);
const type = async (page, selector, value) => {
  await page.$eval(selector, (e) => (e.value = ""));
  await page.type(selector, value);
};
const choose = async (page, place) => (await page.$$(".place"))[place - 1].click();
/** What the places show that a person can see, and which one gets the next digit, for example "5 _ 7 _, 2". */
const places = (page) => page.$$eval(".place", (all) => {
  const seen = all.filter((e) => e.offsetParent !== null);
  return seen.map((e) => e.value || e.placeholder).join(" ") + ", " + (seen.indexOf(document.activeElement) + 1);
});
/** Chooses the number of digits on the start page, by clicking on it. */
const chooseDigits = (page, digits) => page.click(`#start label:has([name=number-of-digits][value="${digits}"])`);
const chosenDigits = (page) => page.$$eval("[name=number-of-digits]", (all) =>
  all.filter((e) => e.checked && e.closest("label").offsetParent !== null).map((e) => e.value).join());
const start = async (page, name, seconds) => {
  await type(page, "#name", name);
  await type(page, "#time-limit", seconds);
  await page.click("#start-form [type=submit]");
};
/** Puts each digit in its place and sends the guess. Digits that are already there are replaced. */
const guess = async (page, digits) => {
  for (let i = 0; i < digits.length; i++) {
    await choose(page, i + 1);
    await page.keyboard.type(digits[i]);
  }
  await page.click("#guess-form [type=submit]");
  await wait(150);
};
const turns = (page) => page.$$eval("#turns tr", (rows) => rows.map((r) => [...r.cells].map((c) => c.textContent)));
/** Finds the number by reasoning from the answers. */
async function solve(page) {
  let possible = numbersWith((await places(page)).split(",")[0].split(" ").length);
  while (!(await visible(page, "#ending"))) {
    const next = possible[0];
    await guess(page, next);
    const [, , answer] = (await turns(page)).at(-1);
    possible = possible.filter((secret) => secret !== next && answerTo(secret, next) === answer);
  }
}
const rowsOf = (page, table) => page.$$eval(`${table} tr`, (rows) => rows.map((r) => [...r.cells].map((c) => c.textContent)));
/** The buttons to delete that a person can see now. */
const deleteButtons = (page) => page.$$eval(".delete", (all) => all.filter((e) => e.offsetParent !== null).length);
async function signIn(page, password) {
  await page.click("#to-admin");
  await page.waitForSelector("#sign-in:not([hidden])");
  await type(page, "#password", password);
  await page.click("#sign-in-form [type=submit]");
  await page.waitForSelector("#players:not([hidden])");
}
async function openGamesOf(page, name) {
  const names = (await rowsOf(page, "#player-list")).map((r) => r[0]);
  await (await page.$$("#player-list button"))[names.indexOf(name)].click();
  await page.waitForSelector("#history:not([hidden])");
}
const seconds = (time) => Number(time.split(":")[0]) * 60 + Number(time.split(":")[1]);
/** The names of the pages on which the language switch was missing. */
const withoutSwitch = [];
async function lookForSwitch(page, name) {
  if (!(await visible(page, "#english")) || !(await visible(page, "#turkish"))) withoutSwitch.push(name);
}
/** Makes one reply reach the page late, as on a slow connection. The program itself answers at once. */
const delayReply = (page, addressPart, which, millis) => page.evaluate((part, wanted, delay) => {
  const realFetch = window.fetch;
  let count = 0;
  window.fetch = async (address, options) => {
    const late = address.includes(part) && ++count === wanted;
    const response = await realFetch(address, options);
    if (late) await new Promise((done) => setTimeout(done, delay));
    return response;
  };
}, addressPart, which, millis);
/** Loses one reply on its way to the page. The program has received the request and has answered it. */
const loseReply = (page, addressPart) => page.evaluate((part) => {
  const realFetch = window.fetch;
  let lost = false;
  window.fetch = async (address, options) => {
    const response = await realFetch(address, options);
    if (!lost && address.includes(part)) {
      lost = true;
      throw new TypeError("The connection was lost");
    }
    return response;
  };
}, addressPart);
/** The numbers of the places that are marked, for example "3". */
const marked = (page) => page.$$eval(".place", (all) =>
  all.flatMap((e, i) => (getComputedStyle(e).outlineStyle === "none" ? [] : [i + 1])).join());
/** Inserts a text at once, as pasting does. The clipboard of the person at this computer is not used. */
const paste = (page, inserted) => page.evaluate((all) => document.execCommand("insertText", false, all), inserted);
const shot = (page, name) => page.screenshot({ path: join(shots, name + ".png") });

let { program, output } = await startProgram(`${PASSWORD}\n${PASSWORD}\n`);
try {
  check("NG-Adm.1", "the first start asks for the admin password", output.text.includes("Admin password"), output.text);
  check("NG-Host.1, NG-His.5", "the start message shows the address and the folder",
    output.text.includes(`http://localhost:${PORT}`) && output.text.includes(data), output.text);

  // Start page
  const ada = await newPlayerPage();
  check("NG-Lang.4", "the first visit is in English", (await textOf(ada, "h1")) === "Number Guessing Game");
  check("NG-Start.6", "the nickname note is visible", (await textOf(ada, "#name-note")) === "You can use a nickname");
  check("NG-Start.4", "the time limit offered is 60", (await ada.$eval("#time-limit", (e) => e.value)) === "60");
  check("NG-Start.7", "the choice is 2, 3, 4 or 5 digits, and 4 is chosen", (await chosenDigits(ada)) === "4"
    && (await ada.$$eval("#start fieldset label", (all) => all.map((e) => e.textContent.trim()).join())) === "2,3,4,5",
    await chosenDigits(ada));
  await shot(ada, "1-start");
  await lookForSwitch(ada, "start");
  await start(ada, "", "60");
  await wait(200);
  check("NG-Start.2", "an empty name is explained", (await textOf(ada, "#problem")).includes("1 to 30"));
  await start(ada, "Ada", "5");
  await wait(200);
  check("NG-Start.5", "a wrong time limit is explained", (await textOf(ada, "#problem"))
    === "Enter 0 for no time limit, or a whole number from 10.", await textOf(ada, "#problem"));

  // Playing
  await start(ada, "Ada", "60");
  await ada.waitForSelector("#game:not([hidden])");
  check("NG-Rec.3", "without a won game both records say so",
    (await textOf(ada, "#your-best")) === "No record yet" && (await textOf(ada, "#best-of-all")) === "No record yet");
  const before = await textOf(ada, "#clock");
  await wait(2500); // The clock is drawn four times a second, so it can be a little late.
  const after = await textOf(ada, "#clock");
  check("NG-Time.1", "the clock moves every second", before === "0:00" && ["0:02", "0:03"].includes(after), `${before} ${after}`);
  await guess(ada, "1123");
  check("NG-Gue.2", "an invalid guess is explained and not listed",
    (await textOf(ada, "#problem")) === "All digits must be different." && (await turns(ada)).length === 0);
  await guess(ada, "1234");
  await guess(ada, "5678");
  check("NG-Gue.5", "earlier guesses stay visible", (await turns(ada)).map((t) => t[1]).join() === "1234,5678");
  await shot(ada, "2-game");
  await lookForSwitch(ada, "game");

  // Language during a game
  const clockBefore = await textOf(ada, "#clock");
  await ada.keyboard.type("98");
  await ada.click("#turkish");
  check("NG-Lang.1, NG-Lang.2", "the switch changes the game page to Turkish",
    (await textOf(ada, "h1")) === "Sayı Tahmin Oyunu" && (await textOf(ada, "#give-up")) === "Pes et");
  check("NG-Lang.3", "guesses, typed digits and clock are kept",
    (await turns(ada)).length === 2 && (await places(ada)) === "9 8 _ _, 3"
      && [0, 1].includes(seconds(await textOf(ada, "#clock")) - seconds(clockBefore)));
  await shot(ada, "3-game-turkish");
  await guess(ada, "1123");
  const turkishTexts = await (await fetch(ADDRESS + "tr.json")).json();
  check("NG-Lang.2", "a message about a wrong guess is in Turkish too",
    (await textOf(ada, "#problem")) === turkishTexts["problem.REPEATED_DIGIT"], await textOf(ada, "#problem"));
  await ada.click("#english");

  // Winning
  await solve(ada);
  const winText = await textOf(ada, "#ending-text");
  check("NG-End.1", "a win shows name, number, tries and time", (await textOf(ada, "#ending-title")) === "Brilliant, Ada!"
    && /^You found \d{4} in \d+ tr(y|ies) and \d+:\d\d\.$/.test(winText), winText);
  check("NG-End.2", "the first win is the best game", await visible(ada, "#best-so-far"));
  check("NG-Rec.1", "the win is shown as the new record", (await textOf(ada, "#your-best")) !== "No record yet"
    && (await textOf(ada, "#best-of-all")).startsWith("Ada, "));
  const stopped = await textOf(ada, "#clock");
  await wait(1500);
  check("NG-Time.1", "the clock stops at the end", (await textOf(ada, "#clock")) === stopped);
  check("NG-End.5", "after the end no guess can be entered", !(await visible(ada, "#guess-form")));
  await wait(700);
  await shot(ada, "4-won");
  await lookForSwitch(ada, "ending");

  // A second player at the same time, who gives up
  const grace = await newPlayerPage();
  await start(grace, "Grace", "10");
  await grace.waitForSelector("#game:not([hidden])");
  check("NG-Rec.1", "another player sees the best game of all", (await textOf(grace, "#best-of-all")).startsWith("Ada, ")
    && (await textOf(grace, "#your-best")) === "No record yet");
  await ada.click("#play-again");
  await start(ada, "Ada", "60");
  await ada.waitForSelector("#game:not([hidden])");
  await guess(ada, "1234");
  check("NG-Mul.1", "two people play at the same time", (await turns(ada)).length === 1 && (await turns(grace)).length === 0);
  await ada.click("#give-up");
  await wait(200);
  check("NG-End.3", "giving up shows the number and the tries", /^The number was \d{4}\. You made 1 try\.$/.test(await textOf(ada, "#ending-text")),
    await textOf(ada, "#ending-text"));

  // Entering a guess: the examples in section 3 of the spec. Mary's game is never finished or saved.
  const mary = await newPlayerPage();
  const looksLike = (page, selector) => page.$eval(selector, (e) => {
    const { backgroundColor, color, width, height, fontSize, fontWeight, borderRadius } = getComputedStyle(e);
    return [backgroundColor, color, width, height, fontSize, fontWeight, borderRadius].join();
  });
  let now;
  await start(mary, "Mary", "600");
  await mary.waitForSelector("#game:not([hidden])");
  check("NG-Gue.6, NG-Gue.10", "a new game shows four empty places, and the first one is chosen",
    (now = await places(mary)) === "_ _ _ _, 1", now);
  check("NG-Gue.6", "a place looks like a digit of the number at the end of a game",
    (await looksLike(mary, ".place")) === (await looksLike(ada, "#secret span")), await looksLike(mary, ".place"));
  const [gray, white] = await mary.$eval(".place", (e) => [getComputedStyle(e).backgroundColor, getComputedStyle(e).color]);
  const [red, green, blue] = gray.match(/\d+/g).map(Number);
  check("NG-Gue.6", "a place is dark gray with a white digit", white === "rgb(255, 255, 255)"
    && Math.max(red, green, blue) < 140 && Math.max(red, green, blue) - Math.min(red, green, blue) < 25, `${gray} ${white}`);
  check("NG-Gue.6", "only the chosen place is marked", (now = await marked(mary)) === "1", now);
  let requests = 0;
  mary.on("request", (request) => { if (request.method() === "POST") requests++; });
  await choose(mary, 3);
  await mary.keyboard.type("7");
  check("NG-Gue.7, NG-Gue.9", "a digit can go into the third place first",
    (now = await places(mary)) === "_ _ 7 _, 4", now);
  check("NG-Gue.6", "the mark moves to the place that is chosen next", (now = await marked(mary)) === "4", now);
  await shot(mary, "13-places");
  await choose(mary, 1);
  await mary.keyboard.type("5");
  check("NG-Gue.7, NG-Gue.9", "then into the first place",
    (now = await places(mary)) === "5 _ 7 _, 2", now);
  await mary.keyboard.type("1");
  check("NG-Gue.9", "a filled place is skipped",
    (now = await places(mary)) === "5 1 7 _, 4", now);
  await mary.keyboard.type("x- ");
  check("NG-Gue.7", "a place takes only a digit",
    (now = await places(mary)) === "5 1 7 _, 4", now);
  check("NG-Time.4", "filling the places sends nothing to the program", requests === 0, requests);
  await mary.keyboard.press("Enter");
  await wait(200);
  check("NG-Gue.10", "after a guess with an empty place, the digits stay and the empty place is chosen",
    (now = await places(mary)) === "5 1 7 _, 4", now);
  check("NG-Gue.2", "a guess with an empty place is explained and is not a try",
    (await textOf(mary, "#problem")) === "Enter exactly 4 digits." && (await turns(mary)).length === 0);
  await mary.keyboard.type("6");
  await mary.keyboard.press("Enter");
  await wait(200);
  check("NG-Gue.10", "after the answer, the places are empty and the first one is chosen",
    (now = await places(mary)) === "_ _ _ _, 1" && (await turns(mary)).length === 1, now);
  await mary.keyboard.press("Enter");
  await wait(200);
  check("NG-Gue.2", "pressing Enter again does not cost a try", (await turns(mary)).length === 1
    && (await textOf(mary, "#problem")) === "Enter exactly 4 digits.", await textOf(mary, "#problem"));
  await mary.keyboard.type("5176");
  await mary.keyboard.press("Enter");
  await wait(200);
  check("NG-Gue.11", "the same guess again does not cost a try, and is explained", (await turns(mary)).length === 1
    && (await textOf(mary, "#problem")) === "This is the same as your last guess. Change at least one digit.",
    await textOf(mary, "#problem"));
  check("NG-Gue.10", "after an invalid guess with four digits, they stay and the first place is chosen",
    (now = await places(mary)) === "5 1 7 6, 1", now);
  await choose(mary, 4);
  await mary.keyboard.press("Backspace");
  check("NG-Gue.8", "Backspace empties one place, and the other digits do not move",
    (now = await places(mary)) === "5 1 7 _, 4", now);
  await mary.keyboard.press("Backspace");
  check("NG-Gue.8", "in an empty place, Backspace chooses the place on the left",
    (now = await places(mary)) === "5 1 7 _, 3", now);
  await mary.keyboard.type("8");
  check("NG-Gue.8", "the digit in one place can be changed",
    (now = await places(mary)) === "5 1 8 _, 4", now);
  await mary.keyboard.type("4");
  await choose(mary, 1);
  await mary.keyboard.type("9032");
  check("NG-Gue.9", "four digits can be typed over an invalid guess without choosing a place",
    (now = await places(mary)) === "9 0 3 2, 4", now);
  for (let i = 0; i < 4; i++) await mary.keyboard.press("ArrowLeft");
  check("NG-Gue.12", "the left arrow key goes to the first place and stays there",
    (now = await places(mary)) === "9 0 3 2, 1", now);
  await mary.keyboard.press("ArrowRight");
  check("NG-Gue.12", "the right arrow key chooses the next place",
    (now = await places(mary)) === "9 0 3 2, 2", now);
  await choose(mary, 4);
  check("NG-Gue.12", "the mouse chooses a place",
    (now = await places(mary)) === "9 0 3 2, 4", now);
  await choose(mary, 2);
  await mary.click(".records");
  check("NG-Gue.12", "after a click beside the places, the same place is still marked", (now = await marked(mary)) === "2", now);
  await mary.keyboard.type("7");
  check("NG-Gue.12", "the next digit then goes into this place", (now = await places(mary)) === "9 7 3 2, 3", now);
  await mary.keyboard.press("Delete");
  check("NG-Gue.8", "the Delete key empties one place, and the other digits do not move",
    (now = await places(mary)) === "9 7 _ 2, 3", now);
  await choose(mary, 4);
  await mary.evaluate(() => { // What the page hears after Cut. The real Cut would change the clipboard.
    document.activeElement.value = "";
    document.activeElement.dispatchEvent(new InputEvent("input", { inputType: "deleteByCut", bubbles: true }));
  });
  check("NG-Gue.8", "Cut empties one place, and the other digits do not move",
    (now = await places(mary)) === "9 7 _ _, 4", now);
  await choose(mary, 2);
  await mary.keyboard.press("Delete");
  await choose(mary, 3);
  await paste(mary, "5-1-7");
  check("NG-Gue.13", "pasted digits go from the chosen place to the right, and the rest is left out",
    (now = await places(mary)) === "9 _ 5 1, 2", now);
  await choose(mary, 1);
  await paste(mary, "5174");
  check("NG-Gue.13", "a pasted number fills all places and replaces what was there",
    (now = await places(mary)) === "5 1 7 4, 4", now);
  await choose(mary, 1);
  await mary.keyboard.press("Delete");
  await choose(mary, 4);
  await mary.keyboard.type("6");
  check("NG-Gue.9", "if no place on the right is empty, the first empty one is chosen",
    (now = await places(mary)) === "_ 1 7 6, 1", now);

  // The same on a simulated phone
  const phone = await newPlayerPage();
  await phone.setViewport({ width: 360, height: 740, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await phone.waitForSelector("#start:not([hidden])");
  await start(phone, "Mary", "600");
  await phone.waitForSelector("#game:not([hidden])");
  await phone.keyboard.type("5174");
  check("NG-Gue.9", "four digits can be typed into empty places", (await places(phone)) === "5 1 7 4, 4", await places(phone));
  await (await phone.$$(".place"))[2].tap();
  check("NG-Gue.12", "touching chooses a place", (await places(phone)) === "5 1 7 4, 3", await places(phone));
  // A phone does not name its Backspace key. The page only hears that a character is going to be taken out.
  const phoneBackspace = () => phone.evaluate(() => document.activeElement.dispatchEvent(
    new InputEvent("beforeinput", { inputType: "deleteContentBackward", bubbles: true, cancelable: true })));
  await phoneBackspace();
  await phoneBackspace();
  check("NG-Gue.8", "Backspace works on a phone too", (await places(phone)) === "5 1 _ 4, 2", await places(phone));
  check("Phone", "the four places fit a narrow screen and open the number keyboard", await phone.evaluate(() =>
    document.documentElement.scrollWidth <= innerWidth
      && [...document.querySelectorAll(".place")].every((e) => e.inputMode === "numeric")));
  await shot(phone, "14-places-phone");

  // The time limit: Grace does nothing
  await grace.waitForSelector("#ending:not([hidden])", { timeout: 15000 });
  check("NG-End.4", "the time limit ends the game with the reason and the number",
    /^There was no guess for 10 seconds\. The number was \d{4}\.$/.test(await textOf(grace, "#ending-text")));
  await shot(grace, "5-abandoned");

  // History
  await ada.click("#history-after");
  await ada.waitForSelector("#history:not([hidden])");
  const list = await ada.$$eval("#games tr", (rows) => rows.map((r) => r.cells[2].textContent));
  check("NG-His.3", "the history lists the player's own games, newest first", list.join() === "Given up,Won", list.join());
  const [, wonNumber, , wonTries, wonTime] = (await rowsOf(ada, "#games"))[1];
  check("NG-His.3", "the list shows the number, the tries and the total time",
    new RegExp(`^You found ${wonNumber} in ${wonTries} tr(y|ies) and ${wonTime}\\.$`).test(winText),
    `${wonNumber}, ${wonTries}, ${wonTime}; ${winText}`);
  await ada.click("#games tr:last-child button");
  await ada.waitForSelector("#details:not([hidden])");
  const detail = (await rowsOf(ada, "#details-turns"))[0];
  check("NG-His.4", "the details show each guess with its answer and time",
    detail.slice(0, 3).join() === `1,1234,${answerTo(wonNumber, "1234")}` && seconds(detail[3]) >= 2, detail.join());
  await shot(ada, "6-history");
  await lookForSwitch(ada, "history");
  await ada.click("#turkish");
  check("NG-Lang.5", "a game played in English is readable in Turkish",
    (await ada.$$eval("#games tr", (rows) => rows.map((r) => r.cells[2].textContent))).join() === "Pes edildi,Kazanıldı");
  await ada.reload();
  await ada.waitForSelector("#start:not([hidden])");
  check("NG-Lang.4", "the browser remembers the language", (await textOf(ada, "h1")) === "Sayı Tahmin Oyunu");

  // Admin
  const admin = await newPlayerPage();
  await admin.click("#to-admin");
  await admin.waitForSelector("#sign-in:not([hidden])");
  await lookForSwitch(admin, "sign-in");
  await type(admin, "#password", "wrong-secret");
  await admin.click("#sign-in-form [type=submit]");
  await admin.waitForSelector("#problem:not([hidden])");
  check("NG-Adm.4", "a wrong password shows nothing", !(await visible(admin, "#players")));
  await type(admin, "#password", PASSWORD);
  await admin.click("#sign-in-form [type=submit]");
  await admin.waitForSelector("#players:not([hidden])");
  const names = await admin.$$eval("#player-list tr", (rows) => rows.map((r) => r.cells[0].textContent));
  check("NG-Adm.3", "the admin sees all players", names.sort().join() === "Ada,Grace", names.join());
  await shot(admin, "7-admin");
  await lookForSwitch(admin, "players");
  await admin.click("#player-list tr button");
  await admin.waitForSelector("#history:not([hidden])");
  check("NG-Adm.3", "the admin opens a player's games", (await admin.$$("#games tr")).length > 0);
  check("NG-Adm.7", "the admin can sign out from the history too", await visible(admin, "#history .sign-out"));
  await admin.click("#history-back");
  await admin.waitForSelector("#players:not([hidden])");
  await type(admin, "#current-password", PASSWORD);
  await type(admin, "#new-password", "second-secret");
  await admin.click("#password-form [type=submit]");
  await admin.waitForSelector("#password-changed:not([hidden])");
  check("NG-Adm.5", "the admin changes the password", true);

  // A name that looks like HTML must stay text
  const guest = await newPlayerPage();
  await start(guest, "<b>Eve</b>", "60");
  await guest.waitForSelector("#game:not([hidden])");
  check("Robustness", "a name is never read as HTML", (await textOf(guest, "#player")) === "<b>Eve</b>");

  // Starting the program again
  await stopProgram(program);
  ({ program, output } = await startProgram(""));
  check("NG-Adm.1", "a later start does not ask for the password", !output.text.includes("Admin password") && output.text.includes("is running"), output.text);
  await guess(guest, "1234");
  await wait(300);
  check("D11", "a game in progress is lost, and the player is told so", (await textOf(guest, "#problem")).includes("no longer available"));
  const again = await newPlayerPage();
  await type(again, "#name", "ada");
  await again.click("#my-history");
  await again.waitForSelector("#history:not([hidden])");
  check("NG-His.2, NG-Start.3", "saved games are still there, also for \"ada\"", (await again.$$("#games tr")).length === 2);
  await again.setViewport({ width: 390, height: 760, deviceScaleFactor: 2 });
  check("Phone", "the history fits a narrow screen", await again.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    await again.evaluate(() => document.documentElement.scrollWidth));
  await shot(again, "8-phone");

  // Deleting. Ada has two games now, newest first: Given up, Won. Grace has one: Abandoned.
  check("NG-Del.6", "a player sees no button to delete", (await deleteButtons(again)) === 0, await deleteButtons(again));
  const first = await newPlayerPage();
  const second = await newPlayerPage();
  for (const page of [first, second]) {
    await signIn(page, "second-secret");
    await openGamesOf(page, "Ada");
  }
  check("NG-Del.6", "the admin sees a button for each game and one for the player", (await deleteButtons(first)) === 3,
    await deleteButtons(first));
  const [date, number] = (await rowsOf(first, "#games"))[0];
  await shot(first, "9-admin-history");
  await first.click("#games tr:first-child .delete");
  await first.waitForSelector("#question[open]");
  const question = await textOf(first, "#question");
  check("NG-Del.3", "the question names the game and says that it cannot be undone",
    ["Delete this game?", date, number, "Given up", "This cannot be undone."].every((part) => question.includes(part)), question);
  check("NG-Del.3", "Cancel is selected first", await first.evaluate(() => document.activeElement.id === "question-cancel"));
  await shot(first, "10-question");
  await first.keyboard.press("Enter");
  await wait(300);
  check("NG-Del.3", "after Cancel both games are still there", (await rowsOf(first, "#games")).length === 2
    && !(await visible(first, "#question")));

  const deleteFirstGame = async (page) => {
    await page.click("#games tr:first-child .delete");
    await page.waitForSelector("#question[open]");
    await page.click("#question-delete");
    await wait(400);
    return (await rowsOf(page, "#games")).map((r) => r[2]).join();
  };
  const left = await deleteFirstGame(first);
  check("NG-Del.1, NG-Del.4", "one game is deleted and the other stays", left === "Won", left);
  const leftInSecond = await deleteFirstGame(second);
  check("NG-Del.8", "deleting the same game in a second window shows the current list, without an error",
    leftInSecond === "Won" && !(await visible(second, "#problem")), leftInSecond);

  await first.click("#turkish");
  await first.click("#delete-player");
  await first.waitForSelector("#question[open]");
  const turkish = await textOf(first, "#question");
  check("NG-Del.3, NG-Lang.2", "the question about a player is in Turkish too",
    ["Ada ve kayıtlı tüm oyunları (1) silinsin mi?", "Bu işlem geri alınamaz.", "Sil", "Vazgeç"].every((part) => turkish.includes(part)), turkish);
  await shot(first, "11-question-turkish");
  await first.click("#question-delete");
  await first.waitForSelector("#players:not([hidden])");
  const playersLeft = (await rowsOf(first, "#player-list")).map((r) => r[0]).join();
  check("NG-Del.2", "after deleting Ada, only Grace is in the list", playersLeft === "Grace", playersLeft);
  await first.click("#english");

  await first.click("#players-back");
  await type(first, "#name", "Grace");
  await first.click("#my-history");
  await first.waitForSelector("#history:not([hidden])");
  check("NG-Del.6", "\"My history\" has no button to delete, even for a signed-in admin", (await deleteButtons(first)) === 0);
  await first.click("#history-back");
  await start(first, "Grace", "60");
  await first.waitForSelector("#game:not([hidden])");
  check("NG-Del.5", "the deleted game is no longer the record", (await textOf(first, "#best-of-all")) === "No record yet",
    await textOf(first, "#best-of-all"));

  await second.setViewport({ width: 390, height: 760, deviceScaleFactor: 2 });
  await second.click("#history-back");
  await second.waitForSelector("#players:not([hidden])");
  const playersInSecond = (await rowsOf(second, "#player-list")).map((r) => r[0]).join();
  check("NG-Del.8", "Back loads the list of players again", playersInSecond === "Grace", playersInSecond);
  await openGamesOf(second, "Grace");
  check("Phone", "the admin's history fits a narrow screen", await second.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    await second.evaluate(() => document.documentElement.scrollWidth));
  await shot(second, "12-admin-phone");
  await second.click("#history-back");
  await second.waitForSelector("#players:not([hidden])");
  await second.click("#players .sign-out");
  await second.waitForSelector("#start:not([hidden])");
  await second.click("#to-admin");
  await wait(300);
  check("NG-Adm.7", "after signing out, the admin's pages ask for the password", await visible(second, "#sign-in"));

  check("NG-Lang.1", "every page has the language switch", withoutSwitch.length === 0, withoutSwitch.join());

  // Replies that arrive late, from review 1
  const slow = await newPlayerPage();
  await start(slow, "Zoe", "60");
  await slow.waitForSelector("#game:not([hidden])");
  await slow.keyboard.type("12");
  await delayReply(slow, "/give-up", 2, 1500);
  await slow.evaluate(() => { for (let i = 0; i < 2; i++) document.getElementById("give-up").click(); });
  await slow.waitForSelector("#ending:not([hidden])");
  await slow.click("#play-again");
  await start(slow, "Zoe", "60");
  await slow.waitForSelector("#guess-form:not([hidden])");
  check("NG-Gue.10", "a new game does not start with the digits of the last one",
    (now = await places(slow)) === "_ _ _ _, 1", now);
  await wait(1800);
  check("NG-Mul.1", "a late reply does not end the next game", (await visible(slow, "#guess-form"))
    && !(await visible(slow, "#ending")));

  const slow2 = await newPlayerPage();
  await start(slow2, "Zoe", "60");
  await slow2.waitForSelector("#game:not([hidden])");
  await delayReply(slow2, "/guesses", 1, 1500);
  await guess(slow2, "1234");
  await slow2.click("#give-up");
  await slow2.waitForSelector("#ending:not([hidden])");
  await slow2.click("#play-again");
  await start(slow2, "Zoe", "60");
  await slow2.waitForSelector("#guess-form:not([hidden])");
  await guess(slow2, "5678");
  await wait(1800);
  const guesses = (await turns(slow2)).map((t) => t[1]).join();
  check("NG-Gue.5", "a late reply does not add a guess to the next game", guesses === "5678", guesses);

  const boss = await newPlayerPage();
  await signIn(boss, "second-secret");
  await openGamesOf(boss, "Zoe");
  await delayReply(boss, "/api/admin/players", 1, 1000);
  await boss.click("#history-back");
  await boss.click("#history .sign-out");
  await boss.waitForSelector("#start:not([hidden])");
  await wait(1200);
  check("NG-Adm.7", "a late list of players does not open after signing out", await visible(boss, "#start"));

  // Replies that are lost or arrive late, from review 2. Each part has its own browser, so they run together.
  const zoe = async (seconds) => {
    const page = await newPlayerPage();
    await start(page, "Zoe", seconds);
    await page.waitForSelector("#game:not([hidden])");
    return page;
  };
  await Promise.all([
    async () => {
      const page = await zoe("600");
      await loseReply(page, "/guesses");
      await guess(page, "1234");
      check("NG-Gue.5", "after a lost reply, the page says so and keeps the digits",
        (await textOf(page, "#problem")).startsWith("The game program does not answer") && (await places(page)) === "1 2 3 4, 1",
        await places(page));
      await page.click("#guess-form [type=submit]");
      await wait(300);
      const seen = (await turns(page)).map((t) => t[1]).join();
      check("NG-Gue.5", "sending the guess again shows its answer, and it is still one try", seen === "1234", seen);
      check("NG-Gue.10", "the places are then empty, without a message", (await places(page)) === "_ _ _ _, 1"
        && !(await visible(page, "#problem")), await places(page));
    },
    async () => {
      const page = await newPlayerPage();
      await delayReply(page, "/api/games", 1, 800);
      await start(page, "Zoe", "600");
      await page.click("#to-admin");
      await page.waitForSelector("#sign-in:not([hidden])");
      await wait(1000);
      check("NG-Start.1", "a game that starts late does not open on another page", await visible(page, "#sign-in"));
    },
    async () => {
      const page = await zoe("600");
      await delayReply(page, "/guesses", 1, 800);
      await guess(page, "1123");
      await page.click("#give-up");
      await page.waitForSelector("#ending:not([hidden])");
      await wait(1000);
      check("NG-End.3", "a late message about a guess does not appear above the ending", !(await visible(page, "#problem")),
        await textOf(page, "#problem"));
    },
    async () => {
      const page = await newPlayerPage();
      await signIn(page, "second-secret");
      await delayReply(page, "/sign-out", 1, 1200);
      await page.click("#players .sign-out");
      await page.click("#players-back");
      await start(page, "Zoe", "600");
      await page.waitForSelector("#game:not([hidden])");
      await wait(1400);
      check("NG-Adm.7", "a late sign-out does not close a game that was started meanwhile", await visible(page, "#game"));
      const list = await textOf(page, "#player-list");
      check("NG-Adm.7", "but it removes the list of players", list === "", list);
    },
    async () => {
      const page = await newPlayerPage();
      await start(page, "Tom", "60");
      await page.waitForSelector("#game:not([hidden])");
      await page.click("#give-up");
      await page.waitForSelector("#ending:not([hidden])");
      await page.click("#play-again");
      await signIn(page, "second-secret");
      await openGamesOf(page, "Tom");
      await delayReply(page, "/api/admin/players", 2, 1200); // the first one deletes, the second one loads the list
      await page.click("#delete-player");
      await page.click("#question-delete");
      await wait(200);
      await page.click("#history-back");
      await page.waitForSelector("#players:not([hidden])");
      await page.click("#players-back");
      await type(page, "#name", "Nobody");
      await page.click("#my-history");
      await page.waitForSelector("#history:not([hidden])");
      await wait(1400);
      check("NG-Del.2", "a late reply after deleting does not close another page", await visible(page, "#history"));
    },
  ].map((part) => part()));

  // The number of digits, version 4. Each part has its own browser, so they run together.
  const partsAboutPlaying = [
    async () => {
      const page = await newPlayerPage();
      let seen;
      await chooseDigits(page, 2);
      await start(page, "Kim", "600");
      await page.waitForSelector("#game:not([hidden])");
      check("NG-Start.7, NG-Gue.6", "a game with 2 digits has two places, and nothing to change their number",
        (seen = await places(page)) === "_ _, 1" && (await chosenDigits(page)) === "", seen);
      check("NG-Rec.1, NG-Rec.4", "the records at the top are those with 2 digits",
        (await textOf(page, "#records-title")) === "Records with 2 digits"
          && (await textOf(page, "#best-of-all")) === "No record yet", await textOf(page, "#records-title"));
      await page.keyboard.type("5");
      await page.keyboard.press("Enter");
      await wait(200);
      check("NG-Gue.2, NG-Gue.10", "a guess with one digit is explained with the number 2, and the digit stays",
        (await textOf(page, "#problem")) === "Enter exactly 2 digits." && (seen = await places(page)) === "5 _, 2",
        (await textOf(page, "#problem")) + " " + seen);
      await page.click("#turkish");
      check("NG-Lang.2, NG-Lang.3", "in Turkish, the message, the title and the places have the same number of digits",
        (await textOf(page, "#problem")) === "Tam olarak 2 rakam girin."
          && (await textOf(page, "#records-title")) === "2 rakamlı oyunların rekorları"
          && (await places(page)) === "5 _, 2", await textOf(page, "#problem"));
      await page.click("#english");
      await page.keyboard.type("5");
      await page.keyboard.press("ArrowRight");
      check("NG-Gue.9, NG-Gue.12", "the second place is the last one", (seen = await places(page)) === "5 5, 2", seen);
      await page.keyboard.press("Enter");
      await wait(200);
      check("NG-Gue.2", "a repeated digit is explained without a number",
        (await textOf(page, "#problem")) === "All digits must be different.", await textOf(page, "#problem"));
      await choose(page, 1);
      await paste(page, "5174");
      check("NG-Gue.13", "of a pasted number, only two digits fit", (seen = await places(page)) === "5 1, 2", seen);
      await shot(page, "15-two-digits");
      await solve(page);
      seen = await textOf(page, "#ending-text");
      check("NG-End.1", "a win with 2 digits", /^You found \d\d in \d+ tr(y|ies) and \d+:\d\d\.$/.test(seen), seen);
      check("NG-End.2", "the first win with 2 digits is the best one with 2 digits", await visible(page, "#best-so-far")
        && (await textOf(page, "#best-so-far")) === "This is your best game with 2 digits so far!",
        await textOf(page, "#best-so-far"));
      const record = await textOf(page, "#your-best");
      await page.click("#play-again");
      check("NG-Start.8", "for the next game, 2 digits are still chosen", (seen = await chosenDigits(page)) === "2", seen);
      await start(page, "Kim", "600");
      await page.waitForSelector("#guess-form:not([hidden])");
      check("NG-Start.8, NG-Rec.4", "the next game has two empty places again and shows the record with 2 digits",
        (seen = await places(page)) === "_ _, 1" && record !== "No record yet"
          && (await textOf(page, "#your-best")) === record, seen);
      await page.click("#give-up");
      await page.waitForSelector("#ending:not([hidden])");
      await page.click("#play-again");
      await chooseDigits(page, 4);
      await start(page, "Kim", "600");
      await page.waitForSelector("#guess-form:not([hidden])");
      check("NG-Rec.4", "the win with 2 digits is not a record with 4 digits",
        (await textOf(page, "#records-title")) === "Records with 4 digits"
          && (await textOf(page, "#your-best")) === "No record yet", await textOf(page, "#your-best"));
      await page.click("#give-up");
      await page.waitForSelector("#ending:not([hidden])");
      await page.click("#history-after");
      await page.waitForSelector("#history:not([hidden])");
      const bestGames = [["2 digits", record], ["3 digits", "No record yet"], ["4 digits", "No record yet"],
        ["5 digits", "No record yet"]].join("; ");
      check("NG-His.6, NG-His.7, NG-His.8", "the history shows the same best game as the top of the game screen",
        (seen = (await rowsOf(page, "#best-games")).join("; ")) === bestGames, seen);
      check("NG-His.6", "the best games are above the list of games", await page.evaluate(() =>
        document.querySelector("#best-games").getBoundingClientRect().bottom
          < document.querySelector("#games-table").getBoundingClientRect().top));
      await shot(page, "30-best-games");
      await page.click("#turkish");
      check("NG-Lang.2", "the best games are in Turkish too", (seen = (await rowsOf(page, "#best-games")).join("; "))
        .startsWith("2 rakam,") && seen.includes("4 rakam,Henüz rekor yok") && seen.includes(" deneme, "), seen);
      await page.click("#english");
      await page.click("#history-back");
      await signIn(page, "second-secret");
      await openGamesOf(page, "Kim");
      check("NG-His.9", "the admin sees the same best games", (seen = (await rowsOf(page, "#best-games")).join("; "))
        === bestGames, seen);
      const wonGame = (await rowsOf(page, "#games")).findIndex((row) => row[2] === "Won");
      await (await page.$$("#games .delete"))[wonGame].click();
      await page.click("#question-delete");
      await wait(400);
      check("NG-His.9, NG-Del.5", "after the only won game is deleted, no best game is left, but the other games are",
        (seen = (await rowsOf(page, "#best-games")).map((row) => row[1]).join()) === Array(4).fill("No record yet").join()
          && (await rowsOf(page, "#games")).length > 0, seen);
      await page.click("#history .sign-out");
      await page.waitForSelector("#start:not([hidden])");
      await type(page, "#name", "Nobody");
      await page.click("#my-history");
      await page.waitForSelector("#history:not([hidden])");
      check("NG-His.7", "a player without games sees only that there are no games", (await visible(page, "#no-games"))
        && !(await visible(page, "#best-games")) && !(await visible(page, "#games-table")));
      await page.goto(ADDRESS);
      await page.waitForSelector("#start:not([hidden])");
      await chooseDigits(page, 5);
      await page.reload();
      await page.waitForSelector("#start:not([hidden])");
      check("NG-Start.7", "when the page is opened again, 4 digits are chosen",
        (seen = await chosenDigits(page)) === "4", seen);
      await chooseDigits(page, 5);
      await page.goto(ADDRESS + "en.json"); // Any other address. With Back, Chrome may restore what was chosen.
      await page.goBack();
      await page.waitForSelector("#start:not([hidden])");
      check("NG-Start.7", "also when the player comes back with the browser's Back button",
        (seen = await chosenDigits(page)) === "4", seen);
    },
    async () => {
      const page = await newPlayerPage();
      let seen;
      await page.setViewport({ width: 360, height: 740, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && innerWidth === 360);
      /** True if these parts are next to each other, completely on the screen, and as wide as with 4 digits. */
      const nextToEachOther = (selector) => page.$$eval(selector, (all) => {
        const boxes = all.filter((e) => e.offsetParent !== null).map((e) => e.getBoundingClientRect());
        return boxes.length === 5 && boxes.every((box, i) => box.left >= 0 && box.right <= innerWidth && box.width === 52
          && box.top === boxes[0].top && (i === 0 || box.left > boxes[i - 1].right));
      });
      await page.click("#turkish");
      check("Phone, NG-Start.7", "the choice fits a narrow screen in Turkish", await fits());
      await shot(page, "16-start-phone");
      await page.click("#english");
      await chooseDigits(page, 5);
      await start(page, "Lea", "600");
      await page.waitForSelector("#game:not([hidden])");
      check("NG-Gue.6", "a game with 5 digits has five places", (seen = await places(page)) === "_ _ _ _ _, 1", seen);
      check("NG-Gue.14", "five places are next to each other on a screen that is 360 pixels wide",
        (await nextToEachOther(".place")) && (await fits()));
      await page.keyboard.type("51740");
      check("NG-Gue.9", "five digits can be typed one after the other", (seen = await places(page)) === "5 1 7 4 0, 5", seen);
      await shot(page, "17-five-digits-phone");
      await page.keyboard.press("Enter");
      await wait(200);
      if (await visible(page, "#guess-form")) { // The first guess wins in one game of 27,216.
        check("NG-Gue.5, NG-Gue.10", "the guess is in the list, and the five places are empty",
          (await turns(page))[0][1] === "51740" && (seen = await places(page)) === "_ _ _ _ _, 1", seen);
      }
      await solve(page);
      await wait(900); // The digits jump first.
      check("NG-End.2", "the first win with 5 digits is the best one with 5 digits",
        (await textOf(page, "#best-so-far")) === "This is your best game with 5 digits so far!",
        await textOf(page, "#best-so-far"));
      check("NG-Gue.14", "the five digits of the number fit the same screen",
        (await nextToEachOther("#secret span")) && (await fits()));
      await shot(page, "18-five-digits-won-phone");
    },
    async () => {
      const page = await newPlayerPage();
      let seen;
      await chooseDigits(page, 5);
      await start(page, "Max", "600");
      await page.waitForSelector("#game:not([hidden])");
      await page.keyboard.type("517");
      await page.click("#give-up");
      await page.waitForSelector("#ending:not([hidden])");
      await page.click("#play-again");
      await chooseDigits(page, 3);
      await delayReply(page, "/api/games", 1, 600);
      await page.click("#start-form [type=submit]");
      await chooseDigits(page, 2);
      await page.waitForSelector("#game:not([hidden])");
      check("NG-Start.7, NG-Gue.6", "after 5 digits, a game with 3 has three empty places, also if the choice changes too late",
        (seen = await places(page)) === "_ _ _, 1", seen);
      await solve(page);
      check("NG-End.2, NG-Rec.4", "it can be won, and it is a record with 3 digits",
        (await textOf(page, "#best-so-far")) === "This is your best game with 3 digits so far!"
          && (await textOf(page, "#best-of-all")).startsWith("Max, "), await textOf(page, "#best-of-all"));
    },
  ];

  // The time limit without an upper bound, version 5
  /** Lets the page's own clock jump ahead. The program's clock goes on as usual. */
  const jumpAhead = (page, seconds) => page.evaluate((millis) => {
    const realNow = performance.now.bind(performance);
    performance.now = () => realNow() + millis;
  }, seconds * 1000);
  /** Counts the requests of the page from now on. The returned function gives the count. */
  const countRequests = (page) => {
    let count = 0;
    page.on("request", () => count++);
    return () => count;
  };
  partsAboutPlaying.push(
    async () => {
      const page = await newPlayerPage();
      let seen;
      check("NG-Start.12", "the page says what 0 means", (seen = await textOf(page, "#limit-note"))
        === "10 or more. 0 means no time limit.", seen);
      await start(page, "Pia", "0");
      await page.waitForSelector("#game:not([hidden])");
      const requests = countRequests(page);
      await wait(1500);
      check("NG-Start.10", "without a time limit, the page does not ask whether the time has passed", requests() === 0, requests());
      check("NG-Time.7", "without a time limit, the clock runs", /^0:0[1-9]$/.test(seen = await textOf(page, "#clock")), seen);
      const shown = [];
      let ahead = 1;
      for (const total of [3599, 3600, 7540, 1000000]) {
        await jumpAhead(page, total - ahead);
        ahead = total;
        await wait(400);
        shown.push(await textOf(page, "#clock"));
      }
      // The clock runs on between two looks, so a few seconds more are right too.
      const expected = [/^59:59$|^1:00:0\d$/, /^1:00:0\d$/, /^2:05:4\d$/, /^277:46:4\d$/];
      check("NG-Time.6", "from one hour on, the clock shows hours", shown.every((time, i) => expected[i].test(time)), shown.join());
      await guess(page, "1234");
      check("NG-Start.10", "the game goes on with the next guess", (await turns(page)).length === 1
        && (await visible(page, "#guess-form")), (await turns(page)).join());
    },
    async () => {
      const page = await newPlayerPage();
      // The texts for exact times, as the program would send them for saved games.
      await page.evaluate(() => {
        window.fetch = async () => Response.json({ player: "Pia", best: [], games: [74, 3599, 3600, 7540, 1000000].map((seconds) =>
          ({ id: "x", date: "2026-12-31", secret: "5174", result: "WON", tries: 5, totalMillis: seconds * 1000 + 999 })) });
      });
      await page.click("#my-history");
      await page.waitForSelector("#history:not([hidden])");
      const seen = (await rowsOf(page, "#games")).map((row) => row[4]).join();
      check("NG-Time.6", "times are shown as in the table of the spec", seen === "1:14,59:59,1:00:00,2:05:40,277:46:40", seen);
    },
    async () => {
      const page = await newPlayerPage();
      let seen;
      for (const limit of ["1000000", "9".repeat(400)]) {
        await start(page, "Pia", limit);
        await page.waitForSelector("#guess-form:not([hidden])");
        check("NG-Start.4", `all ${limit.length} digits of a time limit can be entered`,
          (seen = await page.$eval("#time-limit", (e) => e.value)) === limit, seen);
        const requests = countRequests(page);
        await wait(600);
        await guess(page, "1234");
        check("NG-Start.4, NG-Start.11", `a time limit with ${limit.length} digits works, and nothing goes wrong`,
          (seen = (await turns(page)).length) === 1 && requests() === 1 && !(await visible(page, "#problem")),
          `${seen} turns, ${requests()} requests`);
        await page.click("#give-up");
        await page.waitForSelector("#ending:not([hidden])");
        await page.click("#play-again");
      }
      for (const limit of ["-1", "1", "9", "10.5", ""]) {
        await type(page, "#time-limit", "10");
        await start(page, "Pia", limit);
        await wait(200);
        check("NG-Start.5", `the time limit "${limit}" is refused`, (await visible(page, "#start"))
          && (await textOf(page, "#problem")).startsWith("Enter 0 for no time limit"), await textOf(page, "#problem"));
      }
    },
  );

  // Crossing out digits, version 5
  /** The digits 0 to 9 that a person can see. X stands for a crossed one, for example "X 1 2 3 4 5 6 7 8 9". */
  const crosses = (page) => page.$$eval("#crosses button", (all) => all.filter((e) => e.offsetParent !== null)
    .map((e) => (e.getAttribute("aria-pressed") === "true" ? "X" : e.textContent)).join(" "));
  const crossOut = async (page, digits) => {
    for (const digit of digits) await (await page.$$("#crosses button"))[digit].click();
  };
  const NO_CROSS = "0 1 2 3 4 5 6 7 8 9";
  partsAboutPlaying.push(
    async () => {
      const page = await newPlayerPage();
      let seen;
      await start(page, "Rob", "0");
      await page.waitForSelector("#game:not([hidden])");
      const requests = countRequests(page);
      check("NG-Cross.1, NG-Cross.3", "a new game shows the digits 0 to 9 without a cross", (seen = await crosses(page)) === NO_CROSS, seen);
      check("NG-Cross.1", "they are below the places and above the list of guesses", await page.evaluate(() => {
        const [places, digits, list] = [".places", "#crosses", "#turns"].map((e) => document.querySelector(e).getBoundingClientRect());
        return places.bottom < digits.top && digits.bottom < list.top;
      }));
      await crossOut(page, [6, 8, 9, 0]);
      check("NG-Cross.2", "the chosen digits are crossed out", (seen = await crosses(page)) === "X 1 2 3 4 5 X 7 X X", seen);
      seen = await page.$$eval("#crosses button", (all) => all.map((e) =>
        [e.textContent, getComputedStyle(e).backgroundImage.split("linear-gradient").length - 1].join(":")).join());
      check("NG-Cross.2, NG-Cross.7", "the X has two lines, and the digit is still there",
        seen === "0:2,1:0,2:0,3:0,4:0,5:0,6:2,7:0,8:2,9:2", seen);
      const farthest = await page.$eval("#crosses [aria-pressed=true]", (e) => // How far a line reaches from its middle
        Math.max(...[...getComputedStyle(e).backgroundImage.matchAll(/([\d.]+)px/g)].map((found) => Number(found[1]))));
      check("NG-Cross.7", "the lines of the X are thin, so the digit can be read", farthest > 0 && farthest <= 1.5, farthest);
      await shot(page, "31-crosses");
      await crossOut(page, [6]);
      check("NG-Cross.2", "chosen again, a digit loses its cross", (seen = await crosses(page)) === "X 1 2 3 4 5 6 7 X X", seen);
      await choose(page, 3);
      await crossOut(page, [6]);
      check("NG-Cross.6", "crossing out a digit enters nothing, and the third place is still chosen",
        (seen = await places(page)) === "_ _ _ _, 3" && (await marked(page)) === "3", seen);
      await page.keyboard.type("7");
      check("NG-Cross.6", "the next digit goes into the third place", (seen = await places(page)) === "_ _ 7 _, 4", seen);
      check("NG-Cross.5", "crossing out digits sends nothing to the program", requests() === 0, requests());
      await page.keyboard.press("Enter");
      await wait(200);
      check("NG-Cross.3", "the crosses stay after an invalid guess", (await visible(page, "#problem"))
        && (seen = await crosses(page)) === "X 1 2 3 4 5 X 7 X X", seen);
      await guess(page, "8123");
      check("NG-Cross.4", "a guess with a crossed digit is valid, and the crosses stay", (await turns(page)).length === 1
        && !(await visible(page, "#problem")) && (seen = await crosses(page)) === "X 1 2 3 4 5 X 7 X X", seen);
      await page.click("#turkish");
      check("NG-Cross.3, NG-Lang.2", "the crosses stay when the language is switched, and the note is in Turkish",
        (seen = await crosses(page)) === "X 1 2 3 4 5 X 7 X X"
          && (await textOf(page, "#crosses-label")) === "Not olarak rakamların üzerini çizin:", seen);
      await page.click("#english");

      // Only with the keyboard
      await choose(page, 4);
      const focused = () => page.evaluate(() => (document.activeElement.closest("#crosses") ? document.activeElement.textContent : "-"));
      for (let i = 0; i < 6 && (await focused()) !== "0"; i++) await page.keyboard.press("Tab");
      await page.keyboard.press("Tab");
      const before = requests();
      await page.keyboard.press("Space");
      seen = (await focused()) + " " + await crosses(page);
      await page.keyboard.press("Tab");
      await page.keyboard.press("Enter");
      await wait(200);
      check("NG-Cross.7", "the keyboard crosses out digits, and Enter then sends no guess", requests() === before
        && seen === "1 X X 2 3 4 5 X 7 X X" && (seen = await crosses(page)) === "X X X 3 4 5 X 7 X X", seen);
      await page.keyboard.type("5");
      check("NG-Cross.6", "a digit that is typed then goes into the chosen place", (seen = await places(page)) === "_ _ _ 5, 1", seen);
      check("NG-Cross.7", "a screen reader hears what the digits are for", await page.$eval("#crosses", (e) =>
        e.getAttribute("role") === "group" && document.getElementById(e.getAttribute("aria-labelledby")).textContent
          === "Cross out digits as a note:"));

      await page.click("#give-up");
      await page.waitForSelector("#ending:not([hidden])");
      check("NG-Cross.1", "after the game the digits are no longer shown", (seen = await crosses(page)) === "", seen);
      await page.click("#play-again");
      await start(page, "Rob", "0");
      await page.waitForSelector("#guess-form:not([hidden])");
      check("NG-Cross.3", "the next game has no crosses", (seen = await crosses(page)) === NO_CROSS, seen);

      // From the first place to the digits, only with the keyboard (review 5)
      for (let i = 0; i < 12 && (await focused()) !== "6"; i++) await page.keyboard.press("Tab");
      await page.keyboard.press("Space");
      await page.keyboard.type("7");
      check("NG-Cross.6, NG-Cross.7", "with the keyboard too, the first place stays chosen while a digit is crossed out",
        (seen = `${await places(page)} ${await crosses(page)}`) === "7 _ _ _, 2 0 1 2 3 4 5 X 7 8 9", seen);
      await page.keyboard.press("Tab");
      await page.keyboard.down("Shift");
      await page.keyboard.press("Tab");
      await page.keyboard.up("Shift");
      check("NG-Gue.12", "back from the buttons, the Tab key comes to the chosen place", (seen = await places(page)) === "7 _ _ _, 2", seen);
    },
    async () => {
      // Two quick taps or clicks on the same point of the screen, while a message disappears (review 5)
      const page = await newPlayerPage();
      const cases = [["phone", "english", 0.85, 0.5], ["phone", "turkish", 0.95, 0.5], ["computer", "english", 0.5, 0.85]];
      for (const [device, language, fromLeft, fromTop] of cases) {
        const phone = device === "phone";
        await page.setViewport(phone ? { width: 360, height: 740, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
          : { width: 900, height: 760, deviceScaleFactor: 2 });
        await page.click("#" + language);
        await start(page, "Rob", "0");
        await page.waitForSelector("#game:not([hidden])");
        await choose(page, 1);
        await page.keyboard.type("5");
        await page.click("#guess-form [type=submit]");
        await page.waitForSelector("#problem:not([hidden])");
        if (device === "phone") await shot(page, `36-message-phone-${language}`);
        const [x, y] = await page.$eval("#ask", (e, left, top) => {
          const { x, y, width, height } = e.getBoundingClientRect();
          return [x + width * left, y + height * top];
        }, fromLeft, fromTop);
        for (let i = 0; i < 2; i++) {
          await (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
          await wait(150);
        }
        await wait(200);
        const seen = `${await visible(page, "#guess-form")} ${(await turns(page)).length} ${await crosses(page)}`;
        check("NG-Hint.7, NG-End.3", `two quick taps on the question do nothing else, ${device}, ${language}`,
          seen === "true 1 " + NO_CROSS, seen);
        if (await visible(page, "#guess-form")) await page.click("#give-up");
        await page.waitForSelector("#ending:not([hidden])");
        await page.click("#play-again");
      }
    },
    async () => {
      const page = await newPlayerPage();
      let seen;
      await page.setViewport({ width: 360, height: 740, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await chooseDigits(page, 5);
      await start(page, "Rob", "0");
      await page.waitForSelector("#game:not([hidden])");
      await (await page.$$("#crosses button"))[7].tap();
      check("NG-Cross.2, NG-Cross.6", "on a phone, touching a digit crosses it out, and the place stays chosen",
        (await crosses(page)) === "0 1 2 3 4 5 6 X 8 9" && (seen = await places(page)) === "_ _ _ _ _, 1", seen);
      const boxes = await page.$$eval("#crosses button", (all) => all.map((e) => {
        const { left, right, top, width, height } = e.getBoundingClientRect();
        return { row: top, right: left >= 0 && right <= innerWidth, large: width >= 44 && height >= 44 };
      }));
      check("NG-Cross.7", "on a phone, the digits are in two rows, large enough and completely on the screen",
        new Set(boxes.map((box) => box.row)).size === 2 && boxes.every((box) => box.right && box.large), JSON.stringify(boxes));
      await shot(page, "32-crosses-phone");
    },
  );

  // Asking about one digit, version 5
  const ask = async (page, place, digit) => {
    await choose(page, place);
    await page.keyboard.type(String(digit));
    await page.click("#ask");
    await wait(200);
  };
  partsAboutPlaying.push(
    async () => {
      const page = await newPlayerPage();
      let seen;
      await start(page, "Tess", "0");
      await page.waitForSelector("#game:not([hidden])");
      const buttonRows = () => page.$$eval("#guess-form button", (all) =>
        new Set(all.map((e) => Math.round(e.getBoundingClientRect().top))).size);
      const rows = [await buttonRows()];
      await page.click("#turkish");
      rows.push(await buttonRows());
      await page.click("#english");
      check("NG-Hint.1", "on a computer, the three buttons are in one row, in both languages", rows.join() === "1,1", rows.join());
      check("NG-Hint.1", "Guess comes first, and Give up last", (seen = await page.$$eval("#guess-form button", (all) =>
        all.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left).map((e) => e.textContent).join()))
        === "Guess,Ask about one digit,Give up", seen);
      await crossOut(page, [7]);
      await ask(page, 3, 7);
      const answers = [(await turns(page))[0]?.[2]];
      check("NG-Hint.1, NG-Hint.6", "a question about the third place is answered with true or false, and is in the list",
        (seen = (await turns(page)).join("; ")) === `1,_ _ 7 _,${answers[0]}` && ["true", "false"].includes(answers[0]), seen);
      check("NG-Hint.6", "after the hint, the places are empty and the first one is chosen",
        (seen = await places(page)) === "_ _ _ _, 1" && !(await visible(page, "#problem")), seen);
      check("NG-Cross.3, NG-Cross.4", "the crosses stay after a question, and a crossed digit can be in it",
        (seen = await crosses(page)) === "0 1 2 3 4 5 6 X 8 9", seen);
      for (const digit of [1, 2, 3]) {
        await ask(page, 1, digit);
        answers.push((await turns(page)).at(-1)[2]);
      }
      check("NG-Cross.4", "a hint crosses out no digit", answers.includes("false")
        && (seen = await crosses(page)) === "0 1 2 3 4 5 6 X 8 9", seen);

      const askedSoFar = (await turns(page)).length;
      const problems = [];
      await page.click("#ask");
      await wait(200);
      problems.push(await textOf(page, "#problem"));
      await ask(page, 3, 7);
      problems.push(await textOf(page, "#problem"));
      check("NG-Hint.6", "after a refused question, the digit stays and the first empty place is chosen",
        (seen = await places(page)) === "_ _ 7 _, 1", seen);
      await ask(page, 1, 5);
      problems.push(await textOf(page, "#problem"));
      seen = await places(page);
      check("NG-Hint.6", "two digits stay too", seen === "5 _ 7 _, 2", seen);
      await choose(page, 3);
      await page.keyboard.press("Delete");
      await ask(page, 1, 0);
      problems.push(await textOf(page, "#problem"));
      check("NG-Hint.5", "each refused question is explained, and none counts as a try", problems.join(" | ") === [
        "To ask, enter one digit and leave the other places empty.", "You have already asked this.",
        "To ask, enter one digit and leave the other places empty.", "The number cannot start with 0."].join(" | ")
        && (await turns(page)).length === askedSoFar, problems.join(" | "));
      check("NG-Cross.3", "the crosses stay after a refused question", (seen = await crosses(page)) === "0 1 2 3 4 5 6 X 8 9", seen);

      await choose(page, 1);
      await page.keyboard.type("6");
      await choose(page, 1);
      await page.keyboard.press("Enter");
      await wait(200);
      check("NG-Hint.10", "the Enter key sends a guess, so one digit is not a question", (await turns(page)).length === askedSoFar
        && (seen = await textOf(page, "#problem")) === "Enter exactly 4 digits.", seen);
      await guess(page, "9876");
      await page.click("#turkish");
      const inTurkishNow = (answer) => ({ true: "doğru", false: "yanlış" })[answer];
      check("NG-Lang.2", "the answers true and false change with the language, but not the answer to a guess",
        (seen = (await turns(page)).map((turn) => turn[2]).join()) === [...answers.map(inTurkishNow), (await turns(page)).at(-1)[2]].join()
          && /^[0-9+ -]+$/.test((await turns(page)).at(-1)[2]), seen);
      await shot(page, "33-hints-turkish");
      await page.click("#english");
      await shot(page, "34-hints");

      await page.click("#give-up");
      await page.waitForSelector("#ending:not([hidden])");
      seen = await textOf(page, "#ending-text");
      const secret = /\d{4}/.exec(seen)[0];
      check("NG-Hint.4", "4 hints and 1 guess are 5 tries", seen.endsWith("You made 5 tries."), seen);
      const right = [secret[2] === "7", secret[0] === "1", secret[0] === "2", secret[0] === "3"].join();
      check("NG-Hint.2", "all answers were right", answers.join() === right, `${secret}: ${answers}`);
      await page.click("#history-after");
      await page.waitForSelector("#history:not([hidden])");
      await page.click("#games button");
      await page.waitForSelector("#details:not([hidden])");
      seen = (await rowsOf(page, "#details-turns"));
      check("NG-Hint.9, NG-His.4", "the details show the hints and the guess in their order, with their times",
        seen.length === 5 && seen[0].slice(0, 3).join() === `1,_ _ 7 _,${answers[0]}` && seen[4][1] === "9876"
          && seen.every((row) => /^\d+:\d\d$/.test(row[3])), seen.join("; "));
      await shot(page, "35-hints-in-the-details");
      await page.click("#turkish");
      check("NG-Lang.2", "the hints in the details are in Turkish too", (seen = (await rowsOf(page, "#details-turns"))
        .slice(0, 4).map((row) => row[2]).join()) === answers.map(inTurkishNow).join(), seen);
    },
    async () => {
      const page = await newPlayerPage();
      let seen;
      await start(page, "Tess", "0");
      await page.waitForSelector("#game:not([hidden])");
      await loseReply(page, "/questions");
      await ask(page, 2, 4);
      check("NG-Hint.6", "after a lost reply to a question, the digit stays", (await visible(page, "#problem"))
        && (seen = await places(page)) === "_ 4 _ _, 1", seen);
      await page.click("#ask");
      await wait(300);
      check("NG-Hint.5, NG-Gue.5", "asking again shows the lost answer, and it is still one try",
        (seen = (await turns(page)).map((turn) => turn[1]).join()) === "_ 4 _ _" && !(await visible(page, "#problem"))
          && (await places(page)) === "_ _ _ _, 1", seen);

      await delayReply(page, "/questions", 1, 700);
      await choose(page, 3);
      await page.keyboard.type("8");
      const requests = countRequests(page);
      await page.click("#ask");
      const waiting = await page.$$eval("#guess-form [type=submit], #ask", (all) => all.map((e) => e.disabled).join());
      await page.keyboard.press("Enter");
      await wait(100);
      check("NG-Hint.4", "while a question waits for its answer, nothing else can be sent", waiting === "true,true"
        && requests() === 1, `${waiting}, ${requests()} requests`);
      await wait(900);
      check("NG-Hint.4", "then the answer appears, and both buttons work again", (await turns(page)).length === 2
        && (await page.$$eval("#guess-form [type=submit], #ask", (all) => all.map((e) => e.disabled).join())) === "false,false");

      await delayReply(page, "/questions", 1, 700);
      await choose(page, 4);
      await page.keyboard.type("9");
      await page.click("#ask");
      await page.click("#give-up");
      await page.waitForSelector("#ending:not([hidden])");
      await page.click("#play-again");
      await start(page, "Tess", "0");
      await page.waitForSelector("#guess-form:not([hidden])");
      check("NG-Hint.1", "in the next game, a question can be asked at once", !(await page.$eval("#ask", (e) => e.disabled)));
      await wait(900);
      check("NG-Hint.6", "a late answer does not appear in the next game", (await turns(page)).length === 0
        && (await places(page)) === "_ _ _ _, 1", (await turns(page)).join("; "));
    },
    async () => {
      // A reply for the last game must not enable the buttons of the next one while that one waits (review rule: late replies).
      const page = await newPlayerPage();
      const sends = [["a guess", () => guess(page, "1234")], ["a question", () => ask(page, 1, 1)]];
      for (const [kind, send] of sends) {
        await start(page, "Tess", "0");
        await page.waitForSelector("#guess-form:not([hidden])");
        await page.evaluate(() => {
          const realFetch = window.fetch;
          let count = 0;
          window.fetch = async (address, options) => {
            const response = await realFetch(address, options);
            if (/guesses|questions/.test(address)) await new Promise((done) => setTimeout(done, [1200, 2500][count++] ?? 0));
            return response;
          };
        });
        await send();
        await page.click("#give-up");
        await page.waitForSelector("#ending:not([hidden])");
        await page.click("#play-again");
        await start(page, "Tess", "0");
        await page.waitForSelector("#guess-form:not([hidden])");
        await send();
        await wait(1300); // The first reply has arrived, the second one has not.
        const waiting = await page.$$eval("#guess-form [type=submit], #ask", (all) => all.map((e) => e.disabled).join());
        check("NG-Hint.4, NG-Gue.5", `a late reply to ${kind} enables no button of the next game`, waiting === "true,true"
          && (await turns(page)).length === 0, waiting);
        await page.waitForFunction(() => !document.querySelector("#ask").disabled);
        check("NG-Hint.4", `then the reply to ${kind} comes, and both buttons work`, (await turns(page)).length === 1
          && !(await page.$eval("#guess-form [type=submit]", (e) => e.disabled)));
        await page.click("#give-up");
        await page.waitForSelector("#ending:not([hidden])");
        await page.click("#play-again");
      }
    },
  );
  await Promise.all(partsAboutPlaying.map((part) => part()));

  // The page about the digits, version 4. Its parts run together with those of the next page.
  const digitsPage = "#about-the-digits";
  const partsAboutPages = [
    async () => {
      const page = await newPlayerPage();
      let seen;
      /** The buttons that open the page and that a person can see now. */
      const openers = () => page.$$eval("button", (all) =>
        all.filter((e) => e.offsetParent !== null && /About the digits/.test(e.textContent)).length);
      const facts = async () => JSON.stringify(await rowsOf(page, "#digit-facts"));
      await type(page, "#name", "Nora");
      await chooseDigits(page, 2);
      await type(page, "#time-limit", "90");
      check("NG-Info.1", "the start page has one button that opens the page", (await openers()) === 1, await openers());
      check("NG-Info.1", "the button is next to the choice", await page.evaluate(() => {
        const choice = document.querySelector("#start label:has([value='5'])").getBoundingClientRect();
        const opener = document.querySelector("#to-about-the-digits").getBoundingClientRect();
        return opener.left > choice.right && opener.top < choice.bottom && opener.bottom > choice.top;
      }));
      /** The numbers of digits that have another color than most of the others. */
      const colored = () => page.$$eval("#start fieldset label span", (all) => {
        const colors = all.map((e) => getComputedStyle(e).backgroundColor);
        return all.filter((e, i) => colors.filter((color) => color === colors[i]).length === 1).map((e) => e.textContent).join();
      });
      seen = await colored();
      await chooseDigits(page, 5);
      seen += " " + await colored();
      await chooseDigits(page, 2);
      check("NG-Start.7", "only the chosen number of digits has another color", seen === "2 5", seen);
      await page.click("#to-about-the-digits");
      check("NG-Info.1", "the page opens, and the start page is hidden",
        (await visible(page, digitsPage)) && !(await visible(page, "#start")));
      check("NG-Info.2, NG-Info.5", "it shows the numbers of the spec, written as in English", (seen = await facts())
        === '[["2","81","5.2"],["3","648","5.2"],["4","4,536","5.4"],["5","27,216","5.9"]]', seen);
      check("NG-Info.2", "the headings say what the numbers are", (seen = await page.$$eval(`${digitsPage} th`, (all) =>
        all.map((e) => e.textContent).join())) === "Digits,Possible numbers,Average tries", seen);
      check("NG-Info.3", "it says who found the averages, and how", (seen = await textOf(page, digitsPage))
        .includes("A computer program played many games to find these averages.")
          && seen.includes("guesses only numbers that are still possible."), seen);
      await shot(page, "19-about-the-digits");
      await page.click("#turkish");
      check("NG-Info.5, NG-Lang.1", "after the switch it is still open, and the numbers are written as in Turkish",
        (seen = await facts()) === '[["2","81","5,2"],["3","648","5,2"],["4","4.536","5,4"],["5","27.216","5,9"]]'
          && (await visible(page, digitsPage)), seen);
      await page.click("#english");
      await page.click("#digits-back");
      seen = [await page.$eval("#name", (e) => e.value), await chosenDigits(page),
        await page.$eval("#time-limit", (e) => e.value), await visible(page, "#start")].join();
      check("NG-Info.4", "after going back, the name, 2 digits and 90 seconds are still there", seen === "Nora,2,90,true", seen);
      await page.click("#start-form [type=submit]");
      await page.waitForSelector("#game:not([hidden])");
      check("NG-Info.1", "during a game, nothing opens the page", (await openers()) === 0, await openers());
    },
    async () => {
      const page = await newPlayerPage();
      await delayReply(page, "/api/games", 1, 600);
      await start(page, "Nora", "600");
      await page.click("#to-about-the-digits");
      await wait(900);
      check("NG-Info.1", "a game that starts late does not close the page",
        (await visible(page, digitsPage)) && !(await visible(page, "#game")));
    },
    async () => {
      const page = await newPlayerPage();
      await page.setViewport({ width: 360, height: 740, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && innerWidth === 360);
      for (const language of ["english", "turkish"]) {
        await page.click("#" + language);
        check("NG-Info.6", `the button on the start page fits a phone, ${language}`, await fits());
        await shot(page, "20-start-phone-" + language);
        await page.click("#to-about-the-digits");
        check("NG-Info.6", `the page fits a phone, ${language}`, await fits());
        await shot(page, "21-about-the-digits-phone-" + language);
        await page.click("#digits-back");
      }
    },
  ];

  // The page that explains how to play, version 4
  const howPage = "#how-to-play";
  const spec = readFileSync(resolve(here, "../../../../spec/spec.md"), "utf8");
  const tableOfTexts = spec.slice(spec.indexOf("| How to play | "), spec.indexOf("| Start game | "));
  const [inEnglish, inTurkish] = [0, 1].map((column) =>
    tableOfTexts.trim().split("\n").map((row) => row.slice(1, -1).split(" | ")[column].trim()));
  partsAboutPages.push(
    async () => {
      const page = await newPlayerPage();
      let seen;
      /** The buttons that open the page and that a person can see now. */
      const openers = () => page.$$eval("button", (all) =>
        all.filter((e) => e.offsetParent !== null && /How to play/.test(e.textContent)).length);
      /** The texts of the page in their order, without the two headings and the button that other pages have too. */
      const texts = () => page.$$eval(`${howPage} [data-text]`, (all) =>
        all.filter((e) => e.offsetParent !== null && !["guess", "answer", "back"].includes(e.dataset.text))
          .map((e) => e.textContent));
      const same = (one, other) => JSON.stringify(one) === JSON.stringify(other);
      await type(page, "#name", "Nora");
      await chooseDigits(page, 3);
      await type(page, "#time-limit", "120");
      check("NG-How.1", "the start page has one button that opens the page", (await openers()) === 1, await openers());
      check("NG-How.1, D39", "the button is directly after My history", await page.$eval("#my-history", (e) =>
        e.nextElementSibling.textContent === "How to play"));
      await page.setViewport({ width: 900, height: 300 });
      await page.$eval("#to-how-to-play", (e) => e.scrollIntoView());
      await page.click("#to-how-to-play");
      check("NG-How.1", "the page opens at its top, and the start page is hidden",
        (await visible(page, howPage)) && !(await visible(page, "#start")) && (await page.evaluate(() => scrollY)) === 0,
        await page.evaluate(() => scrollY));
      await page.setViewport({ width: 900, height: 760, deviceScaleFactor: 2 });
      check("NG-How.2, NG-How.3, NG-How.7", "it shows all texts of the spec in their order", inEnglish.length === 25
        && same(seen = await texts(), inEnglish), `${inEnglish.length} texts in the spec; ${seen}`);
      check("NG-How.4", "it shows the example with four guesses", (seen = JSON.stringify((await rowsOf(page, howPage))
        .map((row) => row.slice(0, 2).join(" ")))) === '["Guess Answer","6890 0","1234 +1 -1","1745 -4","5174 +4"]', seen);
      await shot(page, "25-how-to-play");
      await page.click("#turkish");
      check("NG-How.2, NG-How.3, NG-How.7, NG-Lang.1", "after the switch it is still open, and all its texts are in Turkish",
        (await visible(page, howPage)) && same(seen = await texts(), inTurkish), seen);
      await shot(page, "26-how-to-play-turkish");
      await page.click("#english");
      await page.click("#how-back");
      seen = [await page.$eval("#name", (e) => e.value), await chosenDigits(page),
        await page.$eval("#time-limit", (e) => e.value), await visible(page, "#start")].join();
      check("NG-How.5", "after going back, the name, 3 digits and 120 seconds are still there", seen === "Nora,3,120,true", seen);
      await page.click("#start-form [type=submit]");
      await page.waitForSelector("#game:not([hidden])");
      check("NG-How.1", "during a game, nothing opens the page", (await openers()) === 0, await openers());
    },
    async () => {
      const page = await newPlayerPage();
      await delayReply(page, "/api/games", 1, 600);
      await start(page, "Nora", "600");
      await page.click("#to-how-to-play");
      await wait(900);
      check("NG-How.1", "a game that starts late does not close the page",
        (await visible(page, howPage)) && !(await visible(page, "#game")));
    },
    async () => {
      const page = await newPlayerPage();
      await page.setViewport({ width: 360, height: 740, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && innerWidth === 360);
      for (const language of ["english", "turkish"]) {
        await page.click("#" + language);
        check("NG-How.6", `the button on the start page fits a phone, ${language}`, await fits());
        await shot(page, "27-start-phone-" + language);
        await page.click("#to-how-to-play");
        check("NG-How.6", `the page fits a phone, ${language}`, await fits());
        await page.screenshot({ path: join(shots, `28-how-to-play-phone-${language}.png`), fullPage: true });
        await page.click("#how-back");
      }
    },
  );

  // The longest and widest name, on a phone, from review 3
  const longNameOnAPhone = async () => {
    const longName = "W".repeat(30);
    const page = await newPlayerPage();
    await page.setViewport({ width: 360, height: 740, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const width = () => page.evaluate(() => document.documentElement.scrollWidth);
    const widths = [];
    /** The clock is on one line and completely on the screen. */
    const clockIsVisible = () => page.$eval("#clock", (e) => {
      const { left, right, height } = e.getBoundingClientRect();
      return left >= 0 && right <= innerWidth && height < 50;
    });
    await chooseDigits(page, 5);
    await start(page, longName, "600");
    await page.waitForSelector("#game:not([hidden])");
    widths.push(await width());
    check("NG-Gue.14, NG-Time.1", "with a long name, the clock is completely on the screen", await clockIsVisible());
    await shot(page, "22-long-name-phone");
    await solve(page);
    widths.push(await width());
    await shot(page, "23-long-name-won-phone");
    await page.click("#play-again");
    await page.click("#my-history");
    await page.waitForSelector("#history:not([hidden])");
    widths.push(await width());
    await page.click("#history-back");
    // Whether this player holds a record depends on luck, so the reply to the page says so here.
    await page.evaluate((name) => {
      const realFetch = window.fetch;
      window.fetch = async (address, options) => {
        const data = await (await realFetch(address, options)).json();
        return Response.json({ ...data, bestOfAll: { player: name, tries: 12, totalMillis: 1e9 } });
      };
    }, longName);
    await start(page, "Ada", "600");
    await page.waitForSelector("#guess-form:not([hidden])");
    check("NG-Rec.1", "the long name is shown completely as the best of all",
      (await textOf(page, "#best-of-all")) === longName + ", 12 tries, 277:46:40", await textOf(page, "#best-of-all"));
    widths.push(await width());
    await shot(page, "24-long-record-phone");
    check("NG-Gue.14", "a long name makes no page wider than the screen", widths.every((w) => w === 360), widths.join());
  };

  // Every page on a phone, in both languages, from review 4
  const everyPageOnAPhone = async () => {
    const longName = "W".repeat(30);
    const phone = async () => {
      const page = await newPlayerPage();
      await page.setViewport({ width: 360, height: 740, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      return page;
    };
    /** Presses a button without moving the mouse to it, because a page that is too wide moves its buttons away. */
    const press = (page, selector) => page.$eval(selector, (e) => e.click());
    const measured = [];
    /** Looks at the open page in English and in Turkish. A question covers the page, so it is measured itself. */
    const measure = async (page, name) => {
      for (const language of ["turkish", "english"]) {
        await press(page, "#" + language);
        const width = await page.evaluate(() => {
          const question = document.querySelector("#question[open]");
          return question && question.scrollWidth > question.clientWidth
            ? innerWidth + question.scrollWidth - question.clientWidth : document.documentElement.scrollWidth;
        });
        measured.push({ name: `${name}, ${language}`, width });
        await shot(page, `29-phone-${name.replaceAll(" ", "-")}-${language}`);
      }
    };
    /** Shows the player's game once for each result, with 5 digits and a long time, because luck decides them otherwise. */
    const showEveryResult = (page) => page.evaluate(() => {
      const realFetch = window.fetch;
      window.fetch = async (address, options) => {
        const response = await realFetch(address, options);
        if (!/history\?/.test(address)) return response;
        const { games, ...rest } = await response.json();
        return Response.json({ ...rest, games: ["WON", "GIVEN_UP", "ABANDONED"].map((result) =>
          ({ ...games[0], secret: "98765", result, tries: 12, totalMillis: 1e9 })),
          best: [2, 3, 4, 5].map((digits) => ({ digits, best: { player: "Ada", tries: 12, totalMillis: 1e9 } })) });
      };
    });
    const openDetails = async (page) => {
      await press(page, "#games button");
      await page.waitForSelector("#details:not([hidden])");
    };
    await Promise.all([
      async () => {
        const page = await phone();
        await showEveryResult(page);
        await measure(page, "start");
        await page.click("#to-about-the-digits");
        await measure(page, "about the digits");
        await page.click("#digits-back");
        await page.click("#to-how-to-play");
        await measure(page, "how to play");
        await page.click("#how-back");
        await chooseDigits(page, 5);
        await start(page, longName, "0");
        await page.waitForSelector("#game:not([hidden])");
        await ask(page, 5, 9);
        await guess(page, "12345");
        await guess(page, "12345");
        await jumpAhead(page, 1000000);
        await wait(300);
        await measure(page, "game");
        await page.click("#give-up");
        await page.waitForSelector("#ending:not([hidden])");
        await measure(page, "ending");
        await page.click("#history-after");
        await page.waitForSelector("#history:not([hidden])");
        await openDetails(page);
        await measure(page, "my history");
      },
      async () => {
        const page = await phone();
        await showEveryResult(page);
        await page.click("#to-admin");
        await page.waitForSelector("#sign-in:not([hidden])");
        await measure(page, "sign in");
        await page.click("#sign-in-back");
        await signIn(page, "second-secret");
        await measure(page, "players");
        await openGamesOf(page, longName);
        await openDetails(page);
        await measure(page, "history for the admin");
        await press(page, "#games .delete");
        await page.waitForSelector("#question[open]");
        await measure(page, "question about a game");
        await press(page, "#question-cancel");
        await press(page, "#delete-player");
        await page.waitForSelector("#question[open]");
        await measure(page, "question about a player");
        await press(page, "#question-cancel");
      },
    ].map((part) => part()));
    const tooWide = measured.filter(({ width }) => width !== 360).map(({ name, width }) => `${name}: ${width}`);
    check("Phone", "every page fits a screen that is 360 pixels wide, in both languages and with a long name",
      measured.length === 22 && tooWide.length === 0, `${measured.length} pages; ${tooWide.join("; ")}`);
  };
  partsAboutPages.push(async () => {
    await longNameOnAPhone();
    await everyPageOnAPhone(); // It needs the games of the long name.
  });
  await Promise.all(partsAboutPages.map((part) => part()));

  // What stays behind after signing out, from review 1
  await boss.reload();
  await boss.waitForSelector("#start:not([hidden])");
  await signIn(boss, "second-secret");
  await type(boss, "#current-password", "second-secret");
  await type(boss, "#new-password", "short");
  await boss.click("#password-form [type=submit]");
  await boss.waitForSelector("#problem:not([hidden])");
  const passwords = () => boss.$$eval("input[type=password]", (all) => all.map((e) => e.value).join(""));
  check("NG-Adm.7", "after a failed change no password stays on the page", (await passwords()) === "", "a password");
  await openGamesOf(boss, "Zoe");
  await boss.click("#games tr:first-child button");
  await boss.waitForSelector("#details:not([hidden])");
  await boss.click("#history-back");
  await boss.waitForSelector("#players:not([hidden])");
  await type(boss, "#current-password", "second-secret");
  await boss.click("#players .sign-out");
  await boss.waitForSelector("#start:not([hidden])");
  const remains = (await passwords()) + (await boss.$$eval("main td, main h2", (all) => all.map((e) => e.textContent).join(" ")));
  check("NG-Adm.7", "after signing out no password and no player stays on the page",
    ["second-secret", "Zoe", "Grace"].every((part) => !remains.includes(part)), remains);
  check("NG-Adm.7", "after signing out no best game stays on the page",
    (await boss.$$eval("#best-of-each tr", (all) => all.length)) === 0);

  // Two windows of one browser, from review 1
  await signIn(boss, "second-secret");
  const windows = [];
  for (const what of ["players", "games"]) {
    const page = await boss.browserContext().newPage();
    await page.goto(ADDRESS);
    await page.waitForSelector("#start:not([hidden])");
    await page.click("#to-admin");
    await page.waitForSelector("#players:not([hidden])");
    if (what === "games") await openGamesOf(page, "Zoe");
    windows.push(page);
  }
  await boss.bringToFront();
  await boss.click("#players .sign-out");
  await boss.waitForSelector("#start:not([hidden])");
  await windows[0].bringToFront();
  await windows[0].click("#player-list button");
  await wait(300);
  check("NG-Adm.7, NG-Del.6", "after signing out, a second window does not open a player's games",
    (await visible(windows[0], "#sign-in")) && (await deleteButtons(windows[0])) === 0);
  await windows[1].bringToFront();
  await windows[1].click("#games tr:first-child button");
  await wait(300);
  check("NG-Adm.7", "after signing out, a second window does not open the details of a game",
    (await visible(windows[1], "#sign-in")) && !(await visible(windows[1], "#details")));

  check("Pages", "no script errors", errors.length === 0, errors.join("; "));
} finally {
  await Promise.all([browser.close(), stopProgram(program)]);
}
console.log(failures === 0 ? "\nALL BROWSER CHECKS PASSED" : `\n${failures} BROWSER CHECKS FAILED`);
process.exit(failures === 0 ? 0 : 1);
