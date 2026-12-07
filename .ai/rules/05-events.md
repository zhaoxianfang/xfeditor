# 事件与回调（2.1.2）

## 绑定方式

```javascript
// 初始化时配置
var editor = xfEditor("editor", {
    onload: function() {},
    onchange: function() {}
});

// 运行时绑定 / 解绑
editor.on("onchange", function() {});
editor.off("onchange");
```

多实例的事件通过实例序号隔离，互不串扰；`destroy()` 会解绑该实例全部监听。

**全局事件隔离约定**：绑定到 `window` / `document` 的常驻事件，命名空间必须带实例后缀
（`".xf_editor-xxx_" + this._uid`），绑定前先按同名命名空间 `off`，`destroy()` 时按同一后缀精确解绑。
否则销毁任一实例会连带解绑其他实例的监听，或重复调用 `setToolbar()` 导致同一实例累积多个处理器。

当前已实例化的命名空间：吸顶滚动 `scroll.xf_editor-autofixed_<uid>`、功能键 `keydown.xf_editor-fkeys_<uid>`、
图片缩放 `mousemove/mouseup.xf_editor-img_<uid>`、窗口尺寸 `resize.xf_editor-resize_<uid>`、
页面加载 `load.xf_editor-pageload_<uid>`、预览/全屏 ESC `keyup.xf_editor-preview_<uid>` / `keyup.xf_editor-fs_<uid>`、
草稿对话框 `keydown.xfEditorDraft_<uid>` / `resize.xfEditorDraft_<uid>`、颜色面板 `mousedown.xf_editor-colorpicker_<uid>`、
工具栏下拉 `click.xf_editor-dropdown_<uid>`、关于对话框 `resize.xf_infoDialog_<uid>`、
创建型对话框 `resize.xf_editor-dialog.<uid>.<seq>` 与拖拽 `mousemove/mouseup/blur.xf_editor-dialogdrag.<uid>.<seq>`。

模块维护 `xfEditor._liveInstances` 存活注册表：`destroy()` 先注销自身，仅当页面已无其他实例时，
才清理旧版无实例后缀的命名空间与 body 上的全局 popup；任一实例仍存活时绝不做全局清理。
`destroy()` 不得清空 `document.onmouseup` / `onmousemove` / `onselectstart` 等宿主页面注册的原生事件属性，
`selectstart` 使用 `selectstart.xf_editor-dialogdrag.<uid>.<seq>` 精确解绑。
ECharts 的 resize 监听按图表 id（`resize.xf_editor-echarts.<chartId>`）精确解绑，不再全量 `off(".xf_editor-echarts")`。

## 编辑器生命周期与内容事件

| 事件 | 触发时机 |
|------|----------|
| `onload` / `onEditorLoad` | 编辑器加载完成 |
| `onPageLoad` | 页面 DOM 加载完成 |
| `onAllAsyncLoad` | 所有异步模块加载完成 |
| `onPageAllLoad` | 页面所有资源加载完成 |
| `onchange` | 内容变更（防抖后） |
| `onbeforesave` / `onaftersave` | 保存前 / 后 |
| `onpreviewing` / `onpreviewed` | 进入预览前 / 后 |
| `onwatch` / `onunwatch` | 开启 / 关闭实时预览 |
| `onresize` | 尺寸变化 |
| `onfullscreen` / `onfullscreenExit` | 进入 / 退出全屏 |
| `oninsert` | 插入文本 |
| `ontablechange` | 表格行列变化 |
| `onimagechange` | 图片尺寸变化 |

## 交互事件

| 事件 | 触发时机 |
|------|----------|
| `onkeydown` / `onkeyup` | 键盘 |
| `onmousedown` / `onmouseup` | 鼠标 |
| `oncursoractivity` | 光标移动 |
| `onfocus` / `onblur` | 焦点 |
| `oncopy` / `oncut` / `onpaste` / `ondrop` | 剪贴板与拖放 |

## 资源上传与删除事件

| 事件 | 载荷 |
|------|------|
| `onFileUploaded` | 上传成功通知 |
| `onImageDeleted` / `onVideoDeleted` / `onAudioDeleted` / `onFileDeleted` | `{type, url, name, stillUsed, event}` |

删除事件由编辑区内容变更触发，对比资源引用基线；程序化调用 `setMarkdown` / `setValue` / `appendMarkdown` / `clear` 会重置基线，不会误报。图片/附件被删除时可能同时收到 `onImageDeleted`（语法删除）与 `onFileDeleted`（服务端清理通知），二者以 `event` 区分、互补使用。

## 状态属性

| 属性 | 说明 |
|------|------|
| `editor.state.watching` | 是否启用实时预览 |
| `editor.state.loaded` | 是否加载完成 |
| `editor.state.preview` | 是否处于预览模式 |
| `editor.state.fullscreen` | 是否全屏 |

## 资源删除服务端通知

配置 `fileDeleteURL` 后，编辑器删除已上传资源会自动通知服务端清理，避免僵尸文件。请求头附带 `X-CSRF-TOKEN`（取自 `csrfToken` / `<meta name="csrf-token">` / `window.Laravel.csrfToken` 等，仅同源附加）。
