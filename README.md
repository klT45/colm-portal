# CoLM 研究团队门户

中山大学陆气相互作用研究组门户的 monorepo，包含主门户前端、主门户后端、NC 科学数据可视化子系统、数据库脚本与部署配置。本文档说明当前代码的实际架构与分层设计；开发约束与验证要求见 [AGENTS.md](AGENTS.md)。

## 1. 整体架构

### 1.1 模块边界

| 模块 | 目录 | 技术栈 | 职责 |
| --- | --- | --- | --- |
| 主门户前端 | [research-team-portal/](research-team-portal/) | React 19、TypeScript、Vite 6、Tailwind CSS 3、React Router 7 | 公开站点、用户中心、内部协作、后台管理页面 |
| 主门户后端 | [research-team-portal-backend/](research-team-portal-backend/) | Spring Boot 3.4、Java 17、Spring Security、Spring Data JPA、MySQL | REST API、JWT 鉴权、内容与业务数据管理、文件下载 |
| 地图可视化子系统 | [ditu/](ditu/) | Python Flask、netCDF4、NumPy、Pillow；原生 JS、MapLibre GL JS、Chart.js | NetCDF 数据浏览、瓦片渲染、时间轴播放与差值对比 |
| 数据库脚本 | [database/](database/) | MySQL SQL | 建表、种子、增量迁移、批量导入与历史归档 |
| 部署与脚本 | [deploy/](deploy/)、[scripts/](scripts/)、[start-public.ps1](start-public.ps1) | Nginx、PowerShell、Python | 反向代理示例、辅助脚本、本地一键启动与临时公网隧道 |
| 开发约定 | [AGENTS.md](AGENTS.md) | Markdown | 仓库边界、编码风格、页面风格、分层与验证要求 |

主门户与地图子系统是两套独立应用：地图页面不使用主门户的浅色 UI 风格，主门户也不直接引用地图前端样式或脚本。

### 1.2 整体架构图

```mermaid
flowchart LR
    Browser["浏览器 / 访客"]

    subgraph Portal["主门户前端（:3005）"]
        FE["React SPA<br/>research-team-portal"]
    end

    subgraph Backend["主门户后端（:8005）"]
        Security["Spring Security<br/>JWT 鉴权"]
        Controller["Controller<br/>公开接口 / 管理接口"]
        Service["领域 Service<br/>业务规则 · 事务"]
        Repo["Spring Data JPA"]
    end

    subgraph Map["地图可视化子系统（:5000）"]
        MapFE["MapLibre 前端<br/>原生 JS 模块"]
        Flask["Flask API<br/>app.py"]
    end

    DB[("MySQL<br/>research_team_portal")]
    Files[("本地文件<br/>data/ 与 storage/")]
    NC[("NetCDF 文件<br/>data/dataset/")]

    Browser --> FE
    FE -->|"/api/* · /uploads/*"| Security
    Security --> Controller --> Service --> Repo --> DB
    Service --> Files
    FE -->|"/visualization/* 代理"| Flask
    Flask --> MapFE
    MapFE -->|"/visualization/api/*"| Flask
    Flask --> NC
```

### 1.3 运行拓扑

```text
浏览器
  └─ 主门户前端 (:3005，开发/预览服务器或构建后的 dist)
       ├─ /                -> 门户 SPA 页面
       ├─ /api/*           -> 主门户后端 (:8005)   -> MySQL (:3306)
       ├─ /uploads/*       -> 主门户后端 (:8005)   -> storage/uploads/
       └─ /visualization/* -> 地图服务 (:5000)     -> data/dataset/<dataset>/<year>/*.nc
```

- 开发与 `vite preview` 由 [vite.config.ts](research-team-portal/vite.config.ts) 完成代理：`/api`、`/uploads` 指向 `localhost:8005`，`/visualization` 重写后指向 `localhost:5000`。
- 生产环境由 Nginx 按同样路径分流，示例见 [deploy/nginx-research-team-portal.conf](deploy/nginx-research-team-portal.conf)。
- 地图子系统也可以独立启动访问；地图前端通过 `APP_BASE` 自动适配 `/visualization` 前缀，并从 URL 查询参数读取 `dataset`。
- 未配置邮件服务器时找回密码验证码写入后端日志，便于本地联调；科研原始数据与上传文件均不入 Git。

