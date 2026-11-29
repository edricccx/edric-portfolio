const motion = matchMedia("(prefers-reduced-motion: reduce)");
const avatar = document.querySelector(".avatar");
const avatarCanvas = document.querySelector("#avatar-canvas");
const poster = document.querySelector(".avatar-poster");
const avatarCaption = document.querySelector("#avatar-caption");
const modeNote = document.querySelector("#mode-note");
const turnControls = document.querySelector(".turn-controls");
const modeButtons = Array.from(document.querySelectorAll(".mode-controls button"));
const raceControl = document.querySelector(".race-control");
const modeNotes = {
  studio: "Photo-inspired collectible",
  anime: "Cel-shaded portrait",
  race: "Formula 1 · Max Verstappen fan",
};
let viewer;

function showAvatar(available) {
  poster.hidden = available;
  avatarCanvas.hidden = !available;
  turnControls.hidden = !available;
  avatar.dataset.avatarReady = String(available);
  avatarCaption.textContent = available ? "Drag to rotate" : "Still preview";
  if (available) viewer.measure();
}

for (const button of modeButtons) {
  button.addEventListener("click", () => {
    const { mode } = button.dataset;
    avatar.dataset.mode = mode;
    for (const option of modeButtons) option.setAttribute("aria-pressed", String(option === button));
    raceControl.hidden = mode !== "race";
    modeNote.textContent = modeNotes[mode];
    viewer?.setMode(mode);
  });
}
avatarCaption.textContent = "Loading 3D portrait";
avatarCanvas.addEventListener("webglcontextlost", () => showAvatar(false));
avatarCanvas.addEventListener("webglcontextrestored", () => showAvatar(true));

import("./avatar-view.js")
  .then(({ mountAvatar }) => {
    viewer = mountAvatar(avatarCanvas, motion);
    viewer.setMode(avatar.dataset.mode);
    showAvatar(true);
    for (const button of turnControls.querySelectorAll("button")) {
      button.addEventListener("click", () => viewer.turn(Number(button.dataset.turn)));
    }
  })
  .catch(() => showAvatar(false));

const bookButtons = Array.from(document.querySelectorAll("[data-book]"));
const books = Array.from(document.querySelectorAll("[data-book-panel]"));
function selectBook(button) {
  for (const other of bookButtons) other.setAttribute("aria-pressed", String(button === other));
  for (const panel of books) panel.hidden = panel.dataset.bookPanel !== button.dataset.book;
}
bookButtons.forEach((button, index) => {
  button.addEventListener("click", () => selectBook(button));
  button.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const direction = event.key === "ArrowLeft" ? -1 : 1;
    const next = bookButtons[(index + direction + bookButtons.length) % bookButtons.length];
    selectBook(next);
    next.focus();
  });
});

const list = document.querySelector("#cafe-list");
const cafeFilters = Array.from(document.querySelectorAll("[data-place-filter]"));
const cafeForm = document.querySelector("#cafe-form");
const cafeStatus = document.querySelector("#cafe-status");
const cafeStorage = "edric-bengaluru-visits-v1";
let places = [];
try {
  const saved = JSON.parse(localStorage.getItem(cafeStorage) ?? "[]");
  if (Array.isArray(saved)) {
    places = saved.filter((visit) => visit && typeof visit.id === "string" && typeof visit.place === "string"
      && typeof visit.area === "string" && typeof visit.note === "string" && ["cafe", "bookshop"].includes(visit.type));
  }
} catch {
  // The nine supplied visits are always available from the page markup.
}

function filterPlaces(selected) {
  for (const button of cafeFilters) button.setAttribute("aria-pressed", String(button === selected));
  const filter = selected.dataset.placeFilter;
  let count = 0;
  for (const item of list.children) {
    item.hidden = filter !== "all" && item.dataset.placeType !== filter;
    if (!item.hidden) count++;
  }
  cafeStatus.textContent = `${count} ${count === 1 ? "visit" : "visits"} shown`;
}

