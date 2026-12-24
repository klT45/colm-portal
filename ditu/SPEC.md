# NC数据可视化平台 - 规范文档

## 1. 项目概述

### 项目名称
Global Soil & Climate Data Visualization Platform

### 项目类型
WebGIS数据可视化应用

### 核心功能
- 解析NetCDF (.nc) 气象/土壤数据
- 在世界地图上以热力图形式可视化展示
- 支持交互式数据查询
- 支持原始NC数据下载

### 目标用户
气象学家、土壤学家、环境研究人员

---

## 2. 数据结构分析

### NC文件列表
```
constants/
├── clay_0-5cm_mean.nc      # 粘土含量 0-5cm
├── clay_15-30cm_mean.nc    # 粘土含量 15-30cm
├── clay_30-60cm_mean.nc    # 粘土含量 30-60cm
├── clay_60-100cm_mean.nc   # 粘土含量 60-100cm
├── clay_100-200cm_mean.nc  # 粘土含量 100-200cm
├── sand_0-5cm_mean.nc      # 砂土含量 0-5cm
├── sand_15-30cm_mean.nc    # 砂土含量 15-30cm
├── sand_30-60cm_mean.nc    # 砂土含量 30-60cm
├── sand_60-100cm_mean.nc   # 砂土含量 60-100cm
├── sand_100-200cm_mean.nc  # 砂土含量 100-200cm
├── silt_0-5cm_mean.nc      # 粉土含量 0-5cm
├── silt_15-30cm_mean.nc    # 粉土含量 15-30cm
├── silt_30-60cm_mean.nc    # 粉土含量 30-60cm
├── silt_60-100cm_mean.nc   # 粉土含量 60-100cm
├── silt_100-200cm_mean.nc  # 粉土含量 100-200cm
├── dem.nc                  # 数字高程模型
├── K-G_climate.nc          # 气候数据
├── landtype.nc             # 土地类型
└── soil_water_capacity.nc  # 土壤含水量
```

### 数据维度
- **纬度 (lat)**: 45个点, 范围 -90° ~ 86°
- **经度 (lon)**: 90个点, 范围 -180° ~ 176°
- **分辨率**: 4° × 4° (粗网格)

### 数据变量命名规范
| 文件 | 维度名 | 数据变量名 |
|------|--------|-----------|
| clay_*.nc | lat, lon | Band1 |
| sand_*.nc | lat, lon | Band1 |
| silt_*.nc | lat, lon | Band1 |
| dem.nc | lat, lon | Band1 |
| K-G_climate.nc | latitude, longitude | climate |
| landtype.nc | latitude, longitude | landtype |
| soil_water_capacity.nc | y, x | SC |

---

## 3. UI/UX规范

### 布局结构

```
+------------------------------------------------------------------+
|  [Logo]  全球土壤与气候数据可视化平台              [数据下载] [?]  |  <- Header (60px)
+------------------------------------------------------------------+
|        |                                                        |
| 侧边栏  |                      地图区域                          |
| (280px) |                   (MapLibre GL JS)                    |
|        |                                                        |
| - 数据类型选择  |                                                |
| - 图层选择      |                                                |
| - 颜色映射      |                                                |
| - 图例          |                                                |
|        |                                                        |
+---------+--------------------------------------------------------+
|  数据面板 (底部浮窗): 当前选中点的数据详情                        |
+------------------------------------------------------------------+
```

### 响应式断点
- Desktop: > 1024px (侧边栏 + 地图)
- Tablet: 768px - 1024px (可折叠侧边栏)
- Mobile: < 768px (底部抽屉式侧边栏)

### 视觉设计

#### 配色方案
- **主色**: #1a1a2e (深蓝黑 - 背景)
- **次色**: #16213e (深蓝 - 侧边栏)
- **强调色**: #0f3460 (中蓝 - 按钮)
- **高亮色**: #e94560 (珊瑚红 - 交互)
- **文字主色**: #eaeaea
- **文字次色**: #a0a0a0
- **卡片背景**: rgba(22, 33, 62, 0.95)

#### 数据可视化配色 (热力图)
- 土壤粘土/砂土/粉土含量:
  - 低: #ffffcc (浅黄)
  - 中: #fecc5c (橙黄)
  - 高: #fd8d3c (橙)
  - 最高: #f03b20 (红)
  - 最高+: #bd0026 (深红)
- DEM高程:
  - 低: #0d0887 (深蓝)
  - 中: #7e03a8 (紫)
  - 高: #cc4778 (粉)
  - 最高: #f89540 (橙)
  - 最高+: #f0f921 (黄)
- 土地类型: 分类配色 (10+ 类别)

#### 字体
- **标题**: "Noto Sans SC", "Source Han Sans", sans-serif
- **正文**: "Roboto", "Helvetica Neue", sans-serif
- **数据**: "JetBrains Mono", "Fira Code", monospace

#### 间距系统
- 基础单位: 8px
- 小间距: 8px
- 中间距: 16px
- 大间距: 24px
- 超大间距: 32px

