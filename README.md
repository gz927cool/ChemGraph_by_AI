# ChemGraph · 化学品危险应急处置知识图谱

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white) ![FastAPI](https://img.shields.io/badge/FastAPI-latest-009688?logo=fastapi&logoColor=white) ![SQLite](https://img.shields.io/badge/SQLite-数据库-003B57?logo=sqlite&logoColor=white)
![Built with AI](https://img.shields.io/badge/代码-由_AI_生成-8A2BE2)

基于 MSDS（物质安全数据表）数据构建的化学品危险应急处置知识图谱展示网站：化学品检索、危险特征多维统计分析、禁忌关系交互图谱，一页式呈现。

这个项目同时是一次 **vibecoding 实验**的产物 —— 我全程以"纯新手"身份参与：不写一行代码、不指定实现细节，只提出表象层面的需求，看借助 AI 能把一个完整的前后端项目做到什么程度。

---

## 这是什么

| 层面 | 内容 |
|------|------|
| 产品 | 一个化学品危险应急处置知识图谱网站（检索 / 数据分析 / 交互图谱） |
| 实验 | 一次 vibecoding 能力探索：人类只提"表象需求"，其余全部交给 AI |

**覆盖数据规模**：51 种化学品 · 158 条禁忌（不相容）关系 · 11 个危险分类
（腐蚀品、易燃液体、剧毒品、氧化剂、有毒气体、遇湿易燃、爆炸品、有毒液体、有害品、易燃气体、有毒品）

## 功能特性

- **化学品智能检索** —— 按名称、英文名、CAS 号、分子式模糊搜索，按 11 类危险分类筛选，卡片式结果展示
- **数据分析面板** —— 基于 ECharts 的多维度统计：危险特征、分类分布、禁忌关系
- **交互式知识图谱** —— 可视化化学品之间的禁忌与关联关系，点击节点查看详情
- **应急处置详情** —— 每种化学品覆盖：基本信息、外观/闪点/沸点、危险性的、禁忌物、消防处置、泄漏处置、四类急救措施（皮肤/眼睛/吸入/摄入）
- **动效首页** —— 仿 Antigravity 官网风格的滚动动效与统计数字展示（GSAP 驱动）

## 实验设定与过程

### 规则

- **我的角色**：站在纯新手立场，只描述"想要什么"和"哪里不对劲"，不写代码、不读代码细节
- **AI 的角色**：数据收集与整理、技术选型、架构设计、前后端实现、问题排查与修复

### 需求是怎么"提"的

整个项目从一个一句话需求冷启动:

> 收集"MSDS"数据，将其整理为"化学品危险应急处置"知识图谱，至少包含化学品基本信息、化学品禁忌关系、化学品处置措施等信息。并设计一个针对该知识图谱展示的网站。要求仿照 antigravity 官网页面的风格，注意是"风格"！设计整个网页，要求主页动效，检索模块，数据分析，数据图表，实施图谱交互页面，整个页面使用简体中文

后续反馈也全部保持在表象层面，例如：

> 存在两个问题：①化学品数量严重不足，你需要找到一份完整的MSDS数据并处理后加入数据中。②数据分析页面没有显示任何内容

> 继续优化，注意代码的结构性，要可修改、可维护

### 过程演进

1. **一句话需求 → 静态 Demo**：AI 收集并整理 MSDS 数据，产出单文件式 HTML/JS/CSS 知识图谱演示页
2. **Demo → 全栈重构**：提出"变成完整、可落地、可维护的真实项目"，并确认方向：React 前端 + Python (FastAPI) 后端 + SQLite，不引入 Redis / Elasticsearch 等重型组件 —— 这是人类在关键决策点上给出的少数方向性输入之一
3. **新手式反馈驱动修复**：重构后出现的所有问题都只以表象描述反馈（"界面刷新不出来，闪一下就没内容了""首页不正常，没有内容只有背景"），由 AI 自行定位根因并修复 —— 其中 GSAP × React 严格模式、ECharts 挂载时机、CSS 初始态三类典型坑被完整踩过一轮
4. **复盘沉淀**：让 AI 把整个交互过程总结为可复用指令，形成 [docs/REFACTORING_AGENT_INSTRUCTIONS.md](docs/REFACTORING_AGENT_INSTRUCTIONS.md)（"静态原型 → 全栈重构"的 AI Agent SOP）

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | React 19 · Vite · GSAP（滚动动效）· ECharts（统计图表）· axios |
| 后端 | Python FastAPI · SQLAlchemy 2 · uvicorn |
| 数据 | MSDS 数据（`data.json`）→ `seed.py` 导入 → SQLite |
| 工具链 | 前端 npm，后端 uv |

## 快速开始

前置要求：Python 3.13+（推荐 [uv](https://docs.astral.sh/uv/)）、Node.js 18+

```bash
# 1) 启动后端（首次需先导入数据）
cd backend
uv sync                        # 安装依赖
uv run python seed.py          # 导入 data.json 到 SQLite（幂等，已导入会跳过）
uv run uvicorn main:app --reload   # http://localhost:8000 ，API 文档 /docs

# 2) 启动前端（另开终端）
cd frontend
npm install
npm run dev                    # http://localhost:5173
```


## 项目结构

```
all-files/
├── backend/                  # FastAPI 后端
│   ├── main.py               # API 入口
│   ├── models.py             # SQLAlchemy 模型（Chemical / Incompatibility）
│   ├── schemas.py            # Pydantic 响应模型
│   ├── database.py           # 数据库会话
│   ├── seed.py               # data.json → SQLite 导入脚本
│   ├── data.json             # MSDS 整理后的数据
│   └── pyproject.toml        # uv 依赖配置
├── frontend/                 # React 前端
│   └── src/
│       ├── App.jsx           # 页面骨架 + GSAP 动效 + 检索/筛选
│       ├── components/
│       │   ├── Analysis.jsx      # ECharts 数据分析
│       │   ├── GraphCanvas.jsx   # 知识图谱交互画布
│       │   └── DetailPanel.jsx   # 化学品详情侧栏
│       └── services/api.js   # axios API 客户端
├── docs/                     # 实验记录 —— 本仓库最值得看的部分
│   ├── 初步构建指令.md         # 原始提示词存档
│   ├── 总结指令.md
│   └── REFACTORING_AGENT_INSTRUCTIONS.md   # AI 复盘的"原型→全栈"SOP
└── README.md
```

## 基于本次实验的几点观察

> 以下是基于当前经历的主观观察，供参考。

1. **执行可以完全下放**。从数据收集、技术选型、架构到前后端编码，AI 可以在几乎没有技术输入的情况下独立完成，交付一个真实可跑的全栈应用。
2. **人类最难被替代的是"验收"**。"数据分析页面没有显示任何内容""首页只有背景"这类一眼可辨的表象反馈，配合自然语言就足以驱动 AI 定位并修复深层 bug（哪怕根因藏在 GSAP 与 React 严格模式的冲突里）。
3. **AI 有自己会踩的坑，但也能自己总结**。三类白屏根因事后被 AI 整理成了给下一个 Agent 的 SOP —— 错误可以复现，经验也可以复用。
4. **人的价值收敛到少数关键决策**。项目后期，人类的输入集中在"要不要重构、用什么栈、不引入哪些组件"这类方向性判断上，其余全部交给 AI。

## 免责声明

- 本项目代码由 AI 生成，人类仅以"新手验收"的方式参与，未经严格的工程审查，仅供学习交流
- 化学品数据由 AI 收集整理，**仅供参考，实际应急处置请以官方 MSDS 为准**
- 本项目不构成任何应急处置依据

## 许可证

[MIT](LICENSE)
