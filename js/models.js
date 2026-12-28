const GROUPS = [
  {
    id: "mechanics",
    name: "力学与运动",
    short: "力",
    color: "#C8372D",
    desc: "受力、运动过程、临界与连接体",
    models: MODELS_MECHANICS.concat(MODELS_MECHANICS_EXTRA)
  },
  {
    id: "energy",
    name: "能量与动量",
    short: "能",
    color: "#D97706",
    desc: "功、能、动量与守恒",
    models: MODELS_ENERGY.concat(MODELS_ENERGY_EXTRA)
  },
  {
    id: "electric",
    name: "电场与电路",
    short: "电",
    color: "#2563EB",
    desc: "电场、电容、动态电路与实验",
    models: MODELS_ELECTRIC
  },
  {
    id: "magnetic",
    name: "磁场与电磁感应",
    short: "磁",
    color: "#7C3AED",
    desc: "带电粒子、单杆双杆、交流与变压器",
    models: MODELS_MAGNETIC.concat(MODELS_MAGNETIC_EXTRA)
  },
  {
    id: "vibration",
    name: "机械振动与波",
    short: "波",
    color: "#DB2777",
    desc: "简谐运动、单摆与机械波",
    models: MODELS_VIBRATION
  },
  {
    id: "thermal",
    name: "热光近代",
    short: "热",
    color: "#0F8B8D",
    desc: "热力学、气体、光学与近代物理",
    models: MODELS_THERMAL.concat(MODELS_THERMAL_EXTRA)
  },
  {
    id: "experiment",
    name: "实验与图像",
    short: "实",
    color: "#4B5563",
    desc: "纸带、测量与误差分析",
    models: MODELS_EXPERIMENT
  }
];

const MODELS = [];
GROUPS.forEach(g => {
  g.models.forEach(m => {
    m.group = g.id;
    m.groupName = g.name;
    m.groupColor = g.color;
    m.groupShort = g.short;
    if (!Array.isArray(m.related)) m.related = [];
    MODELS.push(m);
  });
});

const MODEL_BY_ID = {};
MODELS.forEach(m => { MODEL_BY_ID[m.id] = m; });

const GROUP_BY_ID = {};
GROUPS.forEach(g => { GROUP_BY_ID[g.id] = g; });

/* 给旧版物理助手兼容用的“概念”形状，核心字段来自模型本身 */
const CONCEPTS = MODELS.map(m => ({
  ...m,
  definition: m.desc,
  core: m.knowledge.map(k => [k.name, k.desc]),
  examples: [["典型例题", m.example.q]],
  mistakes: m.pitfalls
}));

/* 旧助手的部分函数会访问这两个全局变量 */
const RELATIONS = [];
const Graph = { byId: MODEL_BY_ID };
