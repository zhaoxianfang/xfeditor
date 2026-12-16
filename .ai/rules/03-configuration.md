# 配置选项（2.1.3）

初始化方式：`xfEditor("容器ID", { ...配置 })`。默认值来自 `xfEditor.defaults`，以 `xf_editor.js` 源码为准。

## 核心

| 选项 | 默认值 | 说明 |
|------|--------|------|
| `width` / `height` | `"100%"` | 尺寸 |
| `path` | `"./lib/"` | 依赖模块路径 |
| `mode` | `"gfm"` | `"gfm"` / `"markdown"` |
| `markdown` | `""` | 初始内容 |
| `readOnly` | `false` | 只读 |
| `autoFocus` | `true` | 自动聚焦 |
| `autoHeight` | `false` | 自适应高度 |
| `saveHTMLToTextarea` | `false` | 表单提交时保存 HTML |
| `lang` | `"zh-cn"` | 界面语言，支持 `zh-cn` / `zh-tw` / `en` |

## 外观

| 选项 | 默认值 | 说明 |
|------|--------|------|
| `theme` | `""` | 整体主题 |
| `editorTheme` | `"default"` | CodeMirror 编辑区主题 |
| `previewTheme` | `""` | 预览区主题（`default` / `dark`） |
| `fontSize` | `"13px"` | 字体大小 |
| `placeholder` | `"写点什么吧~"` | 占位提示 |

## 预览

| 选项 | 默认值 | 说明 |
|------|--------|------|
| `watch` | `true` | 实时预览 |
| `delay` | `80` | 解析延迟（ms） |
| `previewCodeHighlight` | `true` | 预览区代码高亮 |
| `syncScroll` | `true` | 章节双向同步滚动 |
| `syncScrollSmooth` | `false` | 缓动跟随（默认瞬时 1:1） |
| `splitRatio` | `0.5` | 双栏宽度比例，范围 `0.2~0.8`，也接受 `50` / `"50%"` |

## CodeMirror 编辑

| 选项 | 默认值 | 说明 |
|------|--------|------|
| `tabSize` | `4` | Tab 宽度 |
| `lineNumbers` | `true` | 行号 |
| `lineWrapping` | `true` | 自动换行 |
| `autoCloseBrackets` | `true` | 自动闭合括号 |
| `styleActiveLine` | `true` | 当前行高亮 |
| `matchBrackets` | `true` | 匹配括号 |

## 工具栏与辅助

| 选项 | 默认值 | 说明 |
|------|--------|------|
| `toolbar` | `true` | 显示工具栏 |
| `toolbarAutoFixed` | `true` | 滚动固定 |
| `toolbarIcons` | `"full"` | `"full"` / `"simple"` / `"mini"` 或自定义数组 |
| `toolbarDropdown` | `true` | 下拉分组 |
| `toolbarTitles` | `{}` | 自定义按钮 hover / aria-label 提示（优先级高于语言包） |
| `toolbarCustomIcons` / `toolbarHandlers` | `{}` | 自定义按钮与处理器 |
| `codeFold` | `false` | 代码折叠 |
| `gotoLine` | `true` | 跳转到行 |
| `searchReplace` | `true` | 搜索替换 |
| `autoLoadModules` | `true` | 自动加载依赖 |

## 弹窗

| 选项 | 默认值 | 说明 |
|------|--------|------|
| `dialogLockScreen` | `true` | 弹窗锁屏 |
| `dialogShowMask` | `true` | 显示遮罩 |
| `dialogDraggable` | `true` | 可拖拽 |
| `dialogMaskOpacity` | `0.1` | 遮罩透明度 |

## 上传

| 选项 | 默认值 | 说明 |
|------|--------|------|
| `imageUpload` | `false` | 图片上传 |
| `imageFormats` | `jpg,jpeg,gif,png,bmp,webp,avif` | 图片格式白名单（不含 SVG） |
| `imageUploadURL` | `""` | 图片上传地址 |
| `fileUpload` | `false` | 文件上传 |
| `fileFormats` | `doc,docx,pdf,txt,zip,rar,xls,xlsx,ppt,pptx,mp4,mp3` | 文件格式白名单 |
| `fileUploadURL` | `""` | 文件上传地址 |
| `videoUploadURL` | `""` | 视频上传地址 |
| `dropPasteUpload` | `true` | 拖放/粘贴上传 |
| `dropPasteAtMouse` | `true` | 插入到最近鼠标位置 |
| `dropPasteMaxFiles` | `10` | 单次最大文件数，`0` 不处理 |
| `dropPasteFallbackToBase64` | `true` | 图片上传失败/无接口时内联 base64 |
| `dropPasteBase64MaxSize` | `5MB` | base64 单图上限 |
| `uploadMaxSize` | `10MB` | 图片单文件上限 |
| `uploadMaxFileSize` | `50MB` | 视频/附件单文件上限 |
| `strictMimeCheck` | `true` | 校验扩展名、MIME 与文件头 |
| `allowedUploadProtocols` | `http: https: mailto: tel: ftp: / ./ ../` | 返回地址协议白名单 |
| `uploadFunction` | `null` | 自定义上传 `(file, meta, done)`，优先于 URL 上传，无需配置任何 uploadURL |
| `uploadHeaders` | `{}` | XHR 附加请求头 |
| `uploadTimeout` | `30000` | 上传超时（ms），超时继续处理队列 |
| `onUploadProgress` / `onUploadError` | 空函数 | 进度与失败回调 |

服务端成功响应统一形如 `{ "success": 1, "message": "...", "url": "..." }`（字段兼容多种别名，由 `_parseUploadResult` 归一）。

## 扩展功能

| 选项 | 默认值 | 说明 |
|------|--------|------|
| `tex` | `false` | KaTeX 公式 |
| `flowChart` / `sequenceDiagram` | `false` | 流程图 / 时序图 |
| `taskList` | `true` | 任务列表 |
| `toc` / `tocm` | `true` / `false` | 目录 / 下拉目录 |
| `tocContainer` | `""` | 外部目录容器 |
| `tocStartLevel` | `1` | 目录起始级别 |
| `htmlDecode` | `false` | HTML 过滤开关；XSS 过滤始终执行，与此项无关 |
| `pageBreak` | `true` | 分页符 |
| `atLink` / `emailLink` | `true` | @链接 / 邮箱链接 |
| `pinyin` | `false` | 拼音标注 |
| `textAlign` | `true` | 文本对齐（`:<<:`/`:>>:`/`:><:`/`:<>:` + `:::`） |
| `tableEdit` | `true` | 表格行列编辑 |
| `echarts` | `false` | ECharts 图表 |
| `tabs` / `columns` / `grid` | `true` | 标签页 / 多栏 / 栅格 |
| `tooltip` / `copybook` / `pageBlock` | `true` | 悬浮提示 / 字帖 / 纸张 |
| `previewOnly` | `false` | 纯预览模式 |
| `csrfToken` / `csrfFieldName` | `""` / `"_token"` | CSRF token 与隐藏字段名 |

## 草稿

| 选项 | 默认值 | 说明 |
|------|--------|------|
| `draftAutoSave` | `false` | 自动保存 |
| `draftInterval` | `30` | 间隔（秒） |
| `draftMaxDays` | `30` | 保留天数 |