#### 视觉效果
- 卡片阴影: 0 4px 20px rgba(0, 0, 0, 0.4)
- 边框圆角: 12px
- 过渡动画: 0.3s ease-out
- 地图加载动画: 淡入 + 缩放

### 组件规范

#### 1. 侧边栏
- 宽度: 280px (可折叠)
- 背景: #16213e
- 分区:
  - 数据类型选择 (土壤/气候/地形)
  - 具体变量选择 (下拉菜单)
  - 颜色映射配置
  - 图例显示

#### 2. 数据选择器
- 样式: 下拉菜单 + 搜索
- 选项分组: 按数据类型分组
- 支持多选

#### 3. 图例
- 类型: 垂直渐变色条 + 数值标签
- 显示: 最小值/最大值/当前鼠标位置值

#### 4. 地图
- 底图: Natural Earth II 或 CartoDB Dark Matter
- 交互:
  - 鼠标悬停显示数值
  - 点击选中点
  - 缩放/平移
- 图层: WebGL热力图叠加

#### 5. 数据下载按钮
- 位置: Header右侧
- 样式: 渐变按钮
- 功能: 下载当前选中的NC文件

#### 6. 数据浮窗
- 位置: 底部固定
- 显示: 选中点的完整数据
- 内容: 经纬度 + 所有变量值

---

## 4. 功能规范

### 4.1 后端API

#### 基础路径: `/api`

##### GET `/api/files`
获取所有可用NC文件列表

Response:
```json
{
  "files": [
    {
      "name": "clay_0-5cm_mean.nc",
      "type": "soil",
      "variable": "clay",
      "depth": "0-5cm",
      "description": "粘土含量 0-5cm深度平均值"
    }
  ]
}
```

##### GET `/api/data/<filename>`
获取NC文件的完整数据

Response:
```json
{
  "filename": "clay_0-5cm_mean.nc",
  "lat": {
    "values": [-90, -86, ...],
    "min": -90,
    "max": 86
  },
  "lon": {
    "values": [-180, -176, ...],
    "min": -180,
    "max": 176
  },
  "data": {
    "variable": "Band1",
    "values": [[43.95, ...], ...],
    "min": 43.95,
    "max": 528.13,
    "nodata": null
  },
  "metadata": {
    "units": "mg/kg",
    "long_name": "Clay content"
  }
}
```

##### GET `/api/point/<filename>?lat=X&lon=Y`
获取指定经纬度的数据点值

Response:
```json
{
  "filename": "clay_0-5cm_mean.nc",
  "lat": 40,
  "lon": 116,
  "value": 125.5
}
```

##### GET `/api/download/<filename>`
下载NC文件

### 4.2 前端功能

#### 数据加载
- 启动时加载文件列表
- 选择文件后异步加载数据
- 显示加载进度

#### 地图渲染
- 使用 MapLibre GL JS
- 自定义 WebGL 图层渲染热力图
- 支持多图层叠加

#### 交互功能
- 鼠标悬停: 显示当前位置的数值
- 点击: 选中点并显示详细信息
- 侧边栏控制: 切换数据图层

#### 数据下载
- 点击下载按钮
- 直接下载原始NC文件
- 显示文件名和大小

---

## 5. 技术栈

### 后端
- Python 3.x
- Flask 或 FastAPI
- netCDF4 库
- 跨域支持 (CORS)

### 前端
- HTML5 + CSS3
- JavaScript (ES6+)
- MapLibre GL JS (开源Mapbox GL)
- WebGL 自定义图层
- 无框架 (轻量级)

### 目录结构
```
项目根目录/
├── backend/
│   ├── app.py              # Flask应用
│   ├── nc_parser.py        # NC数据解析
│   ├── constants/          # NC数据文件 (链接/复制)
│   └── requirements.txt
├── frontend/
│   ├── index.html          # 主页面
│   ├── css/
│   │   └── style.css       # 样式
│   ├── js/
│   │   ├── app.js          # 主应用
│   │   ├── map.js          # 地图初始化
│   │   ├── layer.js        # WebGL图层
│   │   └── api.js          # API调用
│   └── assets/
│       └── icons/          # 图标
└── SPEC.md
```

---

## 6. 验收标准

### 功能验收
- [ ] 后端能正确解析所有NC文件
- [ ] API返回正确的JSON数据
- [ ] 前端能加载并显示地图
- [ ] 热力图正确渲染数据分布
- [ ] 鼠标悬停显示数据值
- [ ] 点击点显示详细信息
- [ ] 能切换不同数据图层
- [ ] NC文件下载功能正常

### 视觉验收
- [ ] 深色主题正确显示
- [ ] 侧边栏布局正确
- [ ] 热力图颜色渐变美观
- [ ] 图例显示正确
- [ ] 动画过渡流畅

### 性能验收
- [ ] 页面加载时间 < 3s
- [ ] 地图交互流畅
- [ ] 热力图渲染无明显卡顿
