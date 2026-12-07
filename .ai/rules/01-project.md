# 项目结构与定位

## 定位

xfEditor 是面向教育、教学、网页演示、数据呈现与内容排版的开源 Markdown 在线编辑器。基于 CodeMirror 与 marked 构建，内置轻量 micro-DOM，**零外部 DOM 库依赖**，完全离线可用，不依赖任何 CDN。

- 仓库：https://github.com/zhaoxianfang/xfeditor
- 许可：MIT
- 当前版本：`2.1.2`（`xfEditor.version`、`package.json`、`package-lock.json`、插件与语言包注释、构建产物头统一）

## 顶层文件地图

| 路径 | 作用 |
|------|------|
| `xf_editor.js` | **源码主文件**，全部编辑器逻辑与内置 micro-DOM，改功能优先改这里 |
| `xf_editor.min.js` | 主包产物：`xf_editor.js` 压缩后前置内联 flowchart 自包含 bundle |
| `xf_editor.preview.min.js` | 纯预览包：marked / prettify / ECharts / 主包 / sequence-diagram 拼接 |
| `css/` | 编辑器与预览区样式，`.css` 为源、`.min.css` 为压缩产物 |
| `scss/` | 样式源码，通过 sass 编译到 `css/` |
| `lib/` | 第三方依赖（CodeMirror、marked、KaTeX、ECharts、Raphael、flowchart 等） |
| `plugins/` | 对话框类插件（链接、图片、视频、文件、表格、代码块等） |
| `languages/` | `zh-cn` / `zh-tw` / `en` 语言包 |
| `examples/` | 全部功能示例、API 文档页、演示 Markdown |
| `tests/` | 浏览器冒烟测试入口 `run.cjs` 与测试页 |
| `docs/` | 补充 API 参考（micro-DOM） |
| `build-inline-flowchart.js` | 生成 `xf_editor.min.js` |
| `build-preview.js` | 生成 `xf_editor.preview.min.js` |
| `Gulpfile.js` | 历史 gulp 任务，Node 22 下不可用于构建，以 npm scripts 为准 |

## 产物依赖关系（重要）

- `xf_editor.min.js` **已内联** Raphael + Underscore + flowchart.js v1.18。浏览器实测：单独加载主包即暴露 `window.Raphael`、`window._`、`window.flowchart`。
- 因此引用主包的页面**不需要**再加载 `lib/flowchart.min.js`、`lib/raphael.min.js`、`lib/underscore.min.js`。
- `lib/sequence-diagram.min.js` 不在主包内，需要时序图时单独加载，且必须放在主包之后（依赖全局 Raphael 与 `_`）。
- `lib/marked.min.js` 不是主包的一部分：编辑器模式与 `markdownToHTML()` 都要求页面预先引入；纯预览包已内嵌。
- KaTeX 字体已 Base64 内嵌，公式渲染无需外部字体请求。

## 构建命令

```bash
npm run build          # SCSS → CSS → min CSS，再生成内联 flowchart 的主包
node build-preview.js  # 重新生成 xf_editor.preview.min.js（版本号取自 package.json）
npm test               # Playwright 浏览器冒烟测试（语法 / XSS / API / 示例页）
```

注意：修改 `xf_editor.js` 后必须重建 `xf_editor.min.js` 与 `xf_editor.preview.min.js`，否则线上产物仍是旧逻辑。修改 SCSS 后必须重新生成对应 `.min.css`。
