const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#site-nav");

function setMenuOpen(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  navigation.classList.toggle("is-open", open);
}

menuButton.addEventListener("click", () => {
  setMenuOpen(menuButton.getAttribute("aria-expanded") !== "true");
});
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    setMenuOpen(false);
    if (getComputedStyle(menuButton).display !== "none") {
      menuButton.focus({ preventScroll: true });
    }
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuButton.focus();
  }
});
document.documentElement.classList.add("has-js");

const startButton = document.querySelector(".start-button");
const startLabel = startButton.querySelector(".start-label");
const lights = Array.from(startButton.querySelectorAll("i"));
const raceStatus = document.querySelector("#race-status");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const canvas = document.querySelector(".start-sparks");
const painter = canvas.getContext("2d");
const sparks = new Image();
sparks.src = "./assets/start-sparks.webp";

function playSparks() {
  if (motion.matches || !painter || !sparks.complete || !sparks.naturalWidth) return;

  const size = canvas.width;
  const frames = sparks.naturalWidth / size;
  const started = performance.now();

  function draw(now) {
    const index = Math.floor((now - started) * 24 / 1000);
    painter.clearRect(0, 0, size, size);
    if (index >= frames || motion.matches) return;

    painter.drawImage(sparks, index * size, 0, size, size, 0, 0, size, size);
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
  if (motion.matches) {
    startButton.setAttribute("aria-disabled", "true");
    startLabel.textContent = "Lights out";
    raceStatus.textContent = "Lights out";
    setTimeout(() => {
      startLabel.textContent = "Play start lights";
      startButton.removeAttribute("aria-disabled");
    }, 1000);
    return;
  }

  startButton.setAttribute("aria-disabled", "true");
  for (let count = 1; count <= lights.length; count += 1) {
    if (motion.matches) break;
    setLights(count);
    await new Promise((resolve) => setTimeout(resolve, count === lights.length ? 520 : 230));
  }
  setLights(0);
  playSparks();
  raceStatus.textContent = "Lights out";
  startButton.removeAttribute("aria-disabled");
});

startButton.hidden = false;