### 1.4 数据与内容流

- **公开读取**：公开页面通过 `src/services/` 调用 `/api/...` 公开 GET 接口，文档、软件、培训资料支持匿名下载。
- **后台写入**：所有管理写操作走 `/api/admin/**`，由 JWT + `ROLE_ADMIN` 保护；普通文档/软件 Controller 只暴露只读方法。
- **可编辑页面**：`page_layouts` 保存首页区块顺序，`page_contents` 保存各页业务内容；后台编辑草稿，发布后公开页读取已发布快照。
- **业务领域数据**：团队、论文、科研项目、数据集、模式、文档/软件、培训、会议通知、论坛、站内信各自有独立领域 API。
- **地图数据**：地图后端直接扫描 `data/dataset/` 下的 NetCDF 文件并渲染，不读取 MySQL 元数据表，也不依赖门户后端。

## 2. 前端分层设计

前端源码位于 [research-team-portal/src/](research-team-portal/src/)，按“页面展示、路由、服务访问、共享状态与类型”分层。

### 2.1 前端分层结构图

```mermaid
flowchart TB
    API["主门户后端 /api"]

    subgraph Routes["路由与守卫层 src/routes"]
        Router["PublicRoutes · adminRoutes<br/>RequireAuth · Layout / AdminLayout"]
    end

    subgraph Pages["页面层 src/pages"]
        Public["公开页面<br/>Home · About · Products · Training · Learning · Publications"]
        Admin["后台页面<br/>pages/admin"]
    end

    subgraph Services["服务层 src/services"]
        DomainService["领域 Service 封装<br/>xxxService.ts"]
        HTTP["httpClient.ts<br/>/api · Bearer JWT · 统一响应"]
    end

    subgraph Shared["共享层"]
        Components["组件 src/components<br/>PageHero · AlertDialog · 表格 / 弹窗"]
        Contexts["上下文 src/contexts<br/>Language · Auth · SecondaryNav"]
        Types["类型与静态资源<br/>types · utils · content/static · mocks"]
    end

    API --> Router --> Public
    Router --> Admin
    Public --> Components
    Admin --> Components
    Public --> Contexts
    Admin --> Contexts
    Public --> Types
    Admin --> Types
    Public --> DomainService
    Admin --> DomainService
    DomainService --> HTTP --> API
```

### 2.2 请求与鉴权

| 层级 | 位置 | 职责 |
| --- | --- | --- |
| 页面层 | `src/pages/` | 公开页面及其子组件（`about/`、`products/`、`training/`）；后台页面位于 `src/pages/admin/`，按功能拆出 `pageManagement/`、`datasetManagement/`、`docManagement/`、`trainingRegistrationManagement/` |
| 路由层 | `src/routes/` | [PublicRoutes.tsx](research-team-portal/src/routes/PublicRoutes.tsx)、[adminRoutes.tsx](research-team-portal/src/routes/adminRoutes.tsx)、[navigation.ts](research-team-portal/src/routes/navigation.ts)；后台路由统一挂载 `AdminLayout`，页面按需懒加载 |
| 服务层 | `src/services/` | 按领域封装接口请求，统一经 [httpClient.ts](research-team-portal/src/services/httpClient.ts) 访问后端，不在页面中裸写 `fetch` |
| 上下文层 | `src/contexts/` | `LanguageContext` 提供 `en/cn` 切换与 `t()`，[translations.ts](research-team-portal/src/contexts/translations.ts) 存放界面文案；`AuthContext` 维护登录态与角色；`SecondaryNavContext` 管理二级导航 |
| 组件层 | `src/components/` | 公共布局与组件：`Layout`、`AdminLayout`、`PageHero`、`AlertDialog`、`RequireAuth`、`DateTimePicker`、后台表格/弹窗与用户管理组件 |
| 内容与类型 | `src/content/static/`、`src/types*`、`src/mocks/` | 少量静态参考内容；共享 TypeScript 类型；仅在开发模式启用的 mock 数据 |
| 样式 | `src/index.css`、`tailwind.config.js` | Inter 字体、全局样式与 `scroll-reveal` 等轻量动效 |

