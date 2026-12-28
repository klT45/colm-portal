# AGENTS.md

本文件约束在本仓库中改代码的 AI / 开发者。只写必须遵守的规则，按现状执行，不擅自扩大改动范围。

## 1. 仓库边界

- 主门户前端：`research-team-portal/`（React 19 + TypeScript + Vite + Tailwind CSS）。
- 主门户后端：`research-team-portal-backend/`（Spring Boot 3 + Spring Data JPA + Spring Security）。
- 地图/数据可视化子系统：`ditu/`（Python 后端 + 独立前端，自带深色配色与样式体系）。不要把主门户的浅色风格套到 `ditu/`，改主门户时也不要顺手改 `ditu/`。
- 数据库脚本：`database/`（建库、种子、归档与迁移）和后端 `src/main/resources/db/migration/`。
- 根目录的 `.nc`、`.zip`、`.pdf`、`.pptx`、日志、`.tmp/`、`storage/`、`target/`、`dist/` 均为数据或本地产物，禁止提交进 git，也不要写代码依赖它们入库。
- 默认只改与任务直接相关的目录；不顺手重构无关模块、批量格式化无关文件。

## 2. 编码风格：简单直接，不要过度设计

- 只做任务要求的事。不加“以后可能用到”的抽象、接口层、工厂、配置项、特性开关或兼容分支。
- 优先复用现有实现和已装依赖（如 `lucide-react`、Axios、`httpClient`、Spring 现有组件）。确需新增依赖时先说明理由。
- 三类写法重复出现时再抽公共函数/组件；一两处调用就写在原地，保持直白。
- 只在系统边界做校验和异常处理（Controller 入参、外部接口响应、文件读写）。内部代码不写无意义的 `try/catch`、层层判空和兜底假数据。
- 不用 `any` / `@ts-ignore` 绕过类型问题；后端不用 `Map<String, Object>` 替代明确的 DTO。
- 注释只写非显而易见的约束或原因，不复述代码在做什么；删除代码时连同只被它引用的死代码、死 import 一起删干净。
- 不留下调试用的 `console.log`、打印堆栈、临时脚本或测试截图进仓库。
- 不覆盖、不回退工作区里已有的他人改动；不擅自重启或杀掉正在运行的本地服务与隧道进程。

## 3. 页面设计改动：遵循现有风格与色彩

### 风格基调
- **统一直角与细边框栅格**：面板、卡片、按钮、输入框一律 `rounded-none`。`rounded-full` 只允许用于头像、状态小圆点、既有胶囊标签。
- 分隔靠 `1px` 细边框和留白，不用重阴影、毛玻璃、花哨渐变或大圆角悬浮卡片。
- 保持与相邻区块、现有页面的栅格对齐和间距节奏（沿用该页面已有的 `max-w-*`、`grid`、`gap-*`、`px-*`），不自创一套排版。
- 动效克制：复用 `src/index.css` 已有的 `scroll-reveal` 等效果，保留 `prefers-reduced-motion` 兼容，不新增炫技动画。
- 字体沿用 Inter（`index.css` 已引入）；图标统一用 `lucide-react`，不混用 emoji 或风格不一致的手绘 SVG 图标。

### 色彩（只用现有 Tailwind 色板，不新造 hex 色值或品牌主色）
- **页面底色**：`bg-slate-50`；内容面板/卡片：`bg-white`；次级填充、表头、hover 底色：`bg-slate-100`。
- **文字**：标题/主文字 `text-slate-900`，正文 `text-slate-700` / `text-slate-600`，次要说明 `text-slate-500`，占位/禁用 `text-slate-400`。
- **边框**：默认 `border-slate-200`（极弱分隔可用 `border-slate-100`，输入框描边 `border-slate-300`）。
- **主强调色只用 blue**：主按钮 `bg-blue-600 hover:bg-blue-700`（文字白色），强调文字/链接 `text-blue-600` / `text-blue-700`，浅底高亮 `bg-blue-50`。
- **语义色只做状态点缀**，不做主视觉色：成功/完成用 `emerald-700`（配 `bg-emerald-50`），信息提示可用 `sky-700`，错误/危险操作用 `red-600` / `bg-red-50`。禁止大面积铺彩色背景。
- **深色块**：`bg-slate-900` 仅用于现有深色横幅、页脚等既有场景，不在普通内容区随意新增深色面板。
- `ditu/` 可视化页面使用自己的 CSS 变量（`--primary-bg`、`--accent` 等），不适用本节浅色配色。

