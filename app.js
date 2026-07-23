(function scoreApp() {
  "use strict";

  const STORAGE_KEY = "doudizhu-scorekeeper-v1";
  const QUICK_DELTAS = [-2, -3, -4, -6, 2, 3, 4, 6];
  const elements = {
    playersGrid: document.querySelector("#playersGrid"),
    historyList: document.querySelector("#historyList"),
    historyCount: document.querySelector("#historyCount"),
    emptyState: document.querySelector("#emptyState"),
    undoButton: document.querySelector("#undoButton"),
    resetButton: document.querySelector("#resetButton"),
    resetDialog: document.querySelector("#resetDialog"),
    confirmReset: document.querySelector("#confirmReset"),
    toast: document.querySelector("#toast"),
  };

  let state = loadState();
  let toastTimer = null;

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved
        ? ScoreEngine.normalizeState(JSON.parse(saved))
        : ScoreEngine.createInitialState();
    } catch (error) {
      return ScoreEngine.createInitialState();
    }
  }

  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      showToast("浏览器未能保存数据，本次计分仍可继续");
    }
  }

  function formatDelta(delta) {
    return delta > 0 ? `+${delta}` : String(delta);
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function playerCardTemplate(player, latestEntry) {
    const isRecent = latestEntry && latestEntry.playerId === player.id;
    const quickButtons = QUICK_DELTAS.map(
      (delta) =>
        `<button class="score-button" type="button" data-action="quick" data-delta="${delta}">${formatDelta(delta)}</button>`,
    ).join("");

    return `
      <article class="player-card${isRecent ? " is-recent" : ""}" data-player-id="${player.id}">
        <div class="name-wrap">
          <label class="sr-only" for="name-${player.id}">玩家姓名</label>
          <input class="player-name" id="name-${player.id}" maxlength="12" value="${escapeHtml(player.name)}" aria-label="编辑${escapeHtml(player.name)}的姓名" />
          <svg class="edit-mark" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m4 16-1 5 5-1L19 9l-4-4L4 16Z"/><path d="m13 7 4 4"/>
          </svg>
        </div>
        <div class="score-stage" aria-live="polite">
          <span class="score${player.score < 0 ? " is-negative" : ""}">${player.score}</span>
          <span class="recent-change">${isRecent ? formatDelta(latestEntry.delta) : ""}</span>
        </div>
        <div class="quick-controls" aria-label="${escapeHtml(player.name)}快捷加减分">
          ${quickButtons}
        </div>
        <div class="custom-controls">
          <label class="custom-label" for="custom-${player.id}">自定义分数</label>
          <div class="custom-row">
            <input class="custom-input" id="custom-${player.id}" type="number" inputmode="decimal" min="0.01" step="any" placeholder="输入分数…" aria-label="${escapeHtml(player.name)}自定义分数" />
            <button class="custom-action custom-action--minus" type="button" data-action="custom-minus">减分</button>
            <button class="custom-action custom-action--plus" type="button" data-action="custom-plus">加分</button>
          </div>
        </div>
      </article>`;
  }

  function renderPlayers() {
    const latestEntry = state.history[state.history.length - 1];
    elements.playersGrid.innerHTML = state.players
      .map((player) => playerCardTemplate(player, latestEntry))
      .join("");
  }

  function historyItemTemplate(entry) {
    const time = new Date(entry.timestamp).toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const deltaClass = entry.delta > 0 ? "is-positive" : "is-negative";
    return `
      <li class="history-item">
        <time class="history-time" datetime="${new Date(entry.timestamp).toISOString()}">${time}</time>
        <span class="history-player">${escapeHtml(entry.playerName)}</span>
        <span class="history-delta ${deltaClass}">${formatDelta(entry.delta)}</span>
        <span class="history-total">当前：${entry.scoreAfter}</span>
      </li>`;
  }

  function renderHistory() {
    const entries = [...state.history].reverse();
    elements.historyList.innerHTML = entries.map(historyItemTemplate).join("");
    elements.emptyState.hidden = entries.length > 0;
    elements.historyList.hidden = entries.length === 0;
    elements.historyCount.textContent = `${entries.length} 条`;
    elements.undoButton.disabled = entries.length === 0;
  }

  function render() {
    renderPlayers();
    renderHistory();
  }

  function applyDelta(playerId, delta) {
    try {
      state = ScoreEngine.changeScore(state, playerId, delta);
      persistState();
      render();
    } catch (error) {
      showToast(error.message);
    }
  }

  function getCard(target) {
    return target.closest(".player-card");
  }

  elements.playersGrid.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const card = getCard(button);
    const playerId = card.dataset.playerId;
    const action = button.dataset.action;

    if (action === "quick") {
      applyDelta(playerId, Number(button.dataset.delta));
      return;
    }

    const input = card.querySelector(".custom-input");
    const amount = Number(input.value);
    if (!Number.isFinite(amount) || amount <= 0) {
      showToast("请先输入大于 0 的分数");
      input.focus();
      return;
    }

    applyDelta(playerId, action === "custom-minus" ? -amount : amount);
    input.value = "";
    input.focus();
  });

  elements.playersGrid.addEventListener("keydown", (event) => {
    if (!event.target.matches(".custom-input") || event.key !== "Enter") return;
    event.preventDefault();
    event.target.closest(".custom-row").querySelector('[data-action="custom-plus"]').click();
  });

  function savePlayerName(input) {
    const card = getCard(input);
    const playerId = card.dataset.playerId;
    const previousName = state.players.find((player) => player.id === playerId).name;
    state = ScoreEngine.renamePlayer(state, playerId, input.value);
    const updatedName = state.players.find((player) => player.id === playerId).name;
    persistState();
    if (updatedName !== input.value) input.value = updatedName;
    if (updatedName !== previousName) renderHistory();
  }

  elements.playersGrid.addEventListener("change", (event) => {
    if (event.target.matches(".player-name")) savePlayerName(event.target);
  });

  elements.playersGrid.addEventListener("keydown", (event) => {
    if (!event.target.matches(".player-name") || event.key !== "Enter") return;
    event.preventDefault();
    event.target.blur();
  });

  elements.undoButton.addEventListener("click", () => {
    const lastEntry = state.history[state.history.length - 1];
    if (!lastEntry) return;
    state = ScoreEngine.undoLastChange(state);
    persistState();
    render();
    showToast(`已撤销 ${lastEntry.playerName} ${formatDelta(lastEntry.delta)}`);
  });

  elements.resetButton.addEventListener("click", () => {
    if (typeof elements.resetDialog.showModal === "function") {
      elements.resetDialog.showModal();
    } else if (window.confirm("确定清空全部分数和计分记录吗？")) {
      resetAllScores();
    }
  });

  function resetAllScores() {
    state = ScoreEngine.resetScores(state);
    persistState();
    render();
    showToast("分数和计分记录已清零");
  }

  elements.confirmReset.addEventListener("click", resetAllScores);

  elements.resetDialog.addEventListener("click", (event) => {
    if (event.target === elements.resetDialog) elements.resetDialog.close("cancel");
  });

  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elements.toast.classList.remove("is-visible"), 2400);
  }

  render();
})();