- `httpClient` 默认以 `/api` 为基址（可通过 `VITE_API_BASE_URL` 覆盖），自动附加 `Authorization: Bearer <token>`，解析后端统一响应 `{ success, message, data }`，遇到 401 使本地会话失效；`download()` 处理二进制响应并从 `Content-Disposition` 解析文件名。
- 路由守卫 `RequireAuth` 负责登录拦截，并支持 `requireInternal` 限制内部页面；管理员访问 `/internal` 会跳转到 `/admin`。
- Mock 模式通过 `src/services/mockMode.ts` 控制，仅在开发构建且 `VITE_USE_MOCKS=true` 时加载；生产构建不会包含 mock 模块。

### 2.3 内容与国际化归属

- **界面文案**：导航、按钮、表单标签、空态与系统提示放在 `translations.ts`，通过 `LanguageContext` 切换。
- **可编辑页面内容**：首页、关于我们（概览/历史/研究方向/招聘）与计算设施页面由后台“页面管理”维护，读取 `page_contents` 的已发布内容；首页布局顺序来自 `page_layouts`。管理页面包括 `home`、`about-overview`、`about-history`、`about-research`、`about-careers`、`infrastructure`。
- **领域内容**：团队成员、论文、科研项目、数据集、模式、文档/软件、培训课程、会议通知直接来自各自领域 API，不走 `page_contents`。
- **双语数据**：页面内容 JSON 与部分领域字段使用 `cn`/`en` 双语结构；公开页面按当前语言读取。

### 2.4 页面风格约定

- 面板、卡片、按钮、输入框统一直角与 `1px` 细边框，以 `slate-50` 为页面底色、`white` 为面板、`slate-200` 为默认边框。
- 主强调色使用蓝色，语义色（`emerald`、`sky`、`red`）只做状态点缀；字体统一 Inter，图标统一 `lucide-react`。
- 响应式布局需兼顾桌面端与窄屏，后台宽表在容器内横向滚动，不撑破页面宽度。详细规则见 [AGENTS.md](AGENTS.md)。

## 3. 后端分层设计

后端源码位于 [research-team-portal-backend/src/main/java/com/research/portal/](research-team-portal-backend/src/main/java/com/research/portal/)，按业务域分包，域内保持固定层次。

### 3.1 技术与分层

```mermaid
flowchart LR
    Request["HTTP 请求"] --> JWT["JwtAuthenticationFilter<br/>解析 Bearer JWT"]
    JWT --> Security["SecurityConfig<br/>路由权限规则"]
    Security --> Controller["Controller<br/>参数校验 · 权限入口"]
    Controller --> Service["Service<br/>业务规则 · @Transactional"]
    Service --> Repo["Repository<br/>Spring Data JPA"]
    Repo --> DB[("MySQL")]
    Service --> DTO["Entity ↔ DTO"]
    Service --> Download["FileDownloadUtil<br/>本地 / 上传文件"]
    Controller -.-> Common["ApiResponse<br/>ApiExceptionHandler"]
```

