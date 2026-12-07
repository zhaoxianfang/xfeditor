# 架构、渲染管线与性能（2.1.3）

## 模块分层

`xf_editor.js` 为单文件 IIFE，从上到下依次包含：

1. **基础工具**：`deepMerge`、CSRF 头合并、fetch 封装、类型判断。
2. **micro-DOM 层**：内置选择器、事件（含命名空间）、class / 属性 / 样式、尺寸位置、遍历、插入删除、Ajax；对外仅暴露 `xfEditor.dom`，无 `$` 全局污染。
3. **静态配置**：`defaults`、`toolbarModes`、语言注册、资源加载队列。
4. **渲染管线**：marked 封装、renderer、扩展块扫描、XSS 过滤、代码高亮、KaTeX / ECharts / 图表 / Tabs / Columns / Grid / 纸张 / 脚注 / 拼音 / 字帖 / Tooltip。
5. **编辑器实例**：CodeMirror 集成、工具栏、对话框、事件系统、上传、同步滚动、导出、生命周期。

## Markdown 渲染管线

顺序不可随意调整：

1. 保护编辑器自生成的严格校验字帖 SVG（随机 nonce 占位）。
2. 扩展块扫描（`[[` 门禁 + 正则缓存）：tabs / columns / grid / page / copybook / video / file 等。
3. 表格预处理 `_processTables`：竖线感知切分，跳过代码占位符、数学模式、拼音花括号与转义 `\|`，逐单元格走完整内联管线。
4. marked 解析（gfm + tables + breaks）。
5. `filterHTMLTags()` 统一 XSS 过滤。
6. 还原受保护 SVG。
7. 后处理：代码高亮、公式、图表、目录锚点、脚注汇总、图片尺寸。

`markdownToHTML()`（静态纯预览）与编辑器 `getHTML()` 共用同一 renderer 构造与管线，渲染结果一致。

**ID 命名空间**：每次构造 `rendererOptions` 都会生成唯一 `_idNamespace`（形如 `r3-`），标题锚点
（`hN-xxx`）与脚注 / 返回链接（`xf_editor-fn-*`、`xf_editor-fnref-*`）的所有 `id` 与 `href` 都必须带该前缀，
确保同页面多个渲染实例的 DOM id 全局唯一。TOC 复用 `markdownToC` 中的 id，因此自动一致。
新增任何生成锚点的语法时，必须从 `options._idNamespace` 取前缀；跳转选择器使用 `[href*='xf_editor-fn-']`
包含匹配，不能写死 `#xf_editor-fn-` 前缀。

**实例与图表 ID**：`xfEditor._instanceSeq` 生成 `_uid`，`xfEditor._liveInstances` 记录存活实例，
实例级全局事件一律带 `_uid` 后缀；对话框额外用 `_dialogSeq` 区分同实例多个弹窗。
`flowchart.js` / `js-sequence-diagrams` 会生成 `st`、`op1` 等固定 SVG id，
渲染后统一调用 `dom.namespaceDiagramIds(container)` 加 `xf-svg-<seq>-` 前缀，
并同步改写 `url(#id)` / `href="#id"` / ARIA 引用；新增图表渲染路径必须复用该后处理。

**资源加载**：`loadCSS` / `loadJS` 的去重键去掉查询串与哈希，CSS/JS 等待队列与失败记录
（`pendingQueuesCSS/JS`、`failedCSS/JS`）分别维护——`codemirror.min` 等同名资源不能共用队列。
加载失败的资源直接短路回调，避免每次渲染重复发起 404 拖慢预览；仍需保留 `xfEditor.loadFiles.failed` 供调用方感知。

## 同步滚动引擎

- 连续型 `mdPos`（行号 + 行内高度比例）与像素双向互转，支持折行与不等高行。
- 标题配对用 `level|normalizeText` 作 key，两侧按出现序第 n 个配第 n 个；完全无法配对时退化为序列等比对齐。
- 章节内按预览渲染高度比例分配 mdPos。
- 单张单调递增映射表 + 二分插值，正反向严格互逆，端点对齐 `(编辑区最大滚动量, 预览最大滚动量)`。
- 自触发记账 + 400ms 自愈替代布尔锁，动画被打断不会死锁。
- 内容哈希缓存、rect 批量读取、块采样上限、rAF 合帧；媒体加载与字体就绪后重建映射。
- `watch()` 自动绑定，`unwatch()` 自动解绑；`destroy()` 释放全部监听与动画帧。

## 性能约束

- XSS 危险标签正则预编译一次并跨渲染复用。
- 扩展块扫描必须先做 `[[` 门禁，再做正则匹配。
- 章节标题配对走索引表，不做 O(E×P) 嵌套遍历。
- 上传 / 加载失败不得中断队列后续项。
- 大文档渲染避免逐条 `getBoundingClientRect()`；批量读取后统一计算。

## 构建链路

```bash
npm run build:scss    # sass 编译 scss → css，再 cleancss 生成 .min.css
npm run build:js      # node build-inline-flowchart.js → xf_editor.min.js
node build-preview.js # 拼接 lib + 主包 → xf_editor.preview.min.js
npm test              # 浏览器冒烟：18 语法 + 12 XSS + 12 链接 + API/a11y/多实例/DOM id + 关键示例页（68 项）
```

- `build-inline-flowchart.js` 用 uglify-js 压缩源码，`mangle: false`，并把 `lib/flowchart.bundle.min.js` 原样前置；不能直接用 uglify 压缩源码代替，否则丢失内联库。
- `build-preview.js` 的版本头取自 `package.json`，不再重复打包 raphael / underscore。
- 若 CSS 修改涉及既有规则（而非仅追加），必须整份重新生成 `.min.css`，不能沿用旧压缩块。
- 构建完全基于 npm scripts（sass / cleancss / uglify-js）；历史 gulp 任务与一次性 bundle 生成脚本已移除，不要重建或依赖。

## 测试资产

- `tests/run.cjs`：`npm test` 入口，起本地静态服务 + Playwright（自动探测系统 Chrome）。
- `tests/test-runner.html` + `tests/micro-dom-api.test.js`：micro-DOM API 测试页，供人工在浏览器打开。
- 一次性验证脚本（`.mjs` / `/tmp/*.cjs`）用后即删，不进入版本库；全部回归能力集中在 `run.cjs`。
- `examples/*.html`：68 个功能示例页，改造渲染逻辑后应做全量浏览器冒烟。
