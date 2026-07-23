# 斗地主计分器

[![在线体验](https://img.shields.io/badge/在线体验-dizhu.kevinspace.org.cn-0f4937)](https://dizhu.kevinspace.org.cn)
[![技术栈](https://img.shields.io/badge/技术栈-HTML%20%2F%20CSS%20%2F%20JavaScript-ba302b)](#技术说明)
[![许可证](https://img.shields.io/badge/许可证-MIT-242421)](LICENSE)

一个为三人斗地主牌局准备的轻量手动计分器。无需注册、没有后端服务，也不自动判断地主、农民、底分或倍数；三名玩家可以直接加减分，并随时查看或撤销计分记录。

**在线使用：** [https://dizhu.kevinspace.org.cn](https://dizhu.kevinspace.org.cn)

![斗地主计分器界面](docs/images/scorekeeper.png)

## 功能

- 固定支持三名玩家，姓名可以随时修改
- 提供 `-2`、`-3`、`-4`、`-6` 和 `+2`、`+3`、`+4`、`+6` 快捷按钮
- 支持输入任意大于 `0` 的自定义分数
- 自动记录操作时间、玩家、分数变化和操作后的总分
- 支持撤销最后一次计分操作
- “重新开始”会清空分数和记录，同时保留玩家姓名
- 自动保存到浏览器本地，刷新或关闭页面后仍可继续
- 适配桌面电脑、平板和手机

## 使用方法

### 在线使用

直接打开 [dizhu.kevinspace.org.cn](https://dizhu.kevinspace.org.cn)。

### 本地使用

克隆仓库后双击 `index.html` 即可，不需要安装依赖：

```powershell
git clone https://github.com/Kevin-HYX/doudizhu-scorekeeper.git
cd doudizhu-scorekeeper
Start-Process .\index.html
```

## 计分约定

本项目只记录“某位玩家增加或减少多少分”，不内置斗地主结算规则。每次点击快捷按钮或提交自定义分数，都会形成一条独立的计分记录。

| 操作 | 结果 |
| --- | --- |
| 快捷加分 | `+2`、`+3`、`+4`、`+6` |
| 快捷减分 | `-2`、`-3`、`-4`、`-6` |
| 自定义分数 | 输入正数，再选择“加分”或“减分” |
| 撤销上一步 | 回退最近一次计分操作 |
| 重新开始 | 保留姓名，清空分数和全部记录 |

## 数据与隐私

所有玩家姓名、分数和计分记录都保存在当前浏览器的 `localStorage` 中：

- 不会上传计分数据
- 不使用 Cookie、统计脚本或第三方接口
- 更换浏览器、使用无痕模式或清理站点数据后，原记录不会自动迁移

## 技术说明

项目使用原生 HTML、CSS 和 JavaScript，无构建步骤、无运行时依赖：

```text
.
├── index.html                 # 页面结构
├── styles.css                # 视觉样式和响应式布局
├── app.js                    # 页面交互与本地保存
├── score-engine.js           # 可独立测试的计分状态模型
├── tests/
│   └── score-engine.test.js  # Node.js 自动测试
├── docs/
│   ├── ARCHITECTURE.md       # 架构与数据模型
│   ├── DEPLOYMENT.md         # 部署与域名说明
│   └── images/
│       └── scorekeeper.png   # README 实际界面截图
├── CONTEXT.md                # 项目领域词汇
└── vercel.json               # Vercel 与安全响应头配置
```

## 测试

需要 Node.js 18 或更高版本：

```powershell
node .\tests\score-engine.test.js
```

测试覆盖初始状态、加减分、撤销、重新开始、玩家改名和异常输入。

## 文档

- [架构与数据模型](docs/ARCHITECTURE.md)
- [部署与自定义域名](docs/DEPLOYMENT.md)
- [领域词汇](CONTEXT.md)
- [贡献指南](CONTRIBUTING.md)
- [安全说明](SECURITY.md)

## 许可证

本项目采用 [MIT License](LICENSE)。
