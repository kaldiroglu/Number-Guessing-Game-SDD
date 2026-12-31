"use strict";

// The page keeps what it knows in "state" and draws it with render(). A change of language only draws
// the same state again with other words, so it cannot affect a running game.
const state = {
  language: savedLanguage(),
  screen: "start",
  visit: 0,               // grows with every change of the screen, see send()
  problem: null,          // code of the message, for example "REPEATED_DIGIT"
  game: null,             // the game being played, as described in startGame()
  history: null,          // {player, best, games, details, backTo}
  players: [],
  question: null,         // what the admin may delete: {player, count} or {player, game}
  passwordChanged: false,
};

/**
 * What the page "About the digits" shows. The averages were measured with a program that guesses only numbers
 * that are still possible (D38). AboutTheDigitsTest counts and measures everything again.
 */
const digitFacts = [
  { digits: 2, secrets: 81, averageTries: 5.2 },
  { digits: 3, secrets: 648, averageTries: 5.2 },
  { digits: 4, secrets: 4536, averageTries: 5.4 },
  { digits: 5, secrets: 27216, averageTries: 5.9 },
];

const texts = {};
const $ = (id) => document.getElementById(id);

// ---- Language

function savedLanguage() {
  try {
    return localStorage.getItem("language") === "tr" ? "tr" : "en";
  } catch {
    return "en"; // The browser does not allow storage: start in English every time.
  }
}

function switchLanguage(language) {
  state.language = language;
  try {
    localStorage.setItem("language", language);
  } catch {
    // The choice then lasts only until the page is closed.
  }
  render();
  if (state.screen === "game" && !state.game.result) {
    choosePlace(state.game.place); // The next digit goes on where it was.
  }
}

/** The text with this name in the current language, with {places} replaced by values. */
function text(name, values = {}) {
  return texts[state.language][name].replace(/\{(\w+)\}/g, (place, key) => values[key] ?? place);
}

/** English needs "1 try" but "2 tries", so such texts exist in two forms. */
function countedText(name, tries, values = {}) {
  return text(name + (tries === 1 ? "One" : "Many"), { tries, ...values });
}

/** For example 1:14 or, from one hour on, 2:05:40. */
function timeText(millis) {
  const allSeconds = Math.floor(millis / 1000);
  const hours = Math.floor(allSeconds / 3600);
  const minutes = Math.floor(allSeconds / 60) % 60;
  const seconds = String(allSeconds % 60).padStart(2, "0");
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
}

// ---- Talking to the program

/**
 * Sends a request. Returns {ok, status, data, late}. Problems are returned as a code in data.error.
 * A reply is late if the person has left the screen meanwhile. It then belongs to nothing on the page.
 */