### 公共组件与文案
- 优先复用 `src/components/` 与 `src/components/ui/`（如 `PageHero`、`AlertDialog`）、`Layout.tsx` / `AdminLayout.tsx`，后台管理页放进既有后台布局，不另起炉灶。
- 公开页面涉及文案时注意中英文切换机制（`LanguageContext` / `t()` 或后端双语字段），沿用所在页面现有做法，不把原本双语的页面改成单语言硬编码。

## 4. 前端分层与数据访问

- `src/pages/`：页面与页面内组件，只放展示、交互状态和表单逻辑；业务请求不直接写在页面里。
- `src/services/`：所有后端接口请求集中在这里（按领域拆 `xxxService.ts`），统一调用 `httpClient.ts`（已处理 `/api` 前缀、鉴权、本地地址等），不在组件中直接裸写 `fetch` 或新建 Axios 实例。
- `src/types.ts` 与 `src/types/`：共享类型定义；接口返回结构变化先改类型和 mapper，再改页面。
- 路由集中维护在 `src/routes/`（`PublicRoutes.tsx`、`adminRoutes.tsx`、`navigation.ts`），新增页面同步接入导航和 `RequireAuth` 权限守卫。
- 现有 mock / 真实接口切换由 `runtimeDataSource.ts` 的 `shouldUseRealApi` 等机制控制；不要把接口报错静默吞掉并永久退回 mock，导致后端挂了页面还“假装正常”。

## 5. 后端分层与模块边界

- 代码位于 `com.research.portal.<domain>/`，按业务域分包（如 `dataset`、`training`、`mail`、`pagecontent`），域内固定结构：
  - `XxxController.java` / `AdminXxxController.java`：只做路由映射、参数校验（`jakarta.validation`）、权限入口和调用 Service；**不直接注入/调用 `repo`，不写业务逻辑**。
  - `XxxService.java`：业务规则、事务边界（`@Transactional`）、领域对象组装；优先构造器注入，不用字段 `@Autowired`。
  - `repo/`：Spring Data JPA Repository 接口；复杂查询优先派生方法或 `@Query`，与现有写法保持一致。
  - `entity/`：数据库表映射实体；`dto/`：接口入参/出参对象（请求带校验注解，如 `CreateDatasetRequest`）。
- **统一响应与异常**：接口返回 `common/ApiResponse.java`（文件下载流等二进制响应除外，用 `ResponseEntity`）；业务异常抛出并交给 `common/ApiExceptionHandler.java` 统一处理，不在每个 Controller 手写重复的 `try/catch` 拼错误 JSON。
- **模块间解耦**：不允许跨业务域反向依赖实体（例如 `mail` 不能依赖 `training` 的 entity，已整改过一次）。跨模块协作用对方 Service、ID 或 DTO 传递，不跨模块直接注入别的域的 `repo`，避免循环依赖。
- **通用与横切能力**：通用工具/响应/异常放 `common/`，安全配置与过滤器放 `security/` 与 `config/`，多语言/翻译相关归 `i18n/`、`translation/`；不塞进某个业务域里让别的域反向依赖。
- **数据库变更**：`application.yml` 配置 `ddl-auto: none`，JPA 不会自动改表。凡改表结构必须同步提供 SQL 脚本（放 `src/main/resources/db/migration/` 或 `database/migrations/`，沿用目录内命名风格）并同步更新 `entity/`。严禁把密码、密钥或本地连接配置写进会提交的文件（`application-local.yml` 已被 gitignore，本地覆盖用它）。

## 6. 验证要求（改完必须实测，不能只说“代码看起来对”）

- **前端最低验证**：在 `research-team-portal/` 执行 `npm run build`（含 TypeScript 类型检查与 Vite 构建），必须 0 error 通过。
- **前端 UI/交互改动**：除构建外，必须用浏览器实际打开页面验证（可复用已运行的本地服务，或另起临时端口实例，别打断现有服务）：
  - 检查改动页面的桌面端与窄屏布局、栅格对齐、直角与配色是否符合第 3 节；
  - 涉及公开页面的，检查中英文切换是否正常；
  - 检查路由跳转、按钮/表单交互、接口报错提示符合预期，浏览器控制台无新增报错。
- **后端最低验证**：在 `research-team-portal-backend/` 执行 `mvn compile` 通过；涉及业务逻辑、权限、接口契约或 SQL 的改动，运行相关测试 `mvn test -Dtest=XxxTest`（或全量 `mvn test`）并通过。
- **新增/修改后端行为要补测试**：在 `src/test/java/com/research/portal/...` 按现有测试风格补对应测试（含异常分支与权限边界）；改了 SQL 迁移脚本的要核对字段名、类型与 JPA `entity` 一致。
- 验证中发现的回归必须修好再交付；如果某项验证因环境限制没跑成，交付时明确说明哪项没验证、原因是什么，不能含糊带过。