| 层次 | 位置 | 职责 |
| --- | --- | --- |
| Controller | `XxxController` / `AdminXxxController` | 路由映射、参数校验（`jakarta.validation`）、权限入口、调用 Service；不直接访问 Repository，不写业务逻辑 |
| Service | `XxxService` | 业务规则、事务边界（`@Transactional`）、领域对象组装；使用构造器注入 |
| Repository | `<domain>/repo/` | Spring Data JPA 接口，使用派生查询或 `@Query` |
| Entity | `<domain>/entity/` | 数据表映射，字段与 `database/` 下 SQL 保持一致 |
| DTO | `<domain>/dto/` | 请求与响应对象，请求对象带校验注解；不返回实体给前端 |
| 通用能力 | `common/` | `ApiResponse` 统一响应、`ApiExceptionHandler` 统一异常、`FileDownloadUtil` 文件读取 |
| 安全 | `security/` | `SecurityConfig`、`JwtAuthenticationFilter`、`JwtService` |
| 配置 | `config/` | 静态资源映射（`/uploads/**`）、Knife4j OpenAPI 配置 |

技术栈：Spring Boot 3.4.1、Java 17、Spring Web、Spring Security、Spring Data JPA、Spring Validation、Spring Mail、MySQL 驱动、JJWT 0.12.5、Knife4j OpenAPI 3；Lombok 为可选编译依赖。

### 3.2 业务域划分

| 业务域 | API 前缀（公开 / 管理） | 说明 |
| --- | --- | --- |
| `auth` | `/api/auth/**` | 登录、注册、刷新令牌、当前用户信息、邮箱验证码找回密码 |
| `user` | `/api/users`、`/api/admin/users` | 个人资料；管理员分开管理内部账号（`admin`/`internal`）与注册账号（`user`），注册账号支持启用/禁用/软删除 |
| `team` / `web` | `/api/team`、`/api/admin/team` | 团队成员公开列表与登录后详情，后台维护 |
| `publication` | `/api/publications`、`/api/admin/publications` | 论文/通讯列表、按类型查询与后台增删改查 |
| `project` | `/api/research-projects`、`/api/admin/research-projects` | 科研项目列表与后台增删改查（含结束年份清空语义） |
| `page` | `/api/pages`、`/api/admin/pages` | 页面布局 schema 的草稿与发布 |
| `pagecontent` | `/api/page-contents`、`/api/admin/page-contents` | 可编辑页面业务内容的草稿与发布 |
| `dataset` | `/api/datasets`、`/api/admin/datasets` | 数据集、关键词与变量元数据管理；删除记录只操作元数据，不删除原始文件 |
| `model` | `/api/models`、`/api/admin/models` | 模式及模式文件树管理与下载 |
| `document` | `/api/docs`、`/api/software`、`/api/admin/docs` | 文档类型、文档资料与产品下载软件；公开端只读并支持下载，写操作只在管理端 |
| `training` | `/api/training`、`/api/admin/training` | 培训课程、公开资料下载、课程报名、课程工作区与作业提交；私有资料存放在独立目录 |
| `meeting` | `/api/meeting-notices`、`/api/admin/meeting-notices` | 组会/会议通知公开列表与后台维护 |
| `forum` | `/api/internal/forum` | 内部论坛与反馈；内部成员访问，管理员处理反馈 |
| `mail` | `/api/mails`、`/api/admin/mail-templates` | 站内信与邮件模板 |
| `media` | `/api/admin/media`、`/api/admin/files` | 媒体上传；白名单根目录文件浏览（`uploads`、`data/dataset`、`data/model`） |

### 3.3 统一响应与异常

- 业务接口返回 `ApiResponse<T>`：`{ success, message, data }`；文件下载等二进制响应使用 `ResponseEntity` 或流式输出。
- 异常统一交由 `ApiExceptionHandler` 处理：参数校验/约束失败与 `IllegalArgumentException` 返回 400，`EntityNotFoundException` 返回 404，认证失败 401，权限不足 403，其他异常返回 500 并记录日志。
- Controller 不手写重复的 `try/catch` 拼错误 JSON，Service 层通过抛出业务异常表达失败。

### 3.4 认证与权限模型