async function send(method, address, body) {
  const visit = state.visit;
  try {
    const response = await fetch(address, {
      method,
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json();
    return { ok: response.ok, status: response.status, data, late: visit !== state.visit };
  } catch {
    return { ok: false, status: 0, data: { error: "CONNECTION" }, late: visit !== state.visit };
  }
}

function show(screen) {
  state.screen = screen;
  state.visit++;
  for (const field of document.querySelectorAll("input[type=password]")) {
    field.value = ""; // The next person at this computer must not find a password.
  }
  for (const submit of document.querySelectorAll("[type=submit], #ask")) {
    submit.disabled = false; // It may still wait for a reply that belongs to the screen before.
  }
  state.problem = null;
  state.passwordChanged = false;
  if (screen === "game") {
    $("guess-form").after($("problem")); // Below the buttons, so that a message never moves them under a finger.
  } else {
    document.querySelector("main").prepend($("problem"));
  }
  render();
}

function showProblem(reply) {
  const known = "problem." + reply.data.error in texts.en;
  state.problem = known ? reply.data.error : "INTERNAL";
  render();
}

// ---- Use case 1: play the game

async function startGame() {
  const seconds = $("time-limit").value.trim();
  // JavaScript writes a larger number in a form that the program does not accept.
  const timeLimitSeconds = /^\d+$/.test(seconds) ? Math.min(Number(seconds), Number.MAX_SAFE_INTEGER) : null;
  const numberOfDigits = Number(document.querySelector("[name=number-of-digits]:checked").value);
  const reply = await send("POST", "/api/games", { name: $("name").value, timeLimitSeconds, numberOfDigits });
  if (reply.late) {
    return; // Nobody plays this game. Its time limit ends it, if it has one.
  }
  if (!reply.ok) {
    showProblem(reply);
    return;
  }
  state.game = {
    ...reply.data,        // id, player, yourBest, bestOfAll
    timeLimitSeconds,
    numberOfDigits,
    turns: [],
    digits: emptyPlaces(numberOfDigits), // the places of the next guess, see enterDigits()
    place: 0,             // the chosen place, counted from 0
    crossed: new Set(),   // the digits that the player has crossed out, only a note (NG-Cross.4)
    result: null,
    startedAt: performance.now(),
    lastSubmitAt: performance.now(),
  };
  show("game");
  choosePlace(0);
}

const placeFields = document.querySelectorAll(".place");

function emptyPlaces(numberOfDigits) {
  return Array(numberOfDigits).fill("");
}

function lastPlace() {
  return state.game.numberOfDigits - 1;
}

function choosePlace(place) {
  state.game.place = place;
  placeFields.forEach((field, index) => {
    field.classList.toggle("chosen", index === place);
    field.tabIndex = index === place ? 0 : -1; // The Tab key goes from here to the buttons, not to another place.
  });
  placeFields[place].focus();
  placeFields[place].select(); // The next digit then replaces the one that is there.
}

/**
 * Puts a digit into the chosen place and chooses the next empty one, so that filled places are skipped.
 * Several digits, which come from pasting, go into neighboring places as far as there is room.
 */
function enterDigits(entered) {
  const { digits, place } = state.game;
  const fitting = [...entered].slice(0, digits.length - place);
  digits.splice(place, fitting.length, ...fitting);
  const last = place + fitting.length - 1;
  const emptyOnTheRight = digits.findIndex((other, index) => index > last && !other);
  const firstEmpty = digits.indexOf("");
  render();
  choosePlace([emptyOnTheRight, firstEmpty].find((index) => index >= 0) ?? Math.min(last + 1, lastPlace()));
}

/** The Delete key and Cut. The place stays chosen. */
function emptyPlace(place) {
  state.game.digits[place] = "";
  render();
  choosePlace(place);
}

/** The Backspace key. In a place that is already empty, it goes back to the place on the left. */
function removeDigit() {
  const { digits, place } = state.game;
  const next = digits[place] ? place : Math.max(place - 1, 0);
  digits[place] = "";
  render();
  choosePlace(next);
}

function listenToPlace(field, place) {
  field.addEventListener("focus", () => choosePlaceOnce(place));
  field.addEventListener("click", () => choosePlace(place));
  field.addEventListener("keydown", (event) => {
    const action = {
      ArrowLeft: () => choosePlace(Math.max(place - 1, 0)),
      ArrowRight: () => choosePlace(Math.min(place + 1, lastPlace())),
      Backspace: removeDigit,
    }[event.key];
    if (action) {
      event.preventDefault();
      action();
    }
  });
  // A phone often does not name its keys. It only says what is going to change in the field.
  field.addEventListener("beforeinput", (event) => {
    if (event.inputType === "deleteContentBackward") {
      event.preventDefault();
      removeDigit();
    }
  });
  field.addEventListener("input", (event) => {
    const entered = (event.data ?? field.value).replace(/[^0-9]/g, "");
    if (event.inputType?.startsWith("delete")) {
      emptyPlace(place);
    } else if (entered) {
      // Some keyboards report the digit that was there together with the new one. The last one is new.
      const isWholeText = event.data === null || event.inputType === "insertCompositionText";
      enterDigits(isWholeText ? entered.at(-1) : entered);
    } else {
      render(); // Not a digit: show again what was there.
      choosePlace(place);
    }
  });
}

/** Some phones have keys that go to the next or the last field. */
function choosePlaceOnce(place) {
  if (state.game.place !== place) {
    choosePlace(place);
  }
}

/** After a click beside the places, a digit still goes into the chosen place. */
function listenBesidePlaces(event) {
  const playing = state.screen === "game" && !state.game.result;
  const digit = /^[0-9]$/.test(event.key) && !event.ctrlKey && !event.metaKey && !event.altKey;
  if (playing && digit && ![...placeFields].includes(document.activeElement)) {
    choosePlace(state.game.place); // The browser then enters the digit there.
  }
}

const crossButtons = document.querySelectorAll("#crosses button");

/** Crosses out a digit, or removes its cross. The program does not know the crosses. */
function toggleCross(digit) {
  const { crossed } = state.game;
  if (!crossed.delete(digit)) {
    crossed.add(digit);
  }
  render();
}

function listenToCross(crossButton) {
  crossButton.addEventListener("click", () => toggleCross(crossButton.textContent));
  // The cursor stays in the chosen place, so a phone does not close its keyboard.
  crossButton.addEventListener("mousedown", (event) => event.preventDefault());
}

/** What is in the places. An empty one is sent as "_", so that the other digits do not move. */
function placesAsText() {
  return state.game.digits.map((digit) => digit || "_").join("");
}

function submitGuess() {
  return submitPlaces("guesses", { guess: placesAsText() });
}

/** Only this button asks. The Enter key sends a guess, because a question costs a try (D48). */
function askAboutOneDigit() {
  return submitPlaces("questions", { question: placesAsText() });
}

async function submitPlaces(kind, body) {
  const game = state.game;
  choosePlace(Math.max(game.digits.indexOf(""), 0));
  const reply = await send("POST", `/api/games/${game.id}/${kind}`, body);
  if (reply.late || game.result) {
    return;
  }
  const sentBefore = ["SAME_AS_LAST_GUESS", "ALREADY_ASKED"].includes(reply.data.error);
  if (sentBefore && await receiveLostAnswer(game)) {
    return;
  }
  if (reply.status === 400) {
    game.lastSubmitAt = performance.now(); // What is refused restarts the time limit too.
    showProblem(reply);
  } else {
    updateGame(reply);
    if (game.result) {
      $("play-again").focus();
    }
  }
}

/**
 * If the connection broke after a guess or a question, the program knows its answer and the page does not.
 * Returns true if the page has now received it, or if there is nothing more to say about it.
 */
async function receiveLostAnswer(game) {
  const turnsBefore = game.turns.length;
  const reply = await send("GET", `/api/games/${game.id}`);
  updateGame(reply);
  return reply.late || Boolean(game.result) || game.turns.length > turnsBefore;
}

async function giveUp() {
  updateGame(await send("POST", `/api/games/${state.game.id}/give-up`, {}));
}

/** Takes over what the program says about the game. 409 means that the game had already ended. */
function updateGame(reply) {
  if (reply.late || state.game.result) {
    return;
  }
  if (!reply.ok && reply.status !== 409) {
    showProblem(reply);
    return;
  }
  const game = state.game;
  if (reply.data.turns.length < game.turns.length) {
    return; // Two replies have overtaken each other. The page already shows the newer one.
  }
  const answered = reply.data.turns.length > game.turns.length;
  if (answered) {
    game.lastSubmitAt = performance.now();
    game.digits = emptyPlaces(game.numberOfDigits); // It is in the list now, so the next guess can start.
  }
  Object.assign(game, reply.data);
  game.startedAt = performance.now() - reply.data.elapsedMillis;
  state.problem = null;
  render();
  if (answered && !game.result) {
    choosePlace(0);
  }
}

let askingWhetherItEnded = false;

/** Moves the clock. After the time limit, asks the program whether the game has ended. */
async function tick() {
  const game = state.game;
  if (!game || game.result || state.screen !== "game") {
    return;
  }
  $("clock").textContent = timeText(performance.now() - game.startedAt);
  const waited = performance.now() - game.lastSubmitAt;
  const mayHaveEnded = game.timeLimitSeconds > 0 && waited >= game.timeLimitSeconds * 1000; // 0: no time limit
  if (mayHaveEnded && !askingWhetherItEnded) {
    askingWhetherItEnded = true;
    updateGame(await send("GET", `/api/games/${game.id}`));
    askingWhetherItEnded = false;
  }
}

// ---- Use case 2: see my history

async function showHistory(name, backTo) {
  if (backTo === "players" && !(await loadPlayers())) {
    return;
  }
  const reply = await send("GET", "/api/history?name=" + encodeURIComponent(name));
  if (reply.late) {
    return;
  }
  if (!reply.ok) {
    showProblem(reply);
    return;
  }
  state.history = { ...reply.data, details: null, backTo };
  show("history");
}

async function showDetails(id) {
  if (openedByAdmin(state.history) && !(await loadPlayers())) {
    return;
  }
  const reply = await send("GET", "/api/history/" + encodeURIComponent(id));
  if (reply.late) {
    return;
  }
  if (!reply.ok) {
    showProblem(reply);
    return;
  }
  state.history.details = reply.data;
  render();
  $("details").scrollIntoView({ block: "nearest" });
}

// ---- Use case 3: see all history

async function showPlayers() {
  if (await loadPlayers()) {
    show("players");
  }
}

/**
 * Loads the list of players. Every page of the admin starts with this, because the program sends the
 * list only to a signed-in admin, who may have signed out in another window. Returns false if the
 * page must not be opened.
 */
async function loadPlayers() {
  const reply = await send("GET", "/api/admin/players");
  if (reply.late) {
    return false;
  }
  if (reply.status === 401) {
    askForPassword();
  } else if (!reply.ok) {
    showProblem(reply);
  } else {
    state.players = reply.data.players;
  }
  return reply.ok;
}

function askForPassword() {
  show("sign-in");
  $("password").focus();
}

async function signIn() {
  const reply = await send("POST", "/api/admin/sign-in", { password: $("password").value });
  if (reply.late) {
    return;
  }
  $("password").value = "";
  if (reply.ok) {
    await showPlayers();
  } else {
    showProblem(reply);
  }
}

async function changePassword() {
  const reply = await send("POST", "/api/admin/password", {
    current: $("current-password").value,
    replacement: $("new-password").value,
  });
  if (reply.late) {
    return;
  }
  $("current-password").value = "";
  $("new-password").value = "";
  state.passwordChanged = reply.ok;
  if (reply.ok) {
    state.problem = null;
    render();
  } else {
    showProblem(reply);
  }
}

async function signOut() {
  const reply = await send("POST", "/api/admin/sign-out", {});
  const onAdminsPage = state.screen === "players" || (state.screen === "history" && openedByAdmin(state.history));
  if (!reply.ok) {
    if (!reply.late) {
      showProblem(reply);
    }
  } else if (onAdminsPage) {
    forgetGames();
    show("start");
  } else if (state.screen === "history") {
    forgetPlayers(); // Meanwhile somebody has opened "My history", which stays.
  } else {
    forgetGames();
  }
}

function forgetPlayers() {
  state.players = [];
  fillTable("player-list", []);
}

/** Removes the players and their games also from the hidden parts of the page. */
function forgetGames() {
  forgetPlayers();
  state.history = null;
  for (const id of ["best-of-each", "games", "details-turns"]) {
    fillTable(id, []);
  }
  for (const id of ["history-title", "details-title", "question-title", "question-game"]) {
    $(id).textContent = "";
  }
}

// ---- Use case 4: delete saved games

/** The buttons to delete are drawn only in the history that the admin opened. */
function openedByAdmin(history) {
  return history.backTo === "players";
}

function ask(question) {
  state.question = question;
  render();
}

/** Deletes what the admin was asked about, and then shows what is left. */
async function deleteAfterQuestion() {
  const { player, game } = state.question;
  ask(null);
  const reply = await send("DELETE", game ? "/api/admin/games/" + encodeURIComponent(game.id)
    : "/api/admin/players?name=" + encodeURIComponent(player));
  if (reply.late) {
    return;
  }
  if (reply.status === 401) {
    askForPassword();
  } else if (!reply.ok) {
    showProblem(reply);
  } else {
    await showHistory(player, "players");
    if (state.screen === "history" && openedByAdmin(state.history) && state.history.games.length === 0) {
      await showPlayers();
    }
  }
}

// ---- Use case 6: read about the number of digits

/** 4536 is written 4,536 in English and 4.536 in Turkish. */
function numberText(number, decimals = 0) {
  return number.toLocaleString(state.language, { minimumFractionDigits: decimals });
}

// ---- Use case 7: read how to play

/** This page can be longer than the screen, so it is shown from its beginning. */
function showHowToPlay() {
  show("how-to-play");
  window.scrollTo(0, 0);
}

// ---- Drawing

function render() {
  document.documentElement.lang = state.language;
  document.title = text("title");
  for (const element of document.querySelectorAll("[data-text]")) {
    element.textContent = text(element.dataset.text);
  }
  $("english").setAttribute("aria-pressed", state.language === "en");
  $("turkish").setAttribute("aria-pressed", state.language === "tr");
  for (const section of document.querySelectorAll("main > section")) {
    section.hidden = section.id !== state.screen;
  }
  $("problem").hidden = !state.problem;
  $("problem").textContent = state.problem
    ? text("problem." + state.problem, { digits: state.game?.numberOfDigits }) : "";
  $("password-changed").hidden = !state.passwordChanged;

  if (state.screen === "game") {
    renderGame(state.game);
  } else if (state.screen === "about-the-digits") {
    fillTable("digit-facts", digitFacts.map(({ digits, secrets, averageTries }) =>
      [digits, numberText(secrets), numberText(averageTries, 1)]));
  } else if (state.screen === "history") {
    renderHistory(state.history);
  } else if (state.screen === "players") {
    $("no-players").hidden = state.players.length > 0;
    fillTable("player-list", state.players.map((name) =>
      [name, rowButtons(button("seeGames", () => showHistory(name, "players")))]));
  }
  renderQuestion(state.question);
}

function renderQuestion(question) {
  if (!question) {
    $("question").close();
    return;
  }
  const { player, count, game } = question;
  $("question-title").textContent = game ? text("deleteThisGame") : text("deleteThisPlayer", { player, count });
  $("question-game").hidden = !game;
  $("question-game").textContent = game ? [game.date, game.secret, text("result." + game.result)].join(", ") : "";
  if (!$("question").open) {
    $("question").showModal();
  }
}

function renderGame(game) {
  $("records-title").textContent = text("recordsWith", { digits: game.numberOfDigits });
  $("your-best").textContent = game.yourBest ? recordText(game.yourBest) : text("noRecord");
  $("best-of-all").textContent = game.bestOfAll
    ? game.bestOfAll.player + ", " + recordText(game.bestOfAll) : text("noRecord");
  $("player").textContent = game.player;
  $("clock").textContent = timeText(
    game.result ? game.elapsedMillis : performance.now() - game.startedAt);
  fillTable("turns", game.turns.map((turn, index) => [index + 1, ...turnTexts(turn)]));

  placeFields.forEach((field, place) => {
    field.hidden = place > lastPlace();
    field.value = game.digits[place] ?? "";
    field.setAttribute("aria-label", text("place", { place: place + 1 }));
  });
  crossButtons.forEach((each) => each.setAttribute("aria-pressed", game.crossed.has(each.textContent)));
  $("guess-form").hidden = Boolean(game.result);
  $("crosses").hidden = Boolean(game.result);
  $("ending").hidden = !game.result;
  if (!game.result) {
    return;
  }
  $("ending").className = game.result;
  $("secret").replaceChildren(...[...game.secret].map((digit) => element("span", digit)));
  $("best-so-far").hidden = !game.bestSoFar;
  $("best-so-far").textContent = text("bestSoFar", { digits: game.numberOfDigits });
  const values = { player: game.player, secret: game.secret, time: timeText(game.elapsedMillis),
    seconds: game.timeLimitSeconds };
  if (game.result === "WON") {
    $("ending-title").textContent = text("won", values);
    $("ending-text").textContent = countedText("won", game.tries, values);
  } else if (game.result === "GIVEN_UP") {
    $("ending-title").textContent = text("givenUp");
    $("ending-text").textContent = countedText("givenUp", game.tries, values);
  } else {
    $("ending-title").textContent = text("abandoned");
    $("ending-text").textContent = text("abandonedText", values);
  }
}

/** A guess and its answer, for example "1234" and "+1 -1", or a question and its hint: "_ _ 7 _" and "true". */
function turnTexts(turn) {
  return turn.hint === undefined ? [turn.guess, turn.answer]
    : [[...turn.guess].join(" "), text(turn.hint ? "hintTrue" : "hintFalse")];
}

function recordText(best) {
  return countedText("record", best.tries, { time: timeText(best.totalMillis) });
}

function renderHistory(history) {
  $("history-title").textContent = text("historyOf", { player: history.player });
  $("no-games").hidden = history.games.length > 0;
  $("games-table").hidden = history.games.length === 0;
  $("best-games").hidden = history.games.length === 0;
  fillTable("best-of-each", history.best.map(({ digits, best }) =>
    [text("withDigits", { digits }), best ? recordText(best) : text("noRecord")]));
  const forAdmin = openedByAdmin(history);
  fillTable("games", history.games.map((game) => {
    const buttons = [button("details", () => showDetails(game.id))];
    if (forAdmin) {
      buttons.push(button("delete", () => ask({ player: history.player, game }), "delete"));
    }
    return [game.date, game.secret, text("result." + game.result), game.tries,
      timeText(game.totalMillis), rowButtons(...buttons)];
  }));
  $("delete-player").hidden = !forAdmin || history.games.length === 0;
  document.querySelector("#history .sign-out").hidden = !forAdmin;
  $("details").hidden = !history.details;
  if (history.details) {
    $("details-title").textContent = text("detailsOf", history.details.game);
    fillTable("details-turns", history.details.turns.map((turn, index) =>
      [index + 1, ...turnTexts(turn), timeText(turn.millis)]));
  }
}

function fillTable(id, rows) {
  $(id).replaceChildren(...rows.map((cells) => {
    const row = document.createElement("tr");
    row.append(...cells.map((cell) => element("td", cell)));
    return row;
  }));
}

/** textContent and append never read a player's name as HTML, so a name cannot contain a script. */
function element(tag, content) {
  const created = document.createElement(tag);
  created.append(content);
  return created;
}

function rowButtons(...buttons) {
  const created = document.createElement("div");
  created.className = "row-buttons";
  created.append(...buttons);
  return created;
}

function button(textName, action, className = "") {
  const created = element("button", text(textName));
  created.type = "button";
  created.className = className;
  created.addEventListener("click", action);
  return created;
}

// ---- Connecting the page with the functions above

function onSubmit(formId, action) {
  $(formId).addEventListener("submit", async (event) => {
    event.preventDefault();
    await waitWith(event.target, action);
  });
}

/**
 * Disables the buttons of the form that send something until the action is done. This prevents a second click,
 * and the Enter key sends nothing either. If the person has left the screen meanwhile, show() has enabled the
 * buttons, and they may already wait for another reply.
 */
async function waitWith(form, action) {
  const visit = state.visit;
  const buttons = form.querySelectorAll("[type=submit], #ask");
  buttons.forEach((button) => { button.disabled = true; });
  await action();
  if (visit === state.visit) {
    buttons.forEach((button) => { button.disabled = false; });
  }
}

function onClick(id, action) {
  $(id).addEventListener("click", action);
}

async function open() {
  for (const language of ["en", "tr"]) {
    texts[language] = await (await fetch(`/${language}.json`)).json();
  }
  onClick("english", () => switchLanguage("en"));
  onClick("turkish", () => switchLanguage("tr"));
  onSubmit("start-form", startGame);
  onSubmit("guess-form", submitGuess);
  placeFields.forEach(listenToPlace);
  crossButtons.forEach(listenToCross);
  document.addEventListener("keydown", listenBesidePlaces);
  onSubmit("sign-in-form", signIn);
  onSubmit("password-form", changePassword);
  onClick("ask", () => waitWith($("guess-form"), askAboutOneDigit));
  onClick("give-up", giveUp);
  onClick("play-again", () => show("start"));
  onClick("my-history", () => showHistory($("name").value, "start"));
  onClick("history-after", () => showHistory(state.game.player, "start"));
  onClick("history-back", () => (openedByAdmin(state.history) ? showPlayers() : show("start")));
  onClick("delete-player", () => ask({ player: state.history.player, count: state.history.games.length }));
  onClick("question-delete", deleteAfterQuestion);
  onClick("question-cancel", () => ask(null));
  $("question").addEventListener("cancel", () => (state.question = null)); // the Escape key
  for (const signOutButton of document.querySelectorAll(".sign-out")) {
    signOutButton.addEventListener("click", signOut);
  }
  onClick("to-about-the-digits", () => show("about-the-digits"));
  onClick("digits-back", () => show("start"));
  onClick("to-how-to-play", showHowToPlay);
  onClick("how-back", () => show("start"));
  onClick("to-admin", showPlayers);
  onClick("sign-in-back", () => show("start"));
  onClick("players-back", () => show("start"));
  setInterval(tick, 250);
  render();
  $("name").focus();
}

open();
