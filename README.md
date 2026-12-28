# AI 赋能 · 高中物理模型

一个静态网站：**模型库 + 知识点 + 分析步骤 + 典型例题 + AI 一步步辅导 + 配套动图**。

## 当前内容

- 48 个高中物理高频模型
- 7 个板块：力学与运动、能量与动量、电场与电路、磁场与电磁感应、机械振动与波、热光近代、实验与图像
- 144 个知识点（每个模型 3 个）
- 48 道典型例题，**每道例题都配有动图或静态示意图**
- 18 个配套动图 + 30 张静态模型示意图（流体冲击、整体法、传送带、板块、弹簧、平抛、圆周、磁场、单杆、气体、光电效应等）
- 1 个常驻 AI 小助手：模型问答、知识点确认、分步辅导、可选接入在线大模型

## 模型清单

### 力学与运动（17）
匀变速直线运动、追及相遇、受力分析、整体法与隔离法、动态平衡、斜面模型、传送带模型、板块模型、弹簧模型、平抛与类平抛、圆周运动、万有引力与卫星变轨、自由落体与竖直上抛、超重与失重、运动的合成与分解、轻绳与轻杆、双星模型

### 能量与动量（9）
机车启动、动能定理与多过程、机械能守恒、功能关系与摩擦生热、动量定理与流体模型、碰撞模型、反冲与人船模型、子弹打木块、滑块—圆弧槽模型

### 电场与电路（5）
电场力平衡与库仑定律、带电粒子在电场中的加速与偏转、电容器动态、动态电路、电学实验（伏安法）

### 磁场与电磁感应（7）
带电粒子在磁场中的圆周运动、复合场与回旋加速器、电磁感应单杆、电磁感应双杆、变压器与远距离输电、交变电流与有效值、速度选择器与质谱仪

### 机械振动与波（2）
简谐运动与单摆、机械波

### 热光近代（7）
气体状态变化与气缸活塞、光的折射与全反射、光电效应、原子能级跃迁、热力学第一定律、光的干涉与衍射、原子核衰变与核反应

### 实验与图像（1）
打点计时器纸带

## 本地运行

不需要安装前端依赖。需要 Node.js：

```bash
cd model-site
node server.js
```

浏览器打开：

```text
http://127.0.0.1:5173/
```

也可以直接用 VS Code 的 Live Server 打开 `index.html`。

## 目录结构

```text
model-site/
├── index.html
├── favicon.svg
├── server.js
├── css/style.css
├── img/figures/             30 张静态模型示意图（同名 SVG）
└── js/
    ├── data-mechanics.js     力学与运动主体
    ├── data-mechanics-extra.js  力学补充（自由落体、超重失重、渡河、绳杆、双星）
    ├── data-energy.js        能量与动量主体
    ├── data-energy-extra.js  能量补充（子弹打木块、圆弧槽）
    ├── data-electric.js      电场与电路
    ├── data-magnetic.js      磁场与电磁感应主体
    ├── data-magnetic-extra.js   磁场补充（交流电、速度选择器、质谱仪）
    ├── data-thermal.js       热光近代主体
    ├── data-thermal-extra.js 热学、光学、近代补充
    ├── data-experiment.js    实验与图像
    ├── data-vibration.js     机械振动与波
    ├── methods.js            知识方法（8 组通用方法）
    ├── models.js             合并数据、分组、给 AI 兼容字段
    ├── anim.js               18 个内联 SVG / SMIL 动图
    ├── assistant.js          AI 本地知识库问答 + 可选在线模型
    └── app.js                页面交互、模型弹窗、辅导、抽题
```

## 增加一个模型

1. 在对应板块的 `js/data-*.js` 里追加一个对象，至少包含：

```js
{
  id: "unique-id",
  name: "模型名",
  en: "English Name",
  one: "一句话方法论",
  keywords: ["关键词1", "关键词2"],
  desc: "模型说明",
  signals: ["识别信号1", "识别信号2"],
  knowledge: [{ name: "知识点", desc: "解释" }],
  methodSteps: [{ title: "步骤标题", desc: "步骤解释" }],
  formulas: [["公式", "公式说明"]],
  pitfalls: ["常见误区"],
  related: ["要关联的模型id"],
  anim: "fluid", // 可为空；有就填 anim.js 里已有的类型
  example: {
    type: "计算",
    level: "中档",
    q: "题目",
    answer: "答案",
    analysis: "解析",
    errors: [{ k: ["常见错误答法"], why: "为什么错" }],
    steps: [{ hint: "这一步提示", why: "原因和结果", keys: ["答题关键词"] }]
  }
}
```

2. 如果新建了板块，要在 `js/models.js` 的 `GROUPS` 里加上对应分组。
3. 如果要新增动图，在 `js/anim.js` 里加一个 `fns.xxx = () => wrap("xxx", ...)`，然后模型里写 `anim: "xxx"`。
4. 没有动图的模型会自动读取 `img/figures/<id>.svg` 作为模型示意图；新增模型时请放一张同名 SVG，或者给它配 `anim`。
5. 刷新页面即可。AI 会自动把这个模型加入知识库；题库和随机抽题会自动读取它的例题。

## AI 小助手

- 默认使用本地知识库：`assistant.js` 里包含模型卡、FAQ、常见提问模式和辅导逻辑。
- 页面右上角齿轮可填写 OpenAI 兼容接口、模型名、API Key。
- API Key 只保存在浏览器 `localStorage`，不会上传到本页之外的任何位置。
- 模型详情里的「AI 讲解这个模型」、例题里的「AI 一步步带我」都会带着当前模型上下文。
- 例题辅导流程：模型识别与知识点 → 知识点确认 → 学生先说思路 → 一步一步提示 → 答案与解析。

## 部署到 GitHub Pages

1. 新建仓库，例如 `physics-models`。
2. 把本目录里的静态文件上传到仓库根目录（`index.html` 必须在根目录）：`index.html`、`css/`、`js/`、`img/`、`favicon.svg`、`README.md`。`server.js` 只用于本地运行，GitHub Pages 不需要，可不上传。
3. 仓库 `Settings → Pages`，Source 选择 `Deploy from a branch`，分支 `main`，目录 `/ (root)`。
4. 等一两分钟后访问 `https://你的用户名.github.io/physics-models/`。

## 说明

- 动图使用内联 SVG + SMIL / CSS；静态模型示意图使用 `img/figures/*.svg`，全部离线可用。
- 静态页面不收集学生数据；不配置 API Key 时所有回答都在本地浏览器内生成。
- 题目、解析、动图和示意图为教学示意，若用于正式发布，建议再按本校教材版本和学情审一遍。
