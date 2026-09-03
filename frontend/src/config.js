/**
 * ============================================================
 * 配置文件 (Configuration)
 * 化学品危险应急处置知识图谱 - 全局可修改配置项
 * ============================================================
 * 修改说明：所有可调节参数集中于此文件，方便维护。
 */

const CONFIG = {

  // ---- 颜色映射 (Badge → Color) ----
  // 用于化学品卡片、图谱节点、详情面板的颜色
  BADGE_COLORS: {
    acid:      '#FC413D',
    base:      '#00B95C',
    flammable: '#FBBC04',
    toxic:     '#8B5CF6',
    oxidizer:  '#06B6D4',
    explosive: '#FC413D',
    reactive:  '#3186FF',
    harmful:   '#6A6A71',
    gas:       '#06B6D4'
  },

  // ---- 图表调色板 (ECharts) ----
  CHART_PALETTE: ['#FC413D','#00B95C','#FBBC04','#8B5CF6','#06B6D4','#3186FF','#FF6B6B','#F472B6','#34D399','#FB923C','#A78BFA'],

  // ---- 雷达图配置 ----
  RADAR: {
    // 维度指标
    indicators: [
      { name: '毒性',   max: 10 },
      { name: '腐蚀性', max: 10 },
      { name: '易燃性', max: 10 },
      { name: '爆炸性', max: 10 },
      { name: '氧化性', max: 10 },
      { name: '反应性', max: 10 }
    ],
    // 展示化学品 [name, values, color]
    chemicals: [
      { name: '硫酸',     values: [3,9,1,2,4,6], color: '#FC413D' },
      { name: '甲醇',     values: [7,2,9,3,1,3], color: '#FBBC04' },
      { name: '氰化钠',   values: [10,2,0,1,1,5], color: '#8B5CF6' },
      { name: '过氧化氢', values: [2,5,2,4,9,7], color: '#06B6D4' },
      { name: '硝酸铵',   values: [2,1,3,10,5,8], color: '#3186FF' }
    ]
  },

  // ---- 热力图配置 ----
  HEATMAP: {
    maxChemicals: 25  // 禁忌矩阵最多显示化学品数
  },

  // ---- 知识图谱物理模拟参数 ----
  GRAPH: {
    iterations:      250,   // 模拟迭代次数
    repulsionForce:  800,   // 节点排斥力（较小值使节点更紧凑）
    edgeRestLength:  100,   // 边的理想长度
    edgeStiffness:   0.03,  // 边弹簧系数
    centerGravity:   0.012, // 中心引力（较大值使图更聚拢）
    damping:         0.82,  // 速度衰减
    baseNodeRadius:  24,    // 节点基础半径
    radiusPerIncomp: 1.2,   // 每个禁忌物增加的半径
    spreadRadius:    160,   // 初始分布半径
    spreadRandom:    80,    // 初始随机偏移
    minZoom:         0.3,
    maxZoom:         3.0
  },

  // ---- 动画时序 (毫秒) ----
  TIMING: {
    loaderDelay:     600,   // 页面加载器消失延迟
    chartsInitDelay: 1200,  // 图表初始化延迟
    chartsRetry:     500,   // ECharts 未加载时重试间隔
    graphInitDelay:  1000,  // 图谱初始化延迟
    counterDuration: 2,     // 计数器动画时长(秒)
    counterDelay:    1.5    // 计数器开始延迟(秒)
  },

  // ---- 搜索配置 ----
  SEARCH: {
    maxAutocomplete: 6,  // 自动补全最多显示数量
    defaultPageSize: 9   // 默认显示化学品卡片数量
  }
};
