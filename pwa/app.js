"use strict";

const get = (id) => document.getElementById(id);
const input = get("message");
const audio = get("audio");
const mic = get("mic");
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let selection = null;
let recognition = null;
let playbackId = 0;
let mode = "idle";

for (const wave of document.querySelectorAll(".wave")) {
  for (const height of [3, 6, 10, 5, 17, 25, 13, 32, 19, 8]) {
    const bar = document.createElement("i");
    bar.style.height = height + "px";
    wave.append(bar);
  }
}

function renderPlayer(next, label) {
  mode = next;
  document.body.classList.toggle("has-selection", Boolean(selection));
  get("about-track").hidden = !selection;
  document.body.classList.toggle("playing", next === "playing");
  get("status").textContent = label;
  const busy = next === "playing" || next === "loading";
  document.body.classList.toggle("playback-active", busy);
  get("mobile-title").textContent = selection?.deity ?? "";
  get("mobile-status").textContent = label;
  get("play").disabled = !selection || busy;
  get("stop").disabled = !busy;
}

function formatTime(seconds) {
  const whole = Number.isFinite(seconds) ? Math.floor(seconds) : 0;
  return Math.floor(whole / 60) + ":" + String(whole % 60).padStart(2, "0");
}

function renderTime() {
  const elapsed = selection ? audio.currentTime : 0;
  const duration = selection ? audio.duration : 0;
  get("elapsed").textContent = formatTime(elapsed);
  get("duration").textContent = formatTime(duration);
  get("progress").value = duration > 0 ? elapsed / duration : 0;
}

function stopPlayback() {
  playbackId++;
  audio.pause();
  if (audio.readyState > 0) audio.currentTime = 0;
  renderTime();
  renderPlayer("idle", selection ? "停止中" : "待機中");
}

function resetMic(hint) {
  mic.setAttribute("aria-pressed", "false");
  mic.setAttribute("aria-label", "マイクで音声入力を始める");
  get("mic-hint").textContent = hint;
}

function cancelMic() {
  if (!recognition) return;
  const previous = recognition;
  recognition = null;
  previous.abort();
  resetMic("タップして話す");
}

function playSelection() {
  if (!selection) return;
  cancelMic();
  audio.pause();
  const id = ++playbackId;
  if (audio.getAttribute("src") !== selection.audio || audio.error) {
    audio.src = selection.audio;
    audio.load();
  } else if (audio.readyState > 0) {
    audio.currentTime = 0;
  }
  get("audio-note").textContent = selection.audioLabel;
  renderPlayer("loading", "準備中");
  renderTime();
  // Keep play() in the tap handler so mobile Chrome grants media playback.
  audio.play().then(() => {
    if (id === playbackId && !audio.paused) renderPlayer("playing", "ループ再生中");
  }).catch((error) => {
    if (id !== playbackId) return;
    renderPlayer("idle", "再生待ち");
    get("audio-note").textContent = error.name === "NotAllowedError"
      ? "「再生」をタップして音声を開始してください。"
      : "音源を読み込めませんでした。「再生」で再試行できます。";
  });
}

audio.addEventListener("ended", () => {
  if (selection && audio.ended) renderPlayer("idle", "再生完了");
});
audio.addEventListener("waiting", () => {
  if (selection && !audio.paused && mode !== "idle") renderPlayer("loading", "読み込み中");
});
audio.addEventListener("playing", () => {
  if (recognition) {
    audio.pause();
    return;
  }
  if (selection && !audio.paused) renderPlayer("playing", "ループ再生中");
});
audio.addEventListener("pause", () => {
  if (audio.paused && !audio.ended && mode !== "idle") renderPlayer("idle", "停止中");
});
audio.addEventListener("error", () => {
  if (!selection || !audio.error) return;
  renderPlayer("idle", "読込エラー");
  get("audio-note").textContent = "音源を読み込めませんでした。「再生」で再試行できます。";
});
for (const event of ["loadedmetadata", "durationchange", "timeupdate", "emptied"]) {
  audio.addEventListener(event, renderTime);
}
get("play").addEventListener("click", playSelection);
get("stop").addEventListener("click", stopPlayback);

function updateCount() {
  input.setCustomValidity("");
  get("count").textContent = input.value.length + " / 300";
}
get("clear").addEventListener("click", () => {
  cancelMic();
  selection = null;
  stopPlayback();
  if (audio.hasAttribute("src")) {
    audio.removeAttribute("src");
    audio.load();
  }
  input.value = "";
  updateCount();
  get("category").textContent = "—";
  get("deity").textContent = "—";
  get("track-title").textContent = "あなたの真言";
  get("reading").textContent = "心の声を待っています";
  get("audio-note").textContent = "仮音声・合成読み上げ";
  resetMic(mic.disabled ? "この環境では、下の欄に文字で入力してください。" : "タップして話す");
});
input.addEventListener("input", () => {
  cancelMic();
  updateCount();
});
get("message-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!input.value.trim()) {
    input.setCustomValidity("心の声を入力してください。");
    input.reportValidity();
    return;
  }
  selection = classify(input.value);
  get("category").textContent = selection.category;
  get("deity").textContent = selection.deity;
  get("track-title").textContent = selection.deity + "の真言";
  get("reading").textContent = selection.reading;
  input.blur();
  playSelection();
  if (window.matchMedia("(max-width: 750px)").matches) {
    get("player").scrollIntoView({ block: "nearest", behavior: "instant" });
  }
});

