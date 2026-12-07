# API（2.1.2）

## 静态入口

```javascript
var editor = xfEditor("editor", { markdown: "# 标题" });   // 创建实例
xfEditor.markdownToHTML("preview", { markdown: "# 标题" }); // 纯预览渲染
```

`xfEditor.markdownToHTML(id, options)` 为**同步 API**，要求页面已引入 `lib/marked.min.js`；未引入时输出明确错误并安全返回。第一个参数是目标容器 ID，Markdown 来自 `options.markdown` 或容器内 `textarea`。

## 静态成员

| 成员 | 说明 |
|------|------|
| `xfEditor.version` | `"2.1.2"` |
| `xfEditor.dom` | 内置 micro-DOM 唯一入口，无别名 |
| `xfEditor.defaults` | 全局默认配置对象 |
| `xfEditor.marked` / `xfEditor.CodeMirror` / `xfEditor.katex` | 第三方解析器实例 |
| `xfEditor.toolbarModes` | 工具栏预设 |
| `xfEditor.langs` / `registerLang(name, obj)` / `getLang(name)` | 语言包注册与获取 |
| `xfEditor.filterHTMLTags(html, filters)` | HTML 白名单过滤（XSS） |
| `xfEditor.escapeHtml(str)` | HTML 实体转义 |
| `xfEditor.escapeMarkdownText(str)` | Markdown 结构符转义 |
| `xfEditor.safeFileName(name)` | 文件名安全化 |
| `xfEditor.firstHeading(markdown, level)` | 提取首个标题文本 |
| `xfEditor.dateFormat(format, [date])` | 类 PHP 格式日期化；`date` 可为 Date / 时间戳 / 字符串 |
| `xfEditor.base64Encode` / `base64Decode` | UTF-8 安全的 Base64 编解码 |
| `xfEditor.markdownToCRenderer` / `tocDropdownMenu` | 目录渲染器 |
| `xfEditor.loadPlugin(url, cb)` / `loadCSS(url)` / `loadScript(url)` | 资源加载，具备去重与并发排队 |
| `xfEditor.loadKaTeX([basePath], [cb])` | 按需加载 KaTeX |
| `xfEditor.notify(msg, type)` | 全局通知 |

不存在 `xfEditor.lang`（正确为 `xfEditor.langs`）与静态 `xfEditor.executePlugin`（它是实例方法）。

## 实例方法：内容与导出

| 方法 | 说明 |
|------|------|
| `getMarkdown()` / `setValue(v)` / `setMarkdown(md)` | 读写源码 |
| `appendMarkdown(md)` / `insertValue(v)` / `replaceSelection(v)` | 插入内容 |
| `clear()` | 清空（会重置资源删除检测基线） |
| `getHTML([opts])` | 完整 HTML；支持布尔简写、`wrap`、`theme`、SEO、外部资源选项 |
| `getPreviewedHTML([opts])` | 预览片段；支持 `rawMarkdown`、`includeStyles`、`includeScripts`、`wrap`、`title`、`lang`、`charset`、`theme`、`meta` |
| `getUseTypes()` / `getDetectedFeatures()` | 检测所用扩展特性，用于按需导出 |
| `getExportFileName()` / `setExportFileName(name)` | 读写导出文件名 |
| `exportFile(name, format)` | 导出 `pdf` / `word`(.doc) / `markdown` / `html` / `txt` |

导出自包含模式会内联必要 CSS/JS 并清理运行时初始化标记，使 Tabs / Tooltip / 代码复制 / ECharts / 流程图 / 时序图在独立页面中仍可交互；默认 `getPreviewedHTML()` 保持返回原始片段。

## 实例方法：选区、控制与生命周期

| 方法 | 说明 |
|------|------|
| `getSelection()` / `setSelection(from, to)` / `getCursorPosition()` / `setCursor(pos)` | 选区与光标，坐标为 `{line, ch}` |
| `focus()` / `getWordCount()` | 聚焦与字数 |
| `resize([w,h])` / `width([w])` / `height([h])` | 尺寸 |
| `recreate()` / `save()` / `gotoLine(n)` | 重建 / 手动渲染 / 跳行 |
| `watch()` / `unwatch()` | 开关实时预览（自动绑定/解绑章节同步） |
| `bindChapterSync()` / `unbindChapterSync()` | 同步引擎手动管理 |
| `suspendSyncScroll()` / `resumeSyncScroll()` | 程序化更新时临时挂起同步 |
| `scrollToLineNum(line, linePercent)` | 定位并同步预览 |
| `setSplitRatio(r)` / `getSplitRatio()` | 双栏比例 |
| `previewing()` / `previewed()` / `fullscreen()` / `fullscreenExit()` | 预览与全屏 |
| `show()` / `hide()` / `destroy()` | 显隐与销毁（释放监听器、定时器、动画帧） |
| `setLang(lang)` | 切换语言 |
| `setTheme(t)` / `setEditorTheme(t)` / `setPreviewTheme(t)` | 主题切换 |
| `showToolbar()` / `hideToolbar()` | 工具栏 |
| `createDialog(opts)` / `showInfoDialog()` / `hideInfoDialog()` / `lockScreen(bool)` | 弹窗 |
| `on(event, cb)` / `off(event)` | 事件 |
| `set(k,v)` / `config(k,v)` | 运行时配置 |
| `addKeyMap(m)` / `removeKeyMap(m)` | 快捷键 |
| `executePlugin(name, path)` | 执行插件（仅实例方法） |
| `search()` / `searchReplace()` / `searchReplaceAll()` | 搜索替换 |
| `linkDialog()` / `referenceLinkDialog()` / `canvasDialog()` / `showColorPicker()` / `applyColor(c)` | 插入工具 |
| `initCodeCopy(el)` / `previewCodeHighlight()` / `katexRender()` / `flowChartAndSequenceDiagramRender()` | 渲染扩展 |
| `initECharts()` / `initTabs()` / `initColumns()` / `initBanners()` / `initTooltips()` | 组件初始化 |
| `saveDraft()` / `clearDraft()` / `showDraftRecovery()` | 草稿 |

## 工具栏自定义

```javascript
xfEditor("editor", {
    toolbarIcons: ["undo","redo","|","bold", { "标题": ["h1","h2","h3"] }, "|","watch","preview"],
    toolbarCustomIcons: { lowercase: '<a href="javascript:;"><i class="fa">a</i></a>' },
    toolbarHandlers: { ucwords: function() { /* ... */ } }
});
```

`toolbarIcons` 接受预设名 `"full"` / `"simple"` / `"mini"` 或数组；对象项生成下拉分组；`toolbarDropdown: false` 可关闭下拉。
