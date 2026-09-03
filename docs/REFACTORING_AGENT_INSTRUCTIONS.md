# 前端原型至全栈项目重构指南 (AI Agent SOP)

本文档整理了将一个“纯静态 HTML/JS/CSS 知识图谱前端演示原型（Demo）”重构为“独立前后端分离、可维护的现代化全栈项目”的完整交互过程与执行指令体系。

此指南可作为**后续其他 AI Agent 接收类似重构任务时的标准操作程序（Standard Operating Procedure, SOP）**。

---

## 1. 任务背景与核心目标指令汇总

在本次实战中，人类用户输入了以下关键指令序列：

1. **架构咨询与方案定调**
   > *"当前项目是一个危化品应急知识图谱 Demo，我希望把它变成一个完整、可落地、现上可有、可维护的真实项目。请问我是否需要升级改造，应该如何升级改造。"*
2. **确定技术栈并启动重构**
   > *"前端使用 React，后端使用 Python (FastAPI)，关系库使用 SQLite。暂不考虑引入 Redis、ElasticSearch 这样的重磅组件。现在请你开始重构。"*
3. **保持 UI 原汁原味与功能对齐**
   > *"你遗失了很多页面，请参考原有实现中的页面，在呈现内容上尽可能和原 index.html 所呈现的内容保持一致。"*
4. **服务部署与启动**
   > *"启动服务"*
5. **处理重构后出现的典型 BUG (白屏/依赖引用/动画库冲突)**
   > *"界面刷新不出来，闪一下就没内容了"* （GSAP 严格模式冲突导致）
   > *"我刷新了，仍出现白屏的问题"* （Echarts 配置中因为变量名拼写引发抛错）
   > *"错误提示消失了，其他内容都正常显示，但是首页不正常，没有内容只有背景"* （CSS 隐藏策略引发，缺少动画唤醒）

---

## 2. 给其他 AI Agent 的重构执行清单 (Actionable SOP)

当其他 AI Agent 接收到**将静态页面完全迁移至前端框架+后端关系库**的操作需求时，需要严格遵循以下步骤并避开实战踩过的坑：

### 阶段一：前期调研与环境拆解
1. **摸清原项目结构**：通读原初版的 `index.html` 以及核心资源文件（如本案例的 `chemdata.js`, `app.js`, `styles.css`, `config.js`），了解有哪些版块以及其依赖关系。
2. **提取底层业务数据**：对于硬编码的数据常量（如 JSON/Array），立即写脚本（Node.js或Python）将其提取并导出为标准的 `data.json` 形式，以便后续数据库复用。

### 阶段二：后端建设 (FastAPI + SQLite)
1. **编写 Database Layer**：使用 SQLAlchemy 等 ORM 建立 `models.py`，根据原 `data.json` 中的字段声明对应数据类型（例如 `Column(JSON)` 存放字符串数组）。
2. **编写数据迁移角本 (Migration / Seed)**：实现一个 `seed.py`，通过监听数据库表是否为空，在首次运行时自动读取 `data.json` 并用 `db.add()` 执行批量 INSERT，彻底解决强耦合。
3. **编写服务层 (REST API)**：构建带分页、查询功能和获取 Graph 节点映射的 RESTful APIs（如 `/api/chemicals`, `/api/chemicals/{id}`, `/api/graph` 等）。确保处理跨域 (CORS) 允许前端请求。

### 阶段三：前端全栈化建设 (React / Vite)
1. **保留视觉基因**：**绝对不要**草率地使用 TailwindCSS 或其它UI组件库来强行替换原版手绘的设计体系！把原来的 `styles.css` 一字不落地迁移至 `index.css`，以此保证最大程度上的视觉还原。
2. **组件化 DOM 树**：按照原 HTML 页面的锚点，划分为不同的 JSX/TSX 组件（例如 `Hero.jsx`, `Search.jsx`, `Analysis.jsx`, `GraphCanvas.jsx`, `DetailPanel.jsx` 等），用 React Hook 代替原 VanillaJS 的 DOM 操作来控制显隐状态。
3. **连接后端数据**：将数据源由硬编码数组平替为 `axios.get(API_URL)`，并在主应用 (`App.jsx`) 的初始 `useEffect` 中打通。

### 阶段四：高频陷阱排查（⚠️ 核心经验）
如果有动画、图表渲染等重型第三方操作参与，重构完成后非常容易“白屏”，Agent需提前防范以下 3 大元凶：

1. **GSAP + React 严格模式 (Strict Mode) 陷阱**
   * **现象**：元素闪烁一瞬后彻底消失并导致页面留白。
   * **原理**：严格模式下 `useEffect` 执行两次。`gsap.from({opacity: 0})` 在第二次执行时提取到的“当前状态”变成了 0，从而导致永久隐身。
   * **规避做法**：必须使用 `gsap.context()` 对清理周期进行接管（返回 `ctx.revert()`），同时尽可能以 `gsap.fromTo` 强制声明启止状态替代 `gsap.from`。
2. **依赖图表库的挂载时机 (ECharts 异常)**
   * **现象**：渲染组件因为对象未定义报错，进而触发 React 卸载整个 DOM 树。
   * **原理**：将老版 JS 重构为 JSX 时容易引发变量传递缩写（如想传递 `indicators` 数组，写成 Echarts 结构时误写为简写的 `indicator,` 导致 ReferenceError 崩溃）。
   * **规避做法**：仔细检查 Echarts 和第三方 Canvas 配置体内调用的变量引用域。同时添加基于 `elementRef.current` 和数据源长度 `length > 0` 的边界守卫钩子，防止提前渲染抛错。
3. **“不翼而飞”的 CSS 初始状态 (CSS Opacity 失效)**
   * **现象**：页面部分版块无数据（如首屏仅留有背景图和按钮，不显示标题或内容）。
   * **原理**：原版 HTML 中极有可能在 CSS 设置了 `opacity: 0` 和 `transform` 动画。若移植到 React 时移除了挂载动画且未清除 CSS，其将处于不可见状态。
   * **规避做法**：如果原组件带进场特效，在 React 内一定要恢复挂载其对应的 Timeline，或者在 JSX 利用 `style={{opacity: 1}}` 将原样式强制盖掉。

### 阶段五：交付验收
* **交叉验证**：重新比较原版的 `index.html`，检查是否缺少统计面板、背景 Blob 节点、过滤器、Legend 图例侧边栏等边缘视觉元素。
* **确认启停**：确认前后端均处于正常守护进程运行 (Vite local URL / Uvicorn Server URL) 并在交付时提供控制命令。

---
最后，对于 AI Agent 而言，不要假设用户需要“简化版”重构——如果在要求中明确“可落地”，应当把搜索、分页过滤逻辑、数据模型连通全部一刀切做到位。