- 无状态认证：`SecurityConfig` 关闭 CSRF 与 Session，`JwtAuthenticationFilter` 解析 `Authorization: Bearer <access-token>`，校验令牌类型、用户未删除且 `status=1`，再将角色映射为 `ROLE_<ROLE>`。
- 角色：`admin`（管理员）、`internal`（内部成员）、`user`（注册用户）；登录响应中的主角色按 `admin > internal > user` 优先级解析。
- 账号分类：同时具有 `admin` 或 `internal` 角色的账号视为内部账号，不与注册账号混用；注册账号接口不能操作内部账号，反之亦然。
- 主要访问规则：
  - `/api/auth/**`、OpenAPI/Knife4j 路径匿名可访问；
  - 公开业务 `GET`（页面布局、页面内容、团队列表、论文、项目、数据集、模式、文档、软件、培训、会议通知等）匿名可访问；
  - `/api/admin/**` 需要 `ROLE_ADMIN`；
  - `/api/internal/**` 需要 `ROLE_INTERNAL` 或 `ROLE_ADMIN`（论坛反馈管理仅 `ROLE_ADMIN`）；
  - 站内信、个人资料、报名提交、课程工作区、团队成员详情等需要登录；其余请求默认要求认证。

### 3.5 数据存储与文件布局

- **关系数据**：MySQL，库名默认 `research_team_portal`；`spring.jpa.hibernate.ddl-auto: none`，表结构变更通过 [database/](database/) 下 SQL 人工执行，不使用自动迁移框架。
- **研究方向/数据集/模式原始文件**：本地文件系统，仓库根目录下的 `data/dataset`、`data/model`、`data/software`、`data/wendang` 等目录默认被 `.gitignore` 排除。后端默认 `file.download.base-path: ..`（相对后端进程工作目录），因此从 `research-team-portal-backend/` 启动时相对路径指向仓库根目录。
- **上传与私有文件**：媒体上传默认 `storage/uploads`（由 `/uploads/**` 静态暴露），培训私有文件默认 `storage/training-private`，分别可通过 `APP_MEDIA_UPLOAD_DIR`、`APP_TRAINING_PRIVATE_UPLOAD_DIR` 覆盖；均不提交 Git。
- **路径安全**：文件浏览接口限定白名单根目录并校验路径归属；下载与文件工具清理 `..` 等穿越片段。

### 3.6 配置与接口文档

- 默认配置在 [application.yml](research-team-portal-backend/src/main/resources/application.yml)：服务监听 `127.0.0.1:8005`，数据库、JWT、邮件等通过环境变量注入（如 `DB_URL`、`DB_PASSWORD`、`JWT_SECRET`、`MAIL_*`）。
- 本地私密配置放在 `research-team-portal-backend/config/application.yml`（已被 `.gitignore` 排除），不要把密码、密钥或本地连接配置写入会提交的文件。
- Knife4j/OpenAPI 文档在启用时提供 `/doc.html` 与 `/v3/api-docs`，供接口联调使用；测试环境已关闭。

### 3.7 测试设计

- 测试位于 `src/test/java/com/research/portal/`，使用 `application-test.yml` 的 H2 内存库（MySQL 兼容模式）与显式 `schema-test.sql`，不接触真实 MySQL 或真实业务数据。
- 集成/切片测试结合 `@SpringBootTest`、`@AutoConfigureMockMvc`、`@WithMockUser`、`@MockitoBean`，覆盖认证与找回密码、文档访问权限与下载、论坛、科研项目、论文、培训课程/资料/报名/邮件、用户分类与权限边界等。
- 常用命令：`mvn compile`、`mvn test -Dtest=ResearchProjectApiTest`、全量 `mvn test`。

## 4. 地图可视化子系统设计（ditu/）

地图子系统位于 [ditu/](ditu/)，采用 Python 后端 + 原生 JS 前端，独立配色与交互体系，主要用于探索全球/区域 NetCDF 数据。

### 4.1 后端模块分层

