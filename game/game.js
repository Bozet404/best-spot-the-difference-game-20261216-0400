"use strict";
/* The Night Market Lanterns: game state, clicking, hints, scoring. */

var MISS_PENALTY_SECONDS = 5;
var HINTS_PER_SCENE = 3;
var BASE_POINTS = 100;

function formatTime(totalSeconds) {
  var m = Math.floor(totalSeconds / 60);
  var s = totalSeconds % 60;
  return m + ":" + (s < 10 ? "0" : "") + s;
}

/* Index of the nearest unfound difference within its radius, else -1. */
function findDifferenceAt(diffs, found, x, y) {
  var best = -1;
  var bestDist = Infinity;
  for (var i = 0; i < diffs.length; i++) {
    if (found[i]) continue;
    var dx = x - diffs[i].x;
    var dy = y - diffs[i].y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    if (dist <= diffs[i].r && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  }
  return best;
}

function pointsForFind(streak, secondsElapsed) {
  var speedBonus = Math.max(0, 60 - secondsElapsed);
  return BASE_POINTS * streak + speedBonus;
}

function freshSceneState(sceneIndex) {
  return {
    sceneIndex: sceneIndex,
    found: SCENES[sceneIndex].diffs.map(function () { return false; }),
    hintsLeft: HINTS_PER_SCENE,
    seconds: 0,
    streak: 1,
    misses: 0,
    finished: false
  };
}

var state = {
  scene: freshSceneState(0),
  totalScore: 0,
  completed: [false, false, false, false],
  timerId: null
};

function el(id) { return document.getElementById(id); }

function renderPanels() {
  var idx = state.scene.sceneIndex;
  el("panel-a").innerHTML = sceneSvg(idx, false) + '<div class="kb-cursor"></div>';
  el("panel-b").innerHTML = sceneSvg(idx, true) + '<div class="kb-cursor"></div>';
  drawFoundRings();
}

function ringHtml(diff) {
  var left = (diff.x / 400) * 100;
  var top = (diff.y / 300) * 100;
  var size = (diff.r * 1.55 / 400) * 100;
  return '<div class="ring" style="left:' + left + "%;top:" + top +
    "%;width:" + size + "%;aspect-ratio:1\"></div>";
}

function drawFoundRings() {
  var diffs = SCENES[state.scene.sceneIndex].diffs;
  ["panel-a", "panel-b"].forEach(function (id) {
    var panel = el(id);
    panel.querySelectorAll(".ring").forEach(function (n) { n.remove(); });
    diffs.forEach(function (diff, i) {
      if (!state.scene.found[i]) return;
      var holder = document.createElement("div");
      holder.innerHTML = ringHtml(diff);
      panel.appendChild(holder.firstChild);
    });
  });
}

function foundCount() {
  return state.scene.found.filter(Boolean).length;
}

function renderHud(message) {
  var total = SCENES[state.scene.sceneIndex].diffs.length;
  var found = foundCount();
  el("remaining").textContent = String(total - found);
  el("found-count").textContent = found + " / " + total;
  el("timer").textContent = formatTime(state.scene.seconds);
  el("score").textContent = String(state.totalScore);
  el("streak").textContent = "×" + state.scene.streak;
  el("hints-left").textContent = String(state.scene.hintsLeft);
  el("hint-btn").disabled = state.scene.hintsLeft <= 0 || state.scene.finished;
  var dots = "";
  for (var i = 0; i < total; i++) {
    dots += '<span class="dot' + (state.scene.found[i] ? " is-found" : "") + '"></span>';
  }
  el("dots").innerHTML = dots;
  if (message) el("message").textContent = message;
  document.querySelectorAll(".scene-btn").forEach(function (btn, i) {
    btn.classList.toggle("is-active", i === state.scene.sceneIndex);
    btn.classList.toggle("is-done", !!state.completed[i]);
  });
}

function stopTimer() {
  if (state.timerId !== null) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function startTimer() {
  stopTimer();
  state.timerId = setInterval(function () {
    if (state.scene.finished) return;
    state.scene.seconds += 1;
    el("timer").textContent = formatTime(state.scene.seconds);
  }, 1000);
}

function loadScene(sceneIndex, keepScore) {
  if (!keepScore) state.totalScore = state.totalScore;
  state.scene = freshSceneState(sceneIndex);
  kbCursor = { x: 200, y: 150 };
  el("win-overlay").hidden = true;
  renderPanels();
  renderHud("Scene " + (sceneIndex + 1) + ": " + SCENES[sceneIndex].name +
    " — find all " + SCENES[sceneIndex].diffs.length + " differences.");
  startTimer();
}

function showMiss(panel, x, y) {
  panel.classList.remove("shake");
  void panel.offsetWidth;
  panel.classList.add("shake");
  var mark = document.createElement("div");
  mark.className = "miss-x";
  mark.textContent = "✕";
  mark.style.left = ((x / 400) * 100) + "%";
  mark.style.top = ((y / 300) * 100) + "%";
  panel.appendChild(mark);
  setTimeout(function () { mark.remove(); }, 750);
}

function checkPoint(panel, x, y) {
  if (state.scene.finished) return;
  SoundKit.unlock();
  var diffs = SCENES[state.scene.sceneIndex].diffs;
  var hit = findDifferenceAt(diffs, state.scene.found, x, y);
  if (hit >= 0) {
    state.scene.found[hit] = true;
    var gained = pointsForFind(state.scene.streak, state.scene.seconds);
    state.totalScore += gained;
    SoundKit.found(state.scene.streak);
    state.scene.streak = Math.min(state.scene.streak + 1, 5);
    drawFoundRings();
    var left = diffs.length - foundCount();
    if (left === 0) {
      finishScene();
    } else {
      renderHud("Found: " + diffs[hit].label + " (+" + gained + "). " +
        left + (left === 1 ? " difference" : " differences") + " remain.");
    }
  } else {
    state.scene.misses += 1;
    state.scene.seconds += MISS_PENALTY_SECONDS;
    state.scene.streak = 1;
    SoundKit.miss();
    showMiss(panel, x, y);
    renderHud("Not there — +" + MISS_PENALTY_SECONDS + "s penalty. Keep hunting.");
  }
}

function finishScene() {
  state.scene.finished = true;
  state.completed[state.scene.sceneIndex] = true;
  stopTimer();
  SoundKit.win();
  var allDone = state.completed.every(Boolean);
  var isLast = state.scene.sceneIndex === SCENES.length - 1;
  el("win-title").textContent = allDone
    ? "The whole market glows!"
    : "Scene complete!";
  el("win-detail").textContent =
    SCENES[state.scene.sceneIndex].name + " cleared in " +
    formatTime(state.scene.seconds) + " with " + state.scene.misses +
    (state.scene.misses === 1 ? " miss" : " misses") +
    ". Total score: " + state.totalScore + ".";
  el("win-next").textContent = isLast ? "Back to scene 1 →" : "Next scene →";
  el("win-overlay").hidden = false;
  renderHud("All differences found in " + formatTime(state.scene.seconds) + ".");
  el("win-next").focus();
}

function panelPoint(panel, event) {
  var rect = panel.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 400,
    y: ((event.clientY - rect.top) / rect.height) * 300
  };
}

function useHint() {
  if (state.scene.finished || state.scene.hintsLeft <= 0) return;
  SoundKit.unlock();
  var diffs = SCENES[state.scene.sceneIndex].diffs;
  var open = [];
  diffs.forEach(function (d, i) { if (!state.scene.found[i]) open.push(i); });
  if (!open.length) return;
  var pick = open[Math.floor(Math.random() * open.length)];
  state.scene.hintsLeft -= 1;
  state.scene.streak = 1;
  SoundKit.hint();
  ["panel-a", "panel-b"].forEach(function (id) {
    var pulse = document.createElement("div");
    pulse.className = "hint-pulse";
    var d = diffs[pick];
    pulse.style.left = ((d.x / 400) * 100) + "%";
    pulse.style.top = ((d.y / 300) * 100) + "%";
    pulse.style.width = ((d.r * 2.6 / 400) * 100) + "%";
    pulse.style.aspectRatio = "1";
    el(id).appendChild(pulse);
    setTimeout(function () { pulse.remove(); }, 2400);
  });
  renderHud("Hint: look inside the pulsing ring. " +
    state.scene.hintsLeft + " hints left.");
}

/* Keyboard play: arrows move a lantern cursor, Enter/Space checks it. */
var kbCursor = { x: 200, y: 150 };
function drawKbCursor(panel) {
  var cursor = panel.querySelector(".kb-cursor");
  if (!cursor) return;
  cursor.style.left = ((kbCursor.x / 400) * 100) + "%";
  cursor.style.top = ((kbCursor.y / 300) * 100) + "%";
}
function onPanelKey(panel, event) {
  var step = event.shiftKey ? 28 : 12;
  var moved = true;
  if (event.key === "ArrowLeft") kbCursor.x = Math.max(6, kbCursor.x - step);
  else if (event.key === "ArrowRight") kbCursor.x = Math.min(394, kbCursor.x + step);
  else if (event.key === "ArrowUp") kbCursor.y = Math.max(6, kbCursor.y - step);
  else if (event.key === "ArrowDown") kbCursor.y = Math.min(294, kbCursor.y + step);
  else moved = false;
  if (moved) {
    event.preventDefault();
    drawKbCursor(panel);
  } else if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    checkPoint(panel, kbCursor.x, kbCursor.y);
  }
}

