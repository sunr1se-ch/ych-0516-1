# 龙舟鼓点训练室 - 鼓点与划桨呼吸节拍偏差训练

一款面向龙舟队的纯浏览器端节奏训练工具，帮助学员精准把握鼓点与呼吸节奏的配合。

## 功能特点

- 🎯 **精准节拍检测**：二分查找算法匹配最近鼓点，毫秒级偏差计算
- 📊 **实时评分系统**：Perfect (≤50ms) / Good (≤110ms) / Miss (>110ms)
- 🔥 **Combo连击机制**：连续命中累计Combo，连续4次Miss中断
- 💨 **呼吸节奏训练**：同步训练吸气/呼气切换节奏
- 🏆 **个人最佳记录**：本地存储历史最佳成绩
- 🎨 **精美视觉效果**：深水主题，动态水波纹，脉冲动画
- ⌨️ **快捷键支持**：空格击打、R重置、Esc暂停

## 快速开始

### 本地开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

### Docker 部署

```bash
# 构建镜像
docker build -t dragon-boat-training .

# 运行容器
docker run -p 8080:80 dragon-boat-training
```

访问 `http://localhost:8080` 即可使用。

## 训练片段说明

系统内置4个训练片段：

| 片段名称 | BPM | 时长 | 鼓点数 | 难度 |
|---------|-----|------|--------|------|
| 入门节奏 | 60 | 30秒 | 30 | ⭐ |
| 标准节奏 | 80 | 45秒 | 60 | ⭐⭐ |
| 比赛节奏 | 100 | 60秒 | 100 | ⭐⭐⭐ |
| 冲刺节奏 | 120 | 20秒 | 40 | ⭐⭐⭐⭐ |

## 替换训练片段

### 数据结构

训练片段数据位于 `src/data/segments.ts`，每个片段包含以下字段：

```typescript
interface TrainingSegment {
  id: string;                 // 唯一标识
  name: string;               // 显示名称
  description: string;        // 描述
  audioFile: string;          // 音频文件路径（预留）
  duration: number;           // 总时长（毫秒）
  drumBeats: Array<{          // 鼓点时刻表
    index: number;            // 鼓点序号（从0开始）
    time: number;             // 毫秒偏移
  }>;
  breathingPoints: Array<{    // 呼吸点时刻表
    index: number;            // 呼吸点序号（从0开始）
    time: number;             // 毫秒偏移
    type: 'inhale' | 'exhale'; // 吸气/呼气
  }>;
}
```

### 添加新片段

1. 编辑 `src/data/segments.ts`，在 `trainingSegments` 数组中添加新对象：

```typescript
export const trainingSegments: TrainingSegment[] = [
  // ... 现有片段
  {
    id: 'my-custom-segment',
    name: '自定义训练 - 90 BPM',
    description: '我的自定义训练片段',
    audioFile: '',
    duration: 30000,  // 30秒
    drumBeats: [
      { index: 0, time: 0 },
      { index: 1, time: 667 },
      { index: 2, time: 1333 },
      // ... 更多鼓点
    ],
    breathingPoints: [
      { index: 0, time: 0, type: 'inhale' },
      { index: 1, time: 1333, type: 'exhale' },
      { index: 2, time: 2666, type: 'inhale' },
      // ... 更多呼吸点
    ],
  },
];
```

2. 辅助函数：

```typescript
// 生成匀速鼓点
function generateDrumBeats(duration: number, bpm: number, startOffset: number = 0)

// 生成匀速呼吸点
function generateBreathingPoints(duration: number, breathInterval: number, startOffset: number = 0)
```

### 使用外部音频文件

1. 将音频文件放入 `public/audio/` 目录
2. 在片段数据的 `audioFile` 字段填入路径：`/audio/my-drum-track.mp3`
3. 音频应与时刻表精确同步，建议使用音频编辑软件标记鼓点位置

## 评分规则

- **Perfect**：与最近鼓点偏差 ≤ 50ms
- **Good**：与最近鼓点偏差 ≤ 110ms 且 > 50ms
- **Miss**：与最近鼓点偏差 > 110ms
- **Combo中断**：连续4次Miss

## 技术栈

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite
- **样式方案**：Tailwind CSS
- **状态管理**：Zustand
- **图标库**：Lucide React
- **部署方案**：Nginx + Docker

## 项目结构

```
/
├── src/
│   ├── components/          # UI组件
│   │   ├── SegmentSelector.tsx
│   │   ├── Timeline.tsx
│   │   ├── ScoreFeedback.tsx
│   │   ├── StatsPanel.tsx
│   │   ├── BestScorePanel.tsx
│   │   └── ControlPanel.tsx
│   ├── data/
│   │   └── segments.ts      # 训练片段数据
│   ├── hooks/
│   │   └── useAudioPlayback.ts
│   ├── lib/
│   │   └── rhythmEngine.ts  # 节奏引擎核心算法
│   ├── pages/
│   │   └── Home.tsx
│   ├── store/
│   │   └── useTrainingStore.ts
│   ├── types/
│   │   └── index.ts
│   └── index.css
├── Dockerfile
├── nginx.conf
└── README.md
```

## 核心算法

### 最近节拍匹配

使用二分查找在有序的鼓点数组中快速定位最接近的鼓点，时间复杂度 O(log n)。

### Combo计算

- Perfect/Good：combo +1，连续Miss计数器重置
- Miss：连续Miss计数器 +1，达到4次时combo归零

### 数据持久化

使用 `localStorage` 存储每个片段的个人最佳成绩，包括：
- 最高Combo
- 鼓点命中率
- 呼吸命中率
- 最小平均偏差

## License

MIT
