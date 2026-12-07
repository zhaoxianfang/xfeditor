# xfEditor AI 工作入口

本目录是 xfEditor 当前版本（2.1.3）的**唯一权威知识快照**。AI 编辑器在修改本仓库任何代码前，必须先进入 `.ai/rules/` 并读完本文件，再按主题按需读取下列文档。

## 阅读顺序

| 顺序 | 文件 | 何时必须读 |
|------|------|-----------|
| 1 | `01-project.md` | 任何任务开始 |
| 2 | `02-syntax.md` | 涉及语法解析、渲染、示例内容 |
| 3 | `03-configuration.md` | 涉及初始化参数、默认值 |
| 4 | `04-api.md` | 涉及公开接口、导出、插件 |
| 5 | `05-events.md` | 涉及回调、事件绑定、生命周期 |
| 6 | `06-security.md` | 涉及 XSS、上传、协议、CSRF |
| 7 | `07-integration.md` | 涉及页面接入、资源引用、离线部署 |
| 8 | `08-architecture.md` | 涉及内部模块、构建、性能 |
| 9 | `09-conventions.md` | 提交代码前的自检 |

## 目录纪律

- 本目录**只保存当前版本事实**：语法、配置、接口、事件、安全、构建与集成规范。
- 不写版本变更记录、不写历史沿革、不写已废弃或不再支持的语法与 API、不写旧版本兼容方案。
- 需要了解历史决策时，请读取 git 提交记录或仓库根目录的 `README.md`，不要写入本目录。
- 修改源码后，若本目录所述事实发生变化，**必须同步更新对应文档**，否则视为未完成。

## 一分钟速览

- 定位：基于 CodeMirror + marked 的可嵌入 Markdown 编辑器，零外部 DOM 库依赖（内置 micro-DOM），完全离线可用。
- 核心产物：`xf_editor.js` / `xf_editor.min.js`（编辑器）、`xf_editor.preview.min.js`（纯预览包）。
- 全局入口：`window.xfEditor`；DOM 工具唯一入口 `xfEditor.dom`；版本号 `xfEditor.version === "2.1.3"`。
- 初始化：`xfEditor("容器ID", { ...配置 })`，返回实例。
- 纯预览渲染：`xfEditor.markdownToHTML("容器ID", { markdown, ...配置 })`。
- 导出：实例方法 `getHTML()` / `getPreviewedHTML(options)` / `exportFile(name, format)`。
- 构建：`npm run build`（SCSS→CSS→min CSS + 内联 flowchart 生成主包），`node build-preview.js` 生成预览包，`npm test` 跑浏览器冒烟测试。
