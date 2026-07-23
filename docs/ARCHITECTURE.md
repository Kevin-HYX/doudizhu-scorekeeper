# 架构与数据模型

斗地主计分器是一个纯静态单页应用。页面、样式、交互和数据处理全部在浏览器中完成，不依赖服务器或数据库。

## 模块

### `index.html`

定义页面语义结构，包括三名玩家的计分区域、计分记录、重置确认对话框和状态提示。

### `styles.css`

提供牌桌风格的视觉系统、桌面与移动端响应式布局、键盘焦点状态和减少动画偏好支持。

### `score-engine.js`

负责纯数据操作：

- 创建和校正状态
- 加减分
- 玩家改名
- 撤销最近一次操作
- 重新开始计分

它不依赖 DOM，可以直接在 Node.js 中测试。

### `app.js`

负责页面渲染、用户输入、事件处理以及将状态写入 `localStorage`。

## 状态结构

```js
{
  version: 1,
  players: [
    { id: "player-1", name: "玩家一", score: 0 },
    { id: "player-2", name: "玩家二", score: 0 },
    { id: "player-3", name: "玩家三", score: 0 }
  ],
  history: [
    {
      id: "唯一标识",
      playerId: "player-1",
      playerName: "玩家一",
      delta: 4,
      scoreAfter: 4,
      timestamp: 1784822400000
    }
  ]
}
```

历史记录最多保留 500 条，避免浏览器本地存储无限增长。

## 数据流

```text
用户操作
  → app.js 读取按钮或输入
  → score-engine.js 生成新状态
  → app.js 保存到 localStorage
  → 重新渲染玩家分数与计分记录
```

## 边界

该项目不负责斗地主规则判定、身份管理、多人实时同步或云端备份。领域词汇与边界记录在根目录的 [`CONTEXT.md`](../CONTEXT.md)。