```mermaid
flowchart LR
    MapFE["地图前端<br/>map-core · layers · chart · timeline"] -->|"/api/*"| App["app.py<br/>Flask 路由 · 静态托管"]
    App --> Paths["file_paths.py<br/>DATA_ROOT · 路径安全 · 数据集解析"]
    App --> NetCDF["netcdf_service.py<br/>读取 · 元数据 · 缓存 · 序列"]
    App --> Render["render_service.py<br/>色带 · 插值 · 差值 · 瓦片 PNG"]
    Render --> NetCDF
    NetCDF --> Data[("NetCDF 文件<br/>data/dataset/")]
    App --> Static["ditu/frontend<br/>index.html · styles.css · lib/ · js/"]
```

| 文件 | 职责 |
| --- | --- |
| [app.py](ditu/backend/app.py) | Flask 应用、静态前端托管、API 路由、路径异常处理与统一错误响应 |
| [file_paths.py](ditu/backend/file_paths.py) | 解析 `DATA_ROOT`（默认仓库根 `data/dataset`，可用 `COLM_DATA_ROOT` 覆盖）、数据集匹配、数据目录/文件枚举、路径穿越防护（`PathSecurityError`） |
| [netcdf_service.py](ditu/backend/netcdf_service.py) | NetCDF 打开与全局 HDF5 锁、元数据解析、文件扫描、变量分类与单位映射、二维切片/降采样、时间序列与全分辨率数据缓存（LRU） |
| [render_service.py](ditu/backend/render_service.py) | 配色与自动色带、稳健范围、连续数据平滑插值/分类数据最近邻、差值帧、256×256 瓦片 PNG 渲染与内存瓦片缓存 |

### 4.2 数据目录与接口

- 数据布局：`data/dataset/<dataset_id>/<year>/*.nc`；`/api/datasets` 返回可用数据集、年份列表与文件数。
- 主要接口（`dataset` 通过查询参数传入，路径参数经白名单与目录约束校验）：
  - `GET /api/datasets`：数据集列表；
  - `GET /api/files?dataset=...`：数据集文件扫描；
  - `GET /api/metadata/<path>?dataset=...`：单文件元数据；
  - `GET /api/data/<path>?dataset=...`：数据/帧读取（支持 `time_index`、`diff_file` 等）；
  - `GET /api/stats/<path>?dataset=...`：统计与色标范围；
  - `GET /api/grid/<path>?dataset=...`：降采样网格数据；
  - `GET /api/tiles/<z>/<x>/<y>.png`：栅格瓦片渲染（支持 `smooth`、`palette`、`vmin`/`vmax`、`grid`、`time_index`、`diff_file`，响应带缓存头并使用内存 LRU 缓存）；
  - `GET /api/point`、`GET /api/timeseries`、`GET /api/point_series`：点位值与时间序列；
  - `GET /api/download/<path>?dataset=...`：下载原始 NC 文件。
- 渲染策略：连续变量默认双线性平滑插值，分类变量（土地类型、K-G 气候分类等）强制最近邻；差值对比使用发散色带；海洋/无数据保持透明。

### 4.3 前端模块

前端位于 [ditu/frontend/](ditu/frontend/)，无框架、原生 ES Modules，依赖库与离线底图资源随 `lib/` 本地提供：

| 文件 | 职责 |
| --- | --- |
| [index.html](ditu/frontend/index.html) | 页面骨架：顶部操作栏、侧边控制面板、图例、分析图表、时间轴条 |
| [js/config.js](ditu/frontend/js/config.js) | 运行配置、全局状态、数据集 ID 清洗、分类判断与格式化工具 |
| [js/api.js](ditu/frontend/js/api.js) | API URL 组装（自动附带 `dataset` 参数）与下载入口 |
| [js/map-core.js](ditu/frontend/js/map-core.js) | MapLibre 地图初始化、底图与 GeoJSON 图层、视野复位 |
| [js/layers.js](ditu/frontend/js/layers.js) | 栅格瓦片图层、差值图层、色标/图例同步 |
| [js/chart.js](ditu/frontend/js/chart.js) | Chart.js 全球均值序列与点位序列图表、点击跳转年份 |
| [js/timeline.js](ditu/frontend/js/timeline.js) | 年份/年内时间步切换、播放与速度控制 |
| [js/main.js](ditu/frontend/js/main.js) | 事件绑定、状态协调、文件列表与下载 |

