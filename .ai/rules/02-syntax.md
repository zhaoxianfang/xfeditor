# 语法全集（2.1.3）

本文件只列当前支持的语法。所有扩展语法均有对应配置开关，未开启时按普通 Markdown 处理。

## 一、Markdown 基础语法

| 写法 | 说明 |
|------|------|
| `# H1` ~ `###### H6` | 六级标题，自动生成稳定唯一锚点（保留中文） |
| `**粗体**`、`*斜体*`、`~~删除线~~` | 文本样式 |
| `` `行内代码` `` | 行内代码 |
| `[文本](url)` | 超链接，自动补 `rel="noopener noreferrer"`；页内锚点用当前窗口跳转；URL 支持任意协议与嵌套括号（自动编码 `%28/%29`），含 `@` 的 URL 不会被 @提及误伤；`<...>` 包裹写法中的空格与引号会编码为 `%20` / `%22` 等百分号序列 |
| `> 引用` | 引用块 |
| `-` / `1.` | 无序 / 有序列表 |
| `---` | 分隔线（链接行后紧跟 `---` 不会误判为 setext 标题） |
| `![alt](url)` | 图片 |

## 二、代码与图表

| 写法 | 说明 | 开关 |
|------|------|------|
| ` ```lang ` | 30+ 语言代码高亮（JetBrains 风格） | 默认 |
| ` ```(.className) ` | 给 `pre` 设置 class | 默认 |
| ` ```(#idName) ` | 给 `pre` 设置 id | 默认 |
| ` ```(hidden) ` | 隐藏代码块，配合 tooltip 悬浮预览 | 默认 |
| ` ```(.cls#id) ` / ` ```(hidden.cls#id) ` | 组合写法 | 默认 |
| ` ```echarts ` | ECharts 图表：bar / line / pie / radar / funnel / tree | `echarts: true` |
| ` ```flow ` | 流程图 | `flowChart: true` |
| ` ```seq ` | 时序图 | `sequenceDiagram: true` |
| `$公式$` / `$$公式$$` | KaTeX 行内 / 块级公式 | `tex: true` |

ECharts 配置示例（树图支持 `theme: "dark"|"light"`、`height`、折叠展开）：

```markdown
```echarts
{"type":"tree","height":500,"series":[{"type":"tree","data":[{"name":"CEO","children":[{"name":"CTO"}]}],"layout":"orthogonal","orient":"LR","initialTreeDepth":2}]}
```
```

## 三、扩展语法

| 写法 | 说明 | 开关 |
|------|------|------|
| `[TOC]` / `[TOCM]` | 平铺目录 / 下拉目录 | `toc: true` / `tocm: true` |
| `- [x]` / `- [ ]` | GFM 任务列表 | `taskList: true` |
| `@username` | @提及链接 | `atLink: true` |
| `<a@b.com>` | 邮箱自动链接，输出 `mailto:` | `emailLink: true` |
| `[========]` | 打印分页符 | `pageBreak: true` |
| `[文本](url){target=_blank}` | 指定链接跳转方式，仅接受 `_blank` / `_self` / `_parent` / `_top`（非法值静默忽略，不拼装属性）；可与已有 title 共存：`[文本](url "提示"){target=_self}` 保留 `title="提示"` 且正确设置 `target`（`download` 指令亦可组合）；`url` 支持 http(s)、相对路径、锚点及 APP 自定义协议（`yoc://`、`weixin://` 等），危险协议会被拦截 | 默认 |
| `[[video]]url[[/video]]` | 视频嵌入 | 默认 |
| `[[file]]url\|名称[[/file]]` | 附件链接 | `fileUpload: true` |
| `[文本](url)` 指向 `.mp4` | 自动识别为视频播放器 | 默认 |
| `[文本](url)` 指向音频后缀 | 输出 `<audio controls>` | 默认 |

## 四、版面布局

| 写法 | 说明 | 开关 |
|------|------|------|
| `[[columns:N]]...[[/columns]]` | N 栏排版（2–6） | `columns: true` |
| `[[tabs]] [[tab:标题]]...[[/tab]] [[/tabs]]` | 标签页，支持嵌套 | `tabs: true` |
| `[[row]] [[col:N]]...[[/col]] [[/row]]` | 10 栏栅格，`N` 为份数 | `grid: true` |
| `[[page:A4]]...[[/page]]` | 纸张页面：A0–A8 / AN / LETTER / LEGAL，超出页高自动分页 | `pageBlock: true` |
| `:<<: 内容 :::` / `:>>: 内容 :::` / `:><: 内容 :::` / `:<>: 内容 :::` | 文本对齐：左 / 右 / 居中 / 两端（justify）；结束标记统一 `:::`；块级（行首开标记 + 行尾闭标记，可跨行含 Markdown 块）与行内（标题/段落/列表项/表格单元格）均支持；不可嵌套；代码中的标记不解析 | `textAlign: true` |

## 五、文本增强

| 写法 | 说明 |
|------|------|
| `{汉字 \| pīn yīn}` | 拼音标注 |
| `^上标^` | 上标 |
| `^^下标^^` | 下标 |
| `<<下标>^<上标>>` | 上下标组合 |
| `!32 文字!` | 字体大小（8–200px） |
| `%badge:文本%` / `%badge:type:文本%` | 徽章：`type` 可选 `new` / `info` / `warning` / `danger`（默认 `info`），文本自动转义 |
| `[^注解名]` + `[^注解名]: 内容` | 脚注系统，自动汇总并支持点击跳转 |

## 六、悬浮提示 Tooltip

统一开关 `tooltip: true`。提示内容支持括号（如 `hi (there)`、CSS 选择器 `:not(.x)`、URL 查询串），渲染时原样保留。

| 写法 | 说明 |
|------|------|
| `[文本](tooltip:text:内容)` | 文本提示（内容含空格可用成对 `"..."` 包裹，引号会自动去除） |
| `[文本](tooltip:image:url)<宽,高>` | 图片提示，按 `object-fit: contain` 缩放；支持相对路径 / http(s) / data:image 位图 base64 |
| `[文本](tooltip:iframe:url)<宽,高>` | 页面提示；支持同源相对路径与 http(s)；禁止 javascript/vbscript/data/blob/file 等协议。同源页面不加 sandbox，跨域页面自动 `sandbox="allow-scripts"` |
| `[文本](tooltip:html:#id)` | DOM 元素提示；选择器支持 `#id` / `.class` / `[attr]` / 标签与组合器（`>`、`+`、`~`、`,`、`*`），非法选择器降级为错误文本提示 |
| `[文本](tooltip:iframe:pre#id)` / `pre.class` | 代码块内容提示（提取 pre 内代码经 Blob 渲染为独立页面） |
| `![alt](url "tooltip:类型:内容")` | 图片自身带悬浮提示（与链接写法同构，不支持 `<w,h>`） |

交互：鼠标悬停显示 / 移出延迟隐藏；点击（触屏）切换显示；键盘 Tab 聚焦显示、Enter/Space 切换、Esc 关闭；弹窗内可停留互动，带方向箭头自动避让视口边缘，窗口缩放时自动重定位。固定宽高时 text / html 类内容自动出现滚动条；image / iframe / html / html-selector 类型弹窗右上角有最大化（还原）与关闭按钮（悬停渐显）。

## 七、字帖与教育

统一开关 `copybook: true`。

| 写法 | 说明 |
|------|------|
| `[[copybook layout="horizontal\|vertical" row="auto\|N" column="auto\|N"]]...[[/copybook]]` | 米字格横竖字帖，行列自动或指定 |
| `[[copybookPinyin]]...[[/copybookPinyin]]` | 拼音格字帖 |
| `(!width:NNN)` | 行级宽度参数，两端对齐 |
| `【居中】` / `【居右】` / `【缩进N】` | 行前缀排版指令 |
| `[^name]` | 两种字帖均支持脚注嵌入 |

字帖 SVG 辅助线由编辑器生成并经严格白名单校验；用户手写的 SVG 会被安全过滤移除。

## 八、表格

- 标准 GFM 表格，`thead` 列数决定 `tbody` 补齐基准（最后一列为空不会丢单元格）。
- 单元格内支持行内代码、KaTeX 公式、拼音 `|` 字符；切分逻辑会跳过代码占位符、数学模式与转义 `\|`。
- 预览区点击单元格可插入/删除行列（`tableEdit: true`）。