function initGame() {
  ["panel-a", "panel-b"].forEach(function (id) {
    var panel = el(id);
    panel.addEventListener("click", function (event) {
      var pt = panelPoint(panel, event);
      kbCursor = { x: pt.x, y: pt.y };
      drawKbCursor(panel);
      checkPoint(panel, pt.x, pt.y);
    });
    panel.addEventListener("keydown", function (event) { onPanelKey(panel, event); });
    panel.addEventListener("focus", function () { drawKbCursor(panel); });
  });
  document.querySelectorAll(".scene-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      SoundKit.unlock();
      SoundKit.click();
      loadScene(Number(btn.getAttribute("data-scene")), true);
    });
  });
  el("hint-btn").addEventListener("click", useHint);
  el("restart-btn").addEventListener("click", function () {
    SoundKit.unlock();
    SoundKit.click();
    loadScene(state.scene.sceneIndex, true);
  });
  el("sound-btn").addEventListener("click", function () {
    var on = !SoundKit.isEnabled();
    SoundKit.setEnabled(on);
    el("sound-btn").textContent = on ? "🔊 Sound on" : "🔇 Sound off";
    el("sound-btn").setAttribute("aria-pressed", String(on));
    if (on) { SoundKit.unlock(); SoundKit.click(); }
  });
  el("win-next").addEventListener("click", function () {
    var next = (state.scene.sceneIndex + 1) % SCENES.length;
    loadScene(next, true);
  });
  el("win-replay").addEventListener("click", function () {
    loadScene(state.scene.sceneIndex, true);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "h" || event.key === "H") useHint();
    if (event.key === "r" || event.key === "R") loadScene(state.scene.sceneIndex, true);
    if (event.key >= "1" && event.key <= "4") loadScene(Number(event.key) - 1, true);
  });
  loadScene(0, true);
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGame);
  } else {
    initGame();
  }
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    formatTime: formatTime,
    findDifferenceAt: findDifferenceAt,
    pointsForFind: pointsForFind,
    freshSceneState: freshSceneState
  };
}
