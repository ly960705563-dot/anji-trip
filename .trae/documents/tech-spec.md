# 千岛湖旅游攻略 - 技术架构文档

## 1. 架构设计

```
┌─────────────────────────────────────────────────────────┐
│                      用户浏览器                          │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                    React 单页应用                        │
├─────────────────────────────────────────────────────────┤
│  CSS 层：Tailwind CSS + 自定义水墨风格样式              │
│  Canvas 层：墨水晕染特效渲染                            │
│  SVG 层：千岛湖地图绘制                                │
│  DOM 层：页面组件与交互                                │
└─────────────────────────────────────────────────────────┘
```

## 2. 技术栈

- **前端框架**：React@18 + TypeScript
- **样式方案**：Tailwind CSS + 自定义 CSS 变量
- **构建工具**：Vite
- **字体**：Google Fonts (Noto Serif SC, LXGW WenKai)
- **地图**：SVG 内联绘制 + Canvas 墨迹效果

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 首页，展示行程概览 |
| /trip/:day | 每日行程详情页 |
| /map | 交互式地图页 |

## 4. 组件结构

```
src/
├── components/
│   ├── InkCanvas.tsx        # 墨水晕染特效 Canvas 组件
│   ├── Header.tsx           # 固定导航栏
│   ├── HeroSection.tsx      # 英雄区组件
│   ├── TripCard.tsx         # 行程预览卡片
│   ├── DayTabs.tsx          # Day 1/2/3 切换
│   ├── TimeSlotTabs.tsx     # 早/中/晚时段切换
│   ├── ActivityCard.tsx     # 活动详情卡片
│   ├── QiandaoMap.tsx       # 千岛湖交互地图
│   └── MapMarker.tsx        # 地图标记点
├── pages/
│   ├── Home.tsx             # 首页
│   ├── TripDetail.tsx       # 行程详情页
│   └── MapPage.tsx          # 地图页
├── data/
│   └── itinerary.ts         # 行程数据
└── App.tsx                  # 主应用入口
```

## 5. 数据模型

### 5.1 行程数据结构

```typescript
interface Activity {
  time: string;
  title: string;
  description: string;
  location?: string;
  tips?: string;
  type: 'transport' | 'food' | 'activity' | 'view';
}

interface DayItinerary {
  day: number;
  theme: string;
  morning: Activity[];
  afternoon: Activity[];
  evening: Activity[];
}

interface Attraction {
  id: string;
  name: string;
  x: number; // 地图坐标百分比
  y: number;
  description: string;
  day?: number;
}
```

### 5.2 地图数据结构

```typescript
interface MapState {
  markers: Attraction[];
  selectedMarker: Attraction | null;
  routeLines: [string, string][]; // 景点对连接
}
```

## 6. 墨水特效算法

```typescript
// 墨迹粒子系统
interface InkParticle {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  growthRate: number;
}

// 渲染流程
1. 监听 mousemove 事件
2. 在鼠标位置生成新墨迹粒子
3. 每帧更新粒子半径（扩散效果）
4. 粒子透明度随时间衰减
5. 使用 radialGradient 绘制渐变墨迹
6. 超出范围或透明度过低的粒子移除
```

## 7. 页面切换动画

- 使用 CSS opacity + transform 实现淡入淡出
- Tab 切换使用 translateX 滑动效果
- 卡片入场使用 stagger delay 动画
- 滚动触发使用 Intersection Observer

## 8. 性能优化

- 墨水 Canvas 使用 requestAnimationFrame
- 离屏粒子及时清理
- 图片懒加载
- CSS 动画使用 transform/opacity（GPU 加速）
