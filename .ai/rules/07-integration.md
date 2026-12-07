# 集成与离线部署（2.1.2）

## 编辑器模式（最小可用）

```html
<link rel="stylesheet" href="css/xf_editor.min.css">
<link rel="stylesheet" href="css/xf_editor.themes.min.css">

<div id="editor">
    <textarea style="display:none;"># 标题</textarea>
</div>

<script src="lib/marked.min.js"></script>
<script src="xf_editor.min.js"></script>
<script src="languages/zh-cn.min.js"></script>
<script>
    var editor = xfEditor("editor", {
        path: "./lib/",
        pluginPath: "./plugins/",
        markdown: "# 标题\n\n正文"
    });
</script>
```

`lib/marked.min.js` 必须由页面提供；编辑器主包不含 marked。需要 CodeMirror 时由主包按 `path` 自动加载。

## 纯预览模式

单页只想渲染 Markdown 时，使用 `xf_editor.preview.min.js`：

```html
<link rel="stylesheet" href="css/xf_editor.preview.min.css">
<div id="preview"></div>
<script src="xf_editor.preview.min.js"></script>
<script>
    xfEditor.markdownToHTML("preview", {
        markdown: "# 标题\n\n正文",
        tex: true, tabs: true, columns: true, tooltip: true
    });
</script>
```

预览包已内嵌 marked、prettify、ECharts、主包（含 Raphael / Underscore / flowchart）与 sequence-diagram，不需要再单独引入这些 lib。

## 资源引用规则

| 资源 | 编辑器模式 | 纯预览包 |
|------|-----------|----------|
| `xf_editor.min.js` | 必需 | 已内嵌 |
| `lib/marked.min.js` | 必需（页面引入） | 已内嵌 |
| `lib/raphael.min.js` | 不需（主包已内联） | 已内嵌 |
| `lib/underscore.min.js` | 不需（主包已内联） | 已内嵌 |
| `lib/flowchart.min.js` | 不需（主包已内联 v1.18） | 已内嵌 |
| `lib/sequence-diagram.min.js` | 需要时序图时引入，且放在主包之后 | 已内嵌 |
| `lib/katex/*` | `tex: true` 时按需加载，字体已内嵌 | 同左 |
| `xf_editor.preview.min.js` | 不使用 | 必需 |

`loadCSS()` / `loadScript()` 已支持带 `?v=2.1.2` / `#hash` 的 URL，并按去查询串后的路径去重。

## 独立导出页

`getHTML(true)` 或 `getPreviewedHTML({wrap:true, includeStyles:true, includeScripts:true})` 生成自包含 HTML，可直接保存为 `.html` 离线打开：

- 内联必要 CSS/JS，清理 `data-*-initialized` 运行时标记，交互组件会在独立页重新初始化；
- `theme: "dark"` 输出 `data-theme="dark"`，也可在外部容器的父元素上手动加该属性启用暗色；
- 不引用 CDN 或外部字体。

## 表单提交

设置 `saveHTMLToTextarea: true` 后，原生 textarea 会保存 HTML，便于传统表单后端直接读取；否则默认保存 Markdown 源码。

## 后端上传接口

```json
// 成功
{ "success": 1, "message": "上传成功", "url": "./uploads/image.png" }
// 失败
{ "success": 0, "message": "上传失败" }
```

- 图片字段名 `xf_editor-image-file`，文件字段名 `xf_editor-file-file`。
- 也可用 `uploadFunction(file, meta, done)` 完全接管上传，此时无需任何 `uploadURL`。
- CSRF：页面输出 `<meta name="csrf-token" content="...">` 或配置 `csrfToken`，同源请求自动带 `X-CSRF-TOKEN`。
- 文件删除通知：配置 `fileDeleteURL` 后自动回调服务端清理。

## 目录导航

生成的标题锚点稳定、唯一、保留中文。编辑器内提供 `xfEditor.bindTocNavigation()` 处理内嵌目录、下拉目录与外部 `tocContainer`；点击目录精确滚动预览容器本身，不带动整页，导航期间暂停章节同步并在停止后二次校准。
