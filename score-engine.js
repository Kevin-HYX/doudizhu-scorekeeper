(function scoreEngineModule(globalScope) {
  "use strict";

  const DEFAULT_NAMES = ["玩家一", "玩家二", "玩家三"];
  const MAX_HISTORY = 500;

  function createInitialState(names = DEFAULT_NAMES) {
    return {
      version: 1,
      players: DEFAULT_NAMES.map((fallbackName, index) => ({
        id: `player-${index + 1}`,
        name: cleanName(names[index], fallbackName),
        score: 0,
      })),
      history: [],
    };
  }

  function cleanName(value, fallback) {
    const normalized = typeof value === "string" ? value.trim().slice(0, 12) : "";
    return normalized || fallback;
  }

  function normalizeState(candidate) {
    if (!candidate || !Array.isArray(candidate.players) || candidate.players.length !== 3) {
      return createInitialState();
    }

    const state = createInitialState(candidate.players.map((player) => player && player.name));
    state.players = state.players.map((player, index) => {
      const score = Number(candidate.players[index] && candidate.players[index].score);
      return { ...player, score: Number.isFinite(score) ? score : 0 };
    });
    state.history = Array.isArray(candidate.history)
      ? candidate.history.filter(isValidHistoryEntry).slice(-MAX_HISTORY)
      : [];
    return state;
  }

  function isValidHistoryEntry(entry) {
    return Boolean(
      entry &&
        typeof entry.id === "string" &&
        typeof entry.playerId === "string" &&
        typeof entry.playerName === "string" &&
        Number.isFinite(Number(entry.delta)) &&
        Number(entry.delta) !== 0 &&
        Number.isFinite(Number(entry.scoreAfter)) &&
        Number.isFinite(Number(entry.timestamp)),
    );
  }

  function changeScore(state, playerId, delta, timestamp = Date.now()) {
    const numericDelta = Number(delta);
    if (!Number.isFinite(numericDelta) || numericDelta === 0) {
      throw new Error("分值必须是非零数字");
    }

    const playerIndex = state.players.findIndex((player) => player.id === playerId);
    if (playerIndex === -1) {
      throw new Error("找不到玩家");
    }

    const players = state.players.map((player, index) =>
      index === playerIndex ? { ...player, score: player.score + numericDelta } : { ...player },
    );
    const changedPlayer = players[playerIndex];
    const historyEntry = {
      id: `${timestamp}-${playerId}-${Math.random().toString(36).slice(2, 8)}`,
      playerId,
      playerName: changedPlayer.name,
      delta: numericDelta,
      scoreAfter: changedPlayer.score,
      timestamp,
    };

    return {
      ...state,
      players,
      history: [...state.history, historyEntry].slice(-MAX_HISTORY),
    };
  }

  function renamePlayer(state, playerId, newName) {
    const playerIndex = state.players.findIndex((player) => player.id === playerId);
    if (playerIndex === -1) {
      throw new Error("找不到玩家");
    }

    const fallback = DEFAULT_NAMES[playerIndex];
    return {
      ...state,
      players: state.players.map((player, index) =>
        index === playerIndex ? { ...player, name: cleanName(newName, fallback) } : { ...player },
      ),
    };
  }

  function undoLastChange(state) {
    const lastEntry = state.history[state.history.length - 1];
    if (!lastEntry) return state;

    return {
      ...state,
      players: state.players.map((player) =>
        player.id === lastEntry.playerId
          ? { ...player, score: player.score - Number(lastEntry.delta) }
          : { ...player },
      ),
      history: state.history.slice(0, -1),
    };
  }

  function resetScores(state) {
    return createInitialState(state.players.map((player) => player.name));
  }

  const api = {
    createInitialState,
    normalizeState,
    changeScore,
    renamePlayer,
    undoLastChange,
    resetScores,
  };

  globalScope.ScoreEngine = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
