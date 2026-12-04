
const display = document.getElementById("display");
const startButton = document.getElementById("start");
const resetButton = document.getElementById("reset");
const pinButton = document.getElementById("pin");
const status = document.getElementById("status");
const historyList = document.getElementById("history-list");
const historyCount = document.getElementById("history-count");
const currentDate = document.getElementById("current-date");
const currentTime = document.getElementById("current-time");
const stopwatchScreen = document.getElementById("stopwatch-screen");
const historyScreen = document.getElementById("history-screen");

function showHistory(show) {
  stopwatchScreen.classList.toggle("hidden", show);
  historyScreen.classList.toggle("hidden", !show);
}

function formatTime(milliseconds) {
  const centiseconds = Math.floor(milliseconds / 10) % 100;
  const totalSeconds = Math.floor(milliseconds / 1000);

  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}<span>.${String(centiseconds).padStart(2, "0")}</span>`;
}

function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric"
    }
  );
}

function renderHistory(history) {
  historyList.replaceChildren();

  historyCount.textContent = `${history.length} DAYS`;

  if (history.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No records yet";
    historyList.appendChild(empty);
    return;
  }

  history.forEach((record) => {
    const item = document.createElement("div");
    item.className = "history-item";

    const date = document.createElement("span");
    date.className = "history-date";
    date.textContent = formatDate(record.date);

    const time = document.createElement("span");
    time.className = "history-time";
    time.textContent = formatTime(record.totalMilliseconds)
      .replace(/<[^>]*>/g, "");

    item.append(date, time);
    historyList.appendChild(item);
  });
}

function renderState(state) {
  display.innerHTML = formatTime(state.totalMilliseconds);

  currentDate.textContent = formatDate(state.date);
  currentTime.textContent = new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  startButton.textContent = state.running ? "Pause" : "Start";
  startButton.classList.toggle("pause", state.running);

  status.textContent = state.running
    ? "TRACKING TIME"
    : state.totalMilliseconds > 0
      ? "TRACKING PAUSED"
      : "READY TO TRACK";

  renderHistory(state.history);
}

async function refresh() {
  try {
    const state = await window.desktop.getState();
    renderState(state);
  } catch (error) {
    console.error("Unable to refresh stopwatch:", error);
  }
}

startButton.addEventListener("click", async () => {
  const state = startButton.textContent === "Pause"
    ? await window.desktop.pause()
    : await window.desktop.start();

  renderState(state);
});

resetButton.addEventListener("click", async () => {
  const confirmed = confirm(
    "Are you sure you want to reset today's tracked time?"
  );

  if (!confirmed) return;

  const state = await window.desktop.reset();
  renderState(state);
});

pinButton.addEventListener("click", async () => {
  const pinned = await window.desktop.togglePin();

  pinButton.classList.toggle("active", pinned);
});

document.getElementById("history-button").addEventListener("click", () => {
  showHistory(true);
});

document.getElementById("back-button").addEventListener("click", () => {
  showHistory(false);
});

document.getElementById("minimize").addEventListener("click", () => {
  window.desktop.minimize();
});

document.getElementById("close").addEventListener("click", () => {
  window.desktop.close();
});

// Refresh the displayed time and history.
refresh();
setInterval(refresh, 250);