const micErrors = {
  "not-allowed": "マイクが許可されていません。下の欄に入力できます。",
  "service-not-allowed": "音声認識を利用できません。下の欄に入力できます。",
  "audio-capture": "マイクが見つかりません。下の欄に入力できます。",
  "no-speech": "声が聞き取れませんでした。もう一度話すか、下の欄に入力できます。",
  network: "音声認識に接続できません。下の欄に入力できます。",
};

if (!Recognition || !window.isSecureContext) {
  mic.disabled = true;
  resetMic("この環境では、下の欄に文字で入力してください。");
} else {
  const notice = get("mic-notice");
  const noticeKey = "butta:mic-notice:v1:" + new URL("./", location.href).pathname;
  let acknowledged = false;
  try {
    acknowledged = localStorage.getItem(noticeKey) === "yes";
  } catch {
    // Storage may be unavailable. Keep the acknowledgement in this page only.
  }

  function toggleMic() {
    if (recognition) {
      recognition.stop();
      get("mic-hint").textContent = "聞き取りを終了しています…";
      return;
    }
    if (mode !== "idle") stopPlayback();
    const prefix = input.value;
    if (prefix.length >= input.maxLength) {
      resetMic("入力は300文字までです。続けるには文章を短くしてください。");
      input.focus();
      return;
    }
    if (!acknowledged) {
      notice.showModal();
      return;
    }
    let hint = "タップして話す";
    try {
      const session = new Recognition();
      recognition = session;
      session.lang = "ja-JP";
      session.continuous = false;
      session.interimResults = true;
      session.onresult = (event) => {
        if (recognition !== session) return;
        const transcript = Array.from(event.results, (result) => result[0].transcript).join("");
        input.value = (prefix + transcript).slice(0, input.maxLength);
        updateCount();
        hint = "聞き取りました。言葉を確認して再生できます。";
      };
      session.onerror = (event) => {
        if (recognition !== session) return;
        hint = micErrors[event.error] || "聞き取りを終了しました。下の欄に入力できます。";
        recognition = null;
        resetMic(hint);
        input.focus();
      };
      session.onend = () => {
        if (recognition !== session) return;
        recognition = null;
        resetMic(hint);
      };
      session.start();
      mic.setAttribute("aria-pressed", "true");
      mic.setAttribute("aria-label", "聞き取りを終了する");
      get("mic-hint").textContent = "聞いています… タップして終了";
    } catch {
      recognition = null;
      resetMic("マイクを開始できません。下の欄に入力できます。");
      input.focus();
    }
  }
  mic.addEventListener("click", toggleMic);
  get("use-mic").addEventListener("click", () => {
    acknowledged = true;
    try {
      localStorage.setItem(noticeKey, "yes");
    } catch {
      // In-memory acknowledgement is sufficient for the current page.
    }
    notice.close();
    toggleMic();
  });
  get("use-text").addEventListener("click", () => {
    notice.close();
    input.focus();
  });
  get("privacy-details").addEventListener("click", () => {
    notice.close();
    openHelp("help-privacy");
  });
}

const guide = get("mantra-guide");
for (const mantra of mantras) {
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = mantra.deity;
  details.append(summary);
  for (const [label, text] of [
    ["読み方", mantra.reading],
    ["伝承と願い", mantra.tradition],
    ["本作で「" + mantra.category + "」に選んだ理由", mantra.pairing],
  ]) {
    const heading = document.createElement("h3");
    const paragraph = document.createElement("p");
    heading.textContent = label;
    paragraph.textContent = text;
    details.append(heading, paragraph);
  }
  const references = document.createElement("ul");
  for (const key of mantra.sources) {
    const [title, url] = templeSources[key];
    const link = document.createElement("a");
    link.href = url;
    link.textContent = title;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const item = document.createElement("li");
    item.append(link);
    references.append(item);
  }
  details.append(references);
  guide.append(details);
}

const dialog = get("info");
function openHelp(sectionId) {
  cancelMic();
  for (const section of dialog.querySelectorAll(".help-section")) {
    section.open = section.id === sectionId;
  }
  for (const details of guide.children) {
    details.open = sectionId === "help-mantras" && details.firstElementChild.textContent === selection?.deity;
  }
  dialog.showModal();
  dialog.scrollTop = 0;
  if (sectionId) {
    const summary = guide.querySelector("details[open] > summary") ?? get(sectionId).firstElementChild;
    summary.focus();
  }
}
get("help").addEventListener("click", () => openHelp());
get("about-track").addEventListener("click", () => openHelp("help-mantras"));
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
window.addEventListener("pagehide", () => {
  cancelMic();
  stopPlayback();
});