function savePlaces(next) {
  try {
    localStorage.setItem(cafeStorage, JSON.stringify(next));
    places = next;
    return true;
  } catch {
    document.querySelector(".local-note").textContent = "This browser couldn’t save the visit.";
    cafeStatus.textContent = "This browser couldn’t save the visit.";
    return false;
  }
}

function appendPlace(visit) {
  const row = document.createElement("li");
  row.dataset.placeType = visit.type;
  const title = document.createElement("strong");
  title.textContent = visit.place;
  const meta = document.createElement("p");
  const category = visit.type === "cafe" ? "Café" : "Bookshop";
  meta.textContent = visit.area ? `${category} · ${visit.area}` : category;
  row.append(title, meta);
  if (visit.note) {
    const note = document.createElement("p");
    note.textContent = visit.note;
    row.append(note);
  }
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "remove-cafe";
  remove.textContent = "Remove";
  remove.setAttribute("aria-label", `Remove ${visit.place}`);
  remove.addEventListener("click", () => {
    if (!savePlaces(places.filter((entry) => entry.id !== visit.id))) return;
    row.remove();
    cafeStatus.textContent = `Removed ${visit.place}`;
    cafeForm.closest("details").querySelector("summary").focus();
  });
  row.append(remove);
  list.append(row);
}

for (const place of places) appendPlace(place);
for (const filter of cafeFilters) filter.addEventListener("click", () => filterPlaces(filter));
cafeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = new FormData(cafeForm);
  const place = String(fields.get("place")).trim();
  if (!place) {
    cafeForm.elements.place.setCustomValidity("Enter a place name.");
    cafeForm.elements.place.reportValidity();
    return;
  }
  const visit = {
    id: globalThis.crypto.randomUUID(),
    place,
    area: String(fields.get("area")).trim(),
    note: String(fields.get("note")).trim(),
    type: fields.get("type"),
  };
  if (!savePlaces([...places, visit])) return;
  appendPlace(visit);
  filterPlaces(cafeFilters[0]);
  cafeStatus.textContent = `Saved ${place}`;
  cafeForm.reset();
  cafeForm.closest("details").open = false;
  cafeForm.closest("details").querySelector("summary").focus();
});
cafeForm.elements.place.addEventListener("input", () => cafeForm.elements.place.setCustomValidity(""));

const startButton = document.querySelector(".start-button");
const startLabel = startButton.querySelector(".start-label");
const lights = Array.from(startButton.querySelectorAll("i"));
const raceStatus = document.querySelector("#race-status");
const sparkCanvas = document.querySelector(".start-sparks");
const painter = sparkCanvas.getContext("2d");
const sparks = new Image();
sparks.src = "./assets/start-sparks.webp";

function playSparks() {
  if (motion.matches || !painter || !sparks.complete || !sparks.naturalWidth) return;
  const size = sparkCanvas.width;
  const frames = sparks.naturalWidth / size;
  const started = performance.now();
  function draw(now) {
    const frame = Math.floor((now - started) * 24 / 1000);
    painter.clearRect(0, 0, size, size);
    if (frame >= frames || motion.matches) return;
    painter.drawImage(sparks, frame * size, 0, size, size, 0, 0, size, size);
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
function setLights(count) {
  lights.forEach((light, index) => light.classList.toggle("is-lit", index < count));
}

startButton.addEventListener("click", async () => {
  if (startButton.getAttribute("aria-disabled") === "true") return;
  raceStatus.textContent = "";
  startButton.setAttribute("aria-disabled", "true");
  for (let count = 1; count <= lights.length && !motion.matches; count++) {
    setLights(count);
    await new Promise((resolve) => setTimeout(resolve, count === lights.length ? 500 : 200));
  }
  setLights(0);
  playSparks();
  startLabel.textContent = "Lights out";
  raceStatus.textContent = "Lights out";
  setTimeout(() => {
    startLabel.textContent = "Play start lights";
    startButton.removeAttribute("aria-disabled");
  }, 780);
});
