
const historyList = document.getElementById("history-list");

function formatTime(milliseconds) {
  const totalSeconds = Math.floor(milliseconds / 1000);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const seconds = totalSeconds % 60;

  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    String(seconds).padStart(2, "0")
  ].join(":");
}

function getDateDetails(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);

  const date = new Date(year, month - 1, day);

  return {
    day: String(day).padStart(2, "0"),
    month: date.toLocaleDateString("en-IN", {
      month: "short"
    }),
    weekday: date.toLocaleDateString("en-IN", {
      weekday: "long"
    })
  };
}

async function loadHistory() {
  try {
    const state = await window.desktop.getState();

    historyList.replaceChildren();

    if (!state.history.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No tracking records yet";

      historyList.appendChild(empty);
      return;
    }

    state.history.forEach(record => {
      const details = getDateDetails(record.date);

      const item = document.createElement("div");
      item.className = "history-record";

      // Date and weekday on the left
      const dateContainer = document.createElement("div");
      dateContainer.className = "history-date-details";

      const date = document.createElement("div");
      date.className = "history-date";
      date.textContent = `${details.day} ${details.month}`;

      const weekday = document.createElement("div");
      weekday.className = "history-weekday";
      weekday.textContent = details.weekday;

      // Time on the right
      const time = document.createElement("div");
      time.className = "history-time";
      time.textContent = formatTime(record.totalMilliseconds);

      dateContainer.append(date, weekday);

      item.append(dateContainer, time);

      historyList.appendChild(item);
    });

  } catch (error) {
    console.error("Unable to load history:", error);

    historyList.textContent = "Unable to load tracking records";
  }
}

// Close history window
document.getElementById("close-history").addEventListener("click", () => {
  window.desktop.closeHistory();
});

// Load records when the window opens
loadHistory();