主要交互：变量与年份范围选择、按年份浏览文件、平滑/原始格点切换、配色方案与不透明度、陆地/国界/经纬网/格网线、统一年代色标、当前年与基准年差值对比、时间轴播放、全球均值/点位序列分析、点位查询、演示模式、原始 NC 下载。

## 5. 数据库设计概览

数据库脚本集中在 [database/](database/)：

- `schema/`：分域建表脚本，覆盖用户与角色（`users`、`roles`、`user_profiles`、`user_roles`）、页面（`page_layouts`、`page_contents`）、团队（`team_members`）、论文（`publications`）、科研项目（`research_project`）、数据集（`datasets`、`keywords`、`dataset_keywords`、`variables`）、模式（`model`、`model_file`）、文档与软件（`doc`、`doc_type`、`software`）、培训（`t_curriculum`、`t_curriculum_details`、`t_curriculum_work`、`t_register_info`、`training_assignment_submissions`）、会议通知（`meeting_notices`）、论坛（`feedbacks`）、站内信与模板（`site_mails`、`mail_templates`）。
- `seeds/`：页面内容与培训模块等初始/示例数据。
- `migrations/`：增量表结构/字段调整脚本，按文件名与项目约定人工执行。
- `imports/`：数据集批量导入脚本与扫描工具；`archive/`：历史快照。

实体映射位于各业务域的 `entity/`，修改表结构时需同步 SQL、实体与测试 schema。页面内容/布局以 JSON 文本存表，数据库只负责存储版本与状态，不解析 JSON 业务字段。

## 6. 本地运行与部署

| 服务 | 默认地址 | 启动方式 |
| --- | --- | --- |
| 主门户前端 | `http://localhost:3005` | 在 `research-team-portal/` 执行 `npm install` 后 `npm run dev`；生产构建 `npm run build` 输出 `dist/`，`npm run preview` 预览 |
| 主门户后端 | `http://127.0.0.1:8005` | 准备 MySQL 并导入 SQL；在 `research-team-portal-backend/` 执行 `mvn spring-boot:run`，或 `mvn package` 后 `java -jar target/research-team-portal-backend-0.0.1-SNAPSHOT.jar` |
| 地图服务 | `http://127.0.0.1:5000` | 在 `ditu/backend/` 执行 `pip install -r requirements.txt` 后 `python app.py`；可用 `PORT`、`VIS_HOST`、`COLM_DATA_ROOT` 调整 |
| MySQL | `localhost:3306` / 库 `research_team_portal` | 由本地或服务器 MySQL 实例提供，按 `database/` 脚本初始化 |

补充说明：

- Windows 下可用 [start-public.ps1](start-public.ps1) 启动前端、后端与地图服务，并通过 `-Tunnel none|cloudflare|short|ngrok` 选择是否开启临时公网隧道。
- 后端从 `research-team-portal-backend/` 启动时才能正确解析相对仓库根目录的原始数据路径与本地 `config/application.yml`。
- 前端验证：在 `research-team-portal/` 执行 `npx tsc --noEmit` 与 `npm run build`；涉及页面/交互改动需在浏览器实际检查桌面端、窄屏与中英文切换。
- 后端验证：在 `research-team-portal-backend/` 执行 `mvn compile`，涉及业务逻辑、权限、接口契约或 SQL 时运行相应测试或 `mvn test`。

## 7. 文档约定

- [AGENTS.md](AGENTS.md)：仓库边界、编码风格、页面规范、分层与验证要求，是开发时优先遵循的规则。
- 本 README：当前架构与分层设计的唯一总览；历史优化总结、旧版地图说明与迁移计划已清理，避免与现存实现不一致。
- 模块内的业务说明以代码、类型与脚本注释为准；数据库变更以 `database/` 下 SQL 为准。
