"use strict";

const assert = require("node:assert/strict");
const engine = require("../score-engine.js");

function test(name, run) {
  try {
    run();
    console.log(`通过：${name}`);
  } catch (error) {
    console.error(`失败：${name}`);
    throw error;
  }
}

test("初始状态固定包含三名零分玩家", () => {
  const state = engine.createInitialState();
  assert.equal(state.players.length, 3);
  assert.deepEqual(state.players.map((player) => player.score), [0, 0, 0]);
  assert.equal(state.history.length, 0);
});

test("可以对任意玩家手动加减分并生成记录", () => {
  let state = engine.createInitialState();
  state = engine.changeScore(state, "player-2", 5, 1000);
  state = engine.changeScore(state, "player-2", -1, 2000);
  assert.equal(state.players[1].score, 4);
  assert.equal(state.history.length, 2);
  assert.equal(state.history[1].delta, -1);
  assert.equal(state.history[1].scoreAfter, 4);
});

test("撤销只回退最后一次计分操作", () => {
  let state = engine.createInitialState();
  state = engine.changeScore(state, "player-1", 10, 1000);
  state = engine.changeScore(state, "player-3", -5, 2000);
  state = engine.undoLastChange(state);
  assert.deepEqual(state.players.map((player) => player.score), [10, 0, 0]);
  assert.equal(state.history.length, 1);
});

test("重新开始保留姓名但清空分数和记录", () => {
  let state = engine.createInitialState();
  state = engine.renamePlayer(state, "player-1", "小王");
  state = engine.changeScore(state, "player-1", 10, 1000);
  state = engine.resetScores(state);
  assert.equal(state.players[0].name, "小王");
  assert.equal(state.players[0].score, 0);
  assert.equal(state.history.length, 0);
});

test("空姓名会恢复成默认玩家名", () => {
  let state = engine.createInitialState();
  state = engine.renamePlayer(state, "player-3", "   ");
  assert.equal(state.players[2].name, "玩家三");
});

test("零分和非数字计分会被拒绝", () => {
  const state = engine.createInitialState();
  assert.throws(() => engine.changeScore(state, "player-1", 0));
  assert.throws(() => engine.changeScore(state, "player-1", Number.NaN));
});
