# xfEditor 使用指南 v2.1.3

> xfEditor v2.1.3 完整使用手册

---

## 📖 目录

1. [快速开始](#快速开始)
2. [配置选项](#配置选项)
3. [Markdown 扩展语法](#markdown-扩展语法)
4. [键盘快捷键](#键盘快捷键)
5. [API 参考](#api-参考)
6. [最佳实践](#最佳实践)
7. [常见问题](#常见问题)

---

## 🚀 快速开始

### 基础用法

```html
<!DOCTYPE html>
<html>
<head>
    <link rel="stylesheet" href="css/xf_editor.min.css" />
</head>
<body>
    <div id="editor">
        <textarea style="display:none;"># Hello xfEditor</textarea>
    </div>
    <script src="xf_editor.min.js"></script>
    <script type="text/javascript">
        var editor = xfEditor("editor", {
            width: "100%",
            height: 600,
            path: "lib/",
            pluginPath: "plugins/"  // ★ 工具栏弹窗功能必需
        });
    </script>
</body>
</html>
```

### 纯预览模式

```javascript
xfEditor.markdownToHTML("preview-container", {
    markdown: "# Hello World",
    htmlDecode: "style,script,iframe",
    toc: true,
    tex: true,
    echarts: true,
    tabs: true,
    columns: true,
    tooltip: true,
    copybook: true,
    pageBlock: true,
    video: true,
    file: true
});
```

### 🚀 预览打包文件（推荐） `xf_editor.preview.min.js` 打包文件，合并了预览模式所有依赖：

```html
<!-- 单个打包文件（1 个 HTTP 请求） -->
<script src="xf_editor.preview.min.js"></script>
```

**打包文件包含：** marked + prettify + raphael + underscore + sequence-diagram + flowchart + echarts + xfEditor

> 内置 micro-DOM，无需外部库：编辑器已内置零依赖 micro-DOM。

**构建产物**：v2.1.3 仅提供浏览器全局脚本（`xf_editor.js`、`xf_editor.min.js`、`xf_editor.preview.min.js`）。插件与语言包通过 `window.xfEditor` 注册，无需模块加载器。

---

## ⚙️ 配置选项

### 核心功能

| 选项 | 默认值 | 说明 |
|------|--------|------|
| `width` | `"100%"` | 编辑器宽度 |
| `height` | `"100%"` | 编辑器高度 |
| `path` | `"./lib/"` | 依赖库路径（CodeMirror、marked 等） |
| `pluginPath` | `"../plugins/"` | ★ 插件路径，工具栏弹窗（图片、视频、表格等）依赖此路径加载 |
| `theme` | `""` | 编辑器整体主题 |
| `editorTheme` | `"default"` | CodeMirror 编辑区主题 |
| `previewTheme` | `""` | 预览区主题 |
| `markdown` | `""` | 初始化 Markdown 内容 |

### 预览功能

| 选项 | 默认值 | 说明 |
|------|--------|------|
| `watch` | `true` | 实时预览 |
| `delay` | `80` | 解析延迟 (ms)，从 300ms 降至 80ms |
| `previewCodeHighlight` | `true` | 预览区代码高亮 |
| `syncScroll` | `true` | 编辑区与预览区章节同步滚动（H1~H8 章节定位 + 章节内高度比例） |
| `splitRatio` | `0.5` | 双栏模式中编辑区宽度比例（0.2~0.8）；中间分隔线可鼠标/触摸拖动调整 |

### 扩展语法

| 选项 | 默认值 | 说明 |
|------|--------|------|
| `tex` | `false` | KaTeX 数学公式 |
| `flowChart` | `false` | 流程图 |
| `sequenceDiagram` | `false` | 时序图 |
| `taskList` | `true` | 任务列表 |
| `toc` | `true` | 目录生成 |
| `atLink` | `true` | @链接 |
| `emailLink` | `true` | 邮件链接 |
| `pinyin` | `false` | 拼音标注 |
| `textAlign` | `true` | 文本对齐 |
| `tableEdit` | `true` | 表格编辑 |
| `echarts` | `false` | ECharts 图表 |
| `tabs` | `true` | Tabs 标签页 |
| `columns` | `true` | 多列排版 |
| `grid` | `true` | 栅格化布局 |
| `tooltip` | `true` | 悬浮提示 |
| `copybook` | `true` | 字帖（横竖字帖 + 拼音格） |
| `pageBlock` | `true` | 纸张页面 |
| `video` | `true` | 视频列表 [[video]] |
| `file` | `true` | 文件列表 [[file]] |
| `previewOnly` | `false` | 纯预览模式（禁用编辑功能） |

> **邮件链接**：`emailLink: true` 时，`<a@b.com>` 与 `[文本](mailto:a@b.com)` 均渲染为可点击的 `mailto:` 链接；协议白名单校验在实体解码后执行，编码绕过无效。
> **草稿清除**：开启 `draftAutoSave` 后，恢复草稿弹窗中点击「清除所有」将直接清除全部草稿，不再二次确认。
> **零旧兼容**：仅支持本文档所列最新语法；旧版字帖（田字格/米字格/混合格）、`~...~` 上下标、`->` 行首对齐等写法均已移除。

---

## 📝 Markdown 扩展语法

### 1. ECharts 图表 (`echarts: true`)

支持柱状图、折线图、饼图、雷达图、漏斗图、**树图/脑图**：

#### 基础图表
````markdown
```echarts
{
  "type": "bar",
  "title": {"text": "月度销售"},
  "xAxis": {"data": ["1月", "2月", "3月"]},
  "yAxis": {},
  "series": [{"type": "bar", "data": [120, 200, 150]}]
}
```
````

#### 树图/脑图
````markdown
```echarts
{
  "theme": "dark",
  "type": "tree",
  "height": 500,
  "title": {"text": "产品技术架构", "subtext": "点击节点圆圈可折叠/展开"},
  "series": [{
    "type": "tree",
    "data": [{
      "name": "🚀 智能中枢",
      "children": [
        {"name": "📊 数据分析", "children": [
          {"name": "实时看板", "value": 95},
          {"name": "异常检测", "value": 88}
        ]},
        {"name": "🤖 AI 引擎", "children": [
          {"name": "NLP", "value": 92},
          {"name": "CV", "value": 85}
        ]}
      ]
    }],
    "layout": "orthogonal",
    "orient": "LR",
    "expandAndCollapse": true,
    "initialTreeDepth": 2
  }]
}
```
````

**树图配置参数**：
| 参数 | 说明 | 可选值 |
|------|------|--------|
| `"type"` | 图表类型 | `"tree"` |
| `"theme"` | ECharts 主题 | `"dark"`, `"light"` |
| `"height"` | 容器高度（px） | 默认 400 |
| `"layout"` | 树图布局 | `"orthogonal"` 正交 |
| `"orient"` | 树方向 | `"LR"`, `"TB"`, `"RL"`, `"BT"` |
| `"expandAndCollapse"` | 节点折叠展开 | `true` / `false` |
| `"initialTreeDepth"` | 初始展开层级 | 数字（-1 表示全部展开） |
| `"roam"` | 缩放/平移 | `true` / `false` / `"scale"` / `"move"` |

所有图表类型均支持 `"theme"` 和 `"height"` 通用配置🎨

### 2. 代码块属性扩展

代码块支持设置 `<pre>` 标签的 **class**、**id** 或 **hidden** 属性，用于自定义样式、DOM 操作或隐藏代码块。

**语法**：

````markdown
# 设置 class 属性
```(.test_class_dom)
Hello World
```

# 设置 id 属性
```(#test_id_dom)
Hello World
```

# 同时设置 class 和 id
```(.myclass#myid)
Hello World
```

# 隐藏代码块
```(hidden)
这段代码块在页面上不可见
```

# 隐藏 + class + id
```html(hidden.code-snippet#example1)
<div>隐藏的 HTML 代码</div>
```

# 带语言标识 + 属性
```javascript(.code-snippet#example1)
const x = 42;
```
````

**生成的 HTML**：
```html
<!-- ```(.test_class_dom) →  -->
<pre class="test_class_dom"><code>Hello World</code></pre>

<!-- ```javascript(#example1) →  -->
<pre id="example1"><code class="lang-javascript">const x = 42;</code></pre>

<!-- ```(.myclass#myid) →  -->
<pre class="myclass" id="myid"><code>Hello World</code></pre>

<!-- ```(hidden) →  -->
<pre style="display:none!important"><code>这段代码块在页面上不可见</code></pre>

<!-- ```html(hidden.code-snippet#example1) →  -->
<pre class="code-snippet" id="example1" style="display:none!important"><code class="lang-html">...</code></pre>
```

**应用场景**：
- 与 `tooltip:iframe:pre#xxx` 配合使用，实现代码块内容悬浮预览
- 使用 `hidden` 隐藏代码块，通过 tooltip 悬浮展示预览效果
- 自定义特定代码块的 CSS 样式
- JavaScript 中快速定位特定代码块

### 3. Tabs 标签页 (`tabs: true`)

```markdown
[[tabs]]
[[tab:产品介绍]]
xfEditor 是一款开源 Markdown 编辑器...
[[/tab]]
[[tab:功能特性]]
支持实时预览、双向同步滚动与丰富扩展语法...
[[/tab]]
[[/tabs]]
```

### 4. 多列排版 (`columns: true`)

```markdown
[[columns:3]]
### 第一栏
内容...

### 第二栏
内容...

### 第三栏
内容...
[[/columns]]
```

### 5. 栅格化布局 (`grid: true`) <span class="badge badge-new">NEW</span>

实现类似 Bootstrap 的 10 栏栅格化布局系统，使用 `[[row]]...[[/row]]` 和 `[[col:N]]...[[/col]]` 语法。

#### 5.1 基础语法

```markdown
[[row]]
[[col:3]]
占 3 栏 = 30% 宽度
[[/col]]
[[col:7]]
占 7 栏 = 70% 宽度
[[/col]]
[[/row]]
```

#### 5.2 自动平分列宽

当 `[[col]]` 不带数字时，行内所有 col 平分 100% 宽度：

```markdown
[[row]]
[[col]]
第 1 栏（2 个 col，各 50%）
[[/col]]
[[col]]
第 2 栏（2 个 col，各 50%）
[[/col]]
[[/row]]
```

#### 5.3 混合显式与自动列宽

```markdown
[[row]]
[[col:3]]
显式 30%
[[/col]]
[[col:5]]
显式 50%
[[/col]]
[[col]]
自动 20%（剩余空间）
[[/col]]
[[/row]]
```

#### 5.4 嵌套支持

每个 `[[col]]` 内部可以嵌套其他 xfEditor 扩展语法：
- ✅ 代码块（\`\`\`）
- ✅ 表格
- ✅ ECharts 图表（\`\`\`echarts）
- ✅ Tabs 标签页（[[tabs]]）
- ✅ 所有 Markdown 基础语法

```markdown
[[row]]
[[col:4]]
### 代码示例
\`\`\`javascript
console.log("嵌套代码");
\`\`\`
[[/col]]
[[col:6]]
### 标签页
[[tabs]]
[[tab:标签A]]
嵌套标签页内容
[[/tab]]
[[/tabs]]
[[/col]]
[[/row]]
```

#### 5.5 参数说明

| 参数 | 说明 | 默认值 |
|------|------|--------|
| `N` in `[[col:N]]` | 列宽（1-10），占 N×10% 宽度 | 自动平分 |
| 每个 `[[row]]` | 独占 100% 水平宽度 | - |
| 响应式断点 | ≤768px 时自动堆叠 | 768px |

### 6. 纸张页面 (`pageBlock: true`)

以标准纸张尺寸展示内容，支持自动分页：

```markdown
[[page:A4 header="文档标题" footer="第 {page} 页 / 共 {total} 页"]]
# 文档标题

内容...

[========]  <!-- 手动分页符 -->

更多内容...
[[/page]]
```

**支持的纸张规格**：
- A系列：A0 ~ A8
- AN：等同于 A4
- LETTER：美国信纸
- LEGAL：美国法律用纸

**页头页脚占位符**：
- `{page}` - 当前页码
- `{total}` - 总页数

### 7. 拼音标注 (`pinyin: true`)

```markdown
{你 | nǐ} {好 | hǎo}
{中国 | zhōng guó}
{学习 | xué xí}
```

**拼音输入技巧**：
- 使用带声调符号的字母：ā á ǎ à
- 多字词语用空格分隔拼音
- 每个汉字上方精确对应一个拼音音节
- 参照 [拼音参照表](examples/pinyin-reference.html) 获取完整声母韵母列表

**：拼音中嵌入脚注**：
```markdown
{疑[^yi]是地上[^shang]霜 | yí shì dì shàng shuāng}。

[^yi]: 疑：怀疑
[^shang]: 上：方位词，上面、上方
```
> 脚注标记上方显示空白拼音占位，保证每个字上方都有对应位置，视觉对齐一致。

### 8. 文本对齐 (`textAlign: true`)

```markdown
:<<: 左对齐内容 :::
:>>: 右对齐内容 :::
:><: 居中对齐内容 :::
:<>: 两端对齐内容 :::
```

- 开标记：`:<<:`（左）/ `:>>:`（右）/ `:><:`（居中）/ `:<>:`（两端）；结束标记统一为 `:::`；
- 支持块级（开标记位于行首、闭标记位于行尾，可跨多行并包含标题/列表/引用等 Markdown 块）与行内（标题、段落、列表项、表格单元格）；
- 不可嵌套；缺少 `:::` 结束标记时按普通文本输出；代码块与行内代码中的标记不会被解析。

**键盘快捷键**：
- `Ctrl+Alt+L` - 左对齐
- `Ctrl+Alt+C` - 居中对齐
- `Ctrl+Alt+R` - 右对齐
- `Ctrl+Alt+J` - 两端对齐

### 9. 悬浮提示 (`tooltip: true`)

**新版统一语法**：

```markdown
[触发文本](tooltip:类型:内容)<宽度,高度>
```

**支持的类型**：
- `text` - 文本内容
- `image` - 图片URL
- `iframe` - 页面URL
- `iframe:pre` - 代码块内容（页面 `<pre>` 元素，配合代码块属性扩展使用）
- `html` - CSS选择器（引用页面DOM元素）

---

#### 8.1 文本类型

**基础用法**：
```markdown
[悬停查看](tooltip:text:这是提示内容)
```

**设置固定宽高**（超出自动滚动）：
```markdown
[百度简介](tooltip:text:百度（NASDAQ: BIDU）是全球最大的中文搜索引擎，创立于2000年1月1日，总部位于中国北京。)<50,20>
```

**图片作为触发对象**：
```markdown
[../images/logo.png](tooltip:text:这是通过图片路径触发的文本悬浮提示。)
```

---

#### 8.2 图片类型

**基础用法**（自动宽高）：
```markdown
[查看Logo](tooltip:image:../images/logo.png)
```

**设置固定宽高**（图片拉伸/缩放）：
```markdown
[Logo 50x40](tooltip:image:../images/logo.png)<50,40>
[Logo 100x80](tooltip:image:../images/logo.png)<100,80>
```

**使用引号包围URL**（推荐）：
```markdown
[外部图片](tooltip:image:"https://picsum.photos/300/200?random=1")<120,80>
[随机图片](tooltip:image:'https://picsum.photos/200/150?random=2')<100,75>
```

---

#### 8.3 iframe 类型

**基础用法**：
```markdown
[查看示例页面](tooltip:iframe:./simple.html)
```

**设置固定宽高**（超出自动滚动）：
```markdown
[小窗口](tooltip:iframe:./simple.html)<100,60>
[中窗口](tooltip:iframe:./simple.html)<200,120>
[大窗口](tooltip:iframe:./simple.html)<300,180>
```

**使用引号包围URL**：
```markdown
[外部页面](tooltip:iframe:"https://example.com")<200,150>
```

**iframe 控制按钮**：
- iframe 类型 Tooltip 弹窗右上角自动显示「最大化」⛶ 和「关闭」✕ 按钮
- **最大化**：将弹窗切换为全屏模式（96vw × 92vh），再次点击恢复原始尺寸
- **关闭**：立即关闭 Tooltip 弹窗，无需等待延迟
- 按钮在 hover 时显示完整颜色（最大化蓝色，关闭红色），半透明常驻显示

---

#### 8.4 HTML 类型（CSS选择器）

**Class选择器**：
```markdown
[查看产品卡片](tooltip:html:.test_tooltip1)<150,100>
```

**ID选择器**：
```markdown
[查看ID元素](tooltip:html:#test_tooltip_id)<160,80>
```

**使用引号包围选择器**：
```markdown
[带引号的class](tooltip:html:".test_tooltip1")<140,90>
[带引号的ID](tooltip:html:"#test_tooltip_id")<150,85>
```

**HTML元素定义**：
```html
<!-- 在页面中定义隐藏元素 -->
<div class="test_tooltip1" style="display:none;">
    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                padding: 15px; border-radius: 8px; color: #fff;">
        <h4>🎯 产品特性</h4>
        <p>这是通过CSS选择器引用的HTML内容</p>
        <ul>
            <li>实时预览</li>
            <li>30+ 语言代码高亮</li>
            <li>ECharts 图表嵌入</li>
        </ul>
    </div>
</div>

<div id="test_tooltip_id" style="display:none;">
    <div style="background: #f0f8ff; padding: 15px; border-radius: 8px;">
        <h4 style="color: #1976D2;">📚 ID选择器示例</h4>
        <p>这是通过ID选择器引用的内容。</p>
    </div>
</div>
```

---

#### 8.5 iframe:pre 类型（代码块悬浮预览）

配合**代码块属性扩展**使用，可以将页面中指定 `<pre>` 元素的内容以悬浮 iframe 方式展示。

**语法**：

```markdown
# 按 ID 选择器
[查看代码示例](tooltip:iframe:pre#test_id_dom)

# 按 class 选择器
[查看代码示例](tooltip:iframe:pre.test_class_dom)
```

**前提条件**：需要先在代码块中设置对应的 class 或 id 属性：

````markdown
```(.test_class_dom)
function hello() {
    console.log("Hello World");
}
```
````

**行为特性**：
- **HTML 内容**会被浏览器解析渲染为完整页面效果（DOM + CSS + JS）
- **纯文本内容**（JS/Python 等）在 iframe 中以默认样式直接显示
- **每次鼠标悬停**动态创建 Blob URL，确保 iframe 中的 JS 代码每次悬停都重新执行
- **鼠标离开**时自动释放 Blob URL，避免内存泄漏
- Tooltip 背景为白色，与文本类型的深色背景区分

````markdown
```html(#demo-page)
<!DOCTYPE html>
<html><body><h1>Hello</h1><script>console.log("hover!")</script></body></html>
```

[预览页面](tooltip:iframe:pre#demo-page)<420,280>
````

> 💡 **提示**：鼠标悬停时将看到 "Hello" 大标题，控制台输出 "hover!"。鼠标离开后下一次悬停会再次输出。

---

#### 8.6 宽度和高度参数

**参数格式**：`<宽度,高度>`

**规则说明**：
1. 单位固定为像素（px），不需要写单位
2. 参数可选，不写时自动适应内容大小
3. 必须同时写宽度和高度

**尺寸限制优化**：
- **图片类型**：设置宽高后，图片使用显式 `width`/`height` + `object-fit:contain` 精确限制尺寸，popup 容器同时设置 `max-width`/`max-height` 防止溢出
- **iframe 类型**：popup 容器根据指定尺寸设置显式宽高和最大宽高限制
- **CSS 约束解除**：Tooltip popup 的 `max-width` 已从 `360px` 放宽至 `90vw`，不再强制限制悬浮框最大宽度

**不同类型的行为**：
- **text**：超出高度时垂直滚动
- **image**：图片使用 `object-fit:contain` 按比例缩放填充区域，不会拉伸变形
- **iframe**：水平或垂直方向都会根据需要滚动
- **html**：超出高度时垂直滚动

---

#### 8.7 完整示例

```markdown
## 文本类型
[百度](tooltip:text:百度是全球最大的中文搜索引擎。)
[固定大小](tooltip:text:这段文本固定宽度50px高度20px。)<50,20>

## 图片类型
[查看Logo](tooltip:image:../images/logo.png)
[Logo 100x80](tooltip:image:../images/logo.png)<100,80>
[外部图片](tooltip:image:"https://picsum.photos/300/200")<120,80>

## iframe类型
[查看页面](tooltip:iframe:./demo.html)
[小窗口](tooltip:iframe:./demo.html)<150,100>

## HTML类型
[查看产品卡片](tooltip:html:.product-card)<150,100>
[查看详情](tooltip:html:"#detail-content")<160,80>
```

### 10. 字帖 (`copybook: true`)

字帖系统提供**横竖字帖**与**拼音格**两种语法，均支持 `[^name]` 脚注嵌入。

**横竖字帖 — 米字格 + 横竖双模式** 🆕：

```markdown
[[copybook layout="horizontal" row="auto" column="auto"]]
【居中】兰亭集序
【缩进2】永和九年，岁在癸丑，暮春之初，会于会稽山阴之兰亭，修禊事也。
是日也，天朗气清，惠风和畅。仰观宇宙之大，俯察品类之盛。
【居右】王羲之 · 永和九年三月三日
[[/copybook]]
```

参数说明（均可省略，支持 `key="value"` 或 `key=value`）：

| 参数 | 取值 | 说明 |
| --- | --- | --- |
| `layout` | `horizontal` / `vertical` | 横排 / 竖排，默认 `horizontal` |
| `row` | `auto` / 正整数 | 行数，`auto` 为自动，最多 40 |
| `column` | `auto` / 正整数 | 列数，`auto` 为自动，最多 40 |

正文行前缀：`【居中】` 横排水平居中/竖排垂直居中；`【居右】` 横排水平居右/竖排底部；`【缩进N】` 首行缩进 N 格。标点独占一格，格子始终为正方形。横竖字帖与拼音格的格子宽度和高度统一为 50 像素，汉字格宽高相等。

**列优先降级**：同时指定 `row` 与 `column` 时，如果 `row × column` 小于正文总字数，行数自动降级为 `auto`，列数不变。

横竖字帖脚注示例：

```markdown
[[copybook layout="horizontal" row="3" column="8"]]
【居中】春晓[^chunxiao]
春眠不觉[^jue]晓，处处闻[^wen]啼鸟。
[[/copybook]]

[^chunxiao]: 春晓：春天的早晨
[^jue]: 觉：醒来
[^wen]: 闻：听到
```

> 脚注定义也可写在字帖块末尾（闭标签之前）；预处理会保留 `[[/copybook]]` / `[[/copybookPinyin]]`，不会吞掉闭标签导致字帖不渲染。

**拼音格 — 花括号语法 + 宽度参数**：
推荐用于古诗文等场景，配合 `(!width:NNN)` 设置每行等宽两端对齐：
```markdown
[[copybookPinyin]]
{春眠不觉晓|chūn mián bù jué xiǎo}(!width:125)
{处处闻啼鸟|chù chù wén tí niǎo}(!width:125)
{夜来风雨声|yè lái fēng yǔ shēng}(!width:125)
{花落知多少|huā luò zhī duō shǎo}(!width:125)
[[/copybookPinyin]]
```
> `(!width:NNN)` 为可选参数，设置行内拼音格宽度（px），内容两端对齐。

**字帖内嵌脚注**：
拼音格内可使用 `[^name]` 脚注标记。脚注上方不显示拼音，
每个汉字上方对应自己的拼音，实现一对一展示：
```markdown
[[copybookPinyin]]
{春眠不觉[^jue]晓|chūn mián bù jué xiǎo}(!width:125)
{处处闻啼[^niao]鸟|chù chù wén tí niǎo}(!width:125)
[[/copybookPinyin]]

[^jue]: 觉：醒来、睡醒
[^niao]: 鸟：鸣禽
```
> 点击脚注标记可平滑滚动到文末脚注区并高亮目标。

### 11. 上标与下标

**上标** `^内容^`（右上角标）：
```markdown
x^2^ + y^3^ = z^n^
E = mc^2^
100m^2^ 建筑面积
```

**下标** `^^内容^^`（右下角标）：
```markdown
H^^2^^O（水分子）
CO^^2^^（二氧化碳）
log^^10^^(100) = 2
```

**组合上下标** `<<下标>^<上标>>`（同时显示下标和上标） 新增：
```markdown
X<<2>^<3>>（X₂³）
U<<92>^<235>>（铀-235，92 是下标，235 是上标）
A<<i>^<j>>（矩阵元素 Aᵢʲ）
S<<k=1>^<n>>（求和：下标 k=1，上标 n）
```

**分别组合使用**（传统方式）：
```markdown
U^235^^92^^（铀-235，使用独立上下标组合）
C^^6^^H^^12^^O^^6^^ + 6O^^2^^ → 6CO^^2^^ + 6H^^2^^O
```

> 处理顺序：先匹配组合上下标（`<<>>`），再匹配下标（双 `^^`），最后匹配上标（单 `^`），避免冲突。文本长度限制各 100 字符。

### 12. 字体大小 (`!字号 文本!`)

使用 `!数字 文本!` 语法控制文字显示大小，字号范围 **8-200px**：

```markdown
!12 12px小字!
!16 16px正文!
!24 24px大号文字!
!32 32px标题!
!48 48px超大标题!
```

> 超出范围的字号会被忽略。可以与 `**粗体**` 等 Markdown 内联语法组合使用。

### 13. 脚注功能

**脚注引用** `[^脚注名称]` 和 **脚注定义** `[^脚注名称]: 内容`：

```markdown
这里有一个脚注引用[^example]。

[^example]: 这是脚注的内容，会统一显示在文档末尾。
```

**标题中使用脚注**：
```markdown
## 关于本编辑器[^about]

[^about]: xfEditor 是一款开源的 Markdown 在线编辑器组件。
```

**多个脚注**：
```markdown
项目特色[^f1]包括实时预览[^f2]和图表渲染[^f3]。

[^f1]: 所见即所得编辑体验。
[^f2]: 支持 ECharts 多种图表类型。
```

> 脚注定义可以写在文档的任何位置，所有脚注内容会按定义顺序在文档末尾统一显示。点击脚注引用可跳转到对应定义，点击 `↩` 可返回引用位置；同一脚注多次引用时，每个引用都有独立的 `↩` 返回链接。
>
> 编辑器模式点击脚注仅滚动右侧预览区（不滚动整页、不牵动左侧编辑区），并短暂高亮落点；纯预览页与 `getHTML()` 导出页按真实滚动容器定位。导航期间暂停章节同步，用户下次滚轮 / 触摸 / 点击后自动恢复。

### 14. 图片尺寸编辑 (`imageResize: true`)

```markdown
![图片](url)<300,200>
```

- 拖拽图片边角调整尺寸
- 自动同步 Markdown 源码
- 支持 Shift 等比缩放
- 修复：精准追踪图片出现次数，拖拽第 N 个实例不会错误修改第一个

### 15. 视频和文件列表

**视频列表**：
```markdown
[[video]]
https://example.com/video1.mp4 | 视频标题1
https://example.com/video2.mp4 | 视频标题2
[[/video]]
```

**文件列表**：
```markdown
[[file]]
https://example.com/file1.pdf | 文件名1
https://example.com/file2.docx | 文件名2
[[/file]]
```

---

## ⌨️ 键盘快捷键

### 文本格式化

| 快捷键 | 功能 |
|--------|------|
| `Ctrl+B` | 粗体 |
| `Ctrl+I` | 斜体 |
| `Ctrl+D` | 删除线 |
| `Ctrl+K` | 行内代码 |
| `Shift+Ctrl+K` | KaTeX 公式 |
| `Shift+Ctrl+C` | 代码块 |

### 标题

| 快捷键 | 功能 |
|--------|------|
| `Ctrl+1` ~ `Ctrl+6` | 一级到六级标题 |

### 列表和引用

| 快捷键 | 功能 |
|--------|------|
| `Ctrl+U` | 无序列表 |
| `Shift+Ctrl+Q` | 引用 |

### 对齐

| 快捷键 | 功能 |
|--------|------|
| `Ctrl+Alt+L` | 左对齐 |
| `Ctrl+Alt+C` | 居中对齐 |
| `Ctrl+Alt+R` | 右对齐 |

### 其他

| 快捷键 | 功能 |
|--------|------|
| `Ctrl+L` | 链接 |
| `Ctrl+H` | 水平分隔线 |
| `Ctrl+Alt+G` | 跳转到行 |
| `F9` | 切换实时预览 |
| `F10` | 切换预览 |
| `F11` | 全屏 |

---

## 🔌 API 参考

### 实例方法

**内容操作**：
```javascript
editor.getMarkdown();          // 获取 Markdown
editor.setMarkdown(md);        // 设置 Markdown
editor.getHTML();              // 获取片段或完整独立 HTML 文档（含 DOCTYPE、内联 CSS/JS，默认压缩）
editor.getHTML(true);          // 强制压缩输出（与无参调用等效）
editor.getHTML(false);         // 不压缩输出，保留格式化可读代码（适合调试）
editor.getPreviewedHTML();     // 获取预览区 HTML（支持片段、独立文档、SEO meta）
```

**获取独立 HTML**：`getHTML(options)` —，生成可直接独立展示的 HTML 文档或片段：
```javascript
var html = editor.getHTML({
    wrap: true,                     // 是否包裹为完整 HTML 文档（含 DOCTYPE、html/head/body）
    title: "我的文章",               // 页面标题（wrap=true 时生效）
    description: "文章简介",          // meta description
    author: "作者名",                // meta author
    keywords: "关键词, 标签",        // meta keywords
    includeStyles: true,             // 内联所有 CSS 样式
    includeScripts: true,            // 内联交互脚本（Tooltip/Tabs/Columns/ECharts 等）
    externalStyles: ["https://cdn.example.com/theme.css"],  // 外部样式表
    externalScripts: ["https://cdn.example.com/app.js"],   // 外部脚本
    customMeta: {"viewport": "width=device-width"},  // 自定义 meta 标签
    lang: "zh-CN",                   // HTML lang 属性
    charset: "UTF-8",                // 字符编码
    theme: "dark",                   // 输出暗色主题（dark/slate，空字符串为亮色）
    toc: false,                      // 无预览内容时 fallback 渲染是否包含 TOC
    minify: false,                   // 是否压缩输出
    toBrowser: "my-article.html"     // ⭐ 非空字符串时：强制 wrap=true 并把完整网页下载到浏览器，文件名即该值（可带或不带 .html 后缀，缺省自动补 .html）；为空/未定义则不下载
});
// 进阶：不带后缀写法，效果同上（自动补 .html）
// var html = editor.getHTML({ toBrowser: "my-article" });
```

**获取预览区 HTML**：`getPreviewedHTML(options)` —加强：
```javascript
var html = editor.getPreviewedHTML({
    includeStyles: true,      // 内联核心 CSS
    includeScripts: true,     // 内联交互脚本
    rawMarkdown: false,       // 是否返回原始 Markdown（优先级最高）
    wrap: true,               // 是否包裹为完整 HTML 文档（含 DOCTYPE）
    title: "Preview",         // 页面标题
    theme: "dark",            // 预览主题（"" 为默认）
    lang: "zh-CN",            // HTML lang 属性
    charset: "UTF-8",         // 字符编码
    description: "",          // SEO description
    keywords: "",             // SEO keywords
    author: "",               // SEO author
    customMeta: {}            // 自定义 meta 标签（键名→内容）
});
```

**编辑器操作**：
```javascript
editor.cm;                     // CodeMirror 实例
editor.setCursor(line, ch);    // 设置光标
editor.getSelection();         // 获取选中文本
editor.replaceSelection(text); // 替换选中文本
```

**预览操作**：
```javascript
editor.previewCodeHighlight(); // 刷新代码高亮
editor.katexRender();          // 渲染 KaTeX
editor.initECharts();          // 初始化 ECharts
editor.initTabs();             // 初始化 Tabs
editor.initColumns();          // 初始化 Columns
editor.initPages();            // 初始化纸张页面
```

**章节同步滚动**：
```javascript
// 配置项（默认启用）
var editor = xfEditor("id", { syncScroll: true });

// 绑定/解绑章节同步引擎
editor.bindChapterSync();       // 绑定同步
editor.unbindChapterSync();     // 解绑同步

// 编程式滚动到指定行（按章节规则同步预览）
editor.scrollToLineNum(42);         // 滚动到第 42 行
editor.scrollToLineNum(42, 0.5);   // 滚动到第 42 行中间位置

// 程序化更新 DOM 时临时暂停同步
editor.suspendSyncScroll();   // 暂停同步
// ... 程序化更新 ...
editor.resumeSyncScroll();    // 恢复同步
```

> **引擎原理**：分别解析编辑区 Markdown `#`~`########`（含 Setext 标题、无空格 ATX、最多 3 个前导空格）与预览区 `h1`~`h8`，按文本与层级全文配对；以“最小/最深层章节”为原则定位当前章节，再按该章节在左右两侧的内容高度比例同步滚动。内置 marked 渲染器将 `#######` / `########` 渲染为 `h6`，引擎按实际渲染结果同化配对；未匹配标题不强行顺序配对，避免章节错位。主控区 TTL、程序化滚动自识别与 rAF 合并共同防止反馈震荡；`unwatch()` 自动解绑，`watch()` 自动恢复。

**工具栏**：
```javascript
editor.showToolbar();          // 显示工具栏
editor.hideToolbar();          // 隐藏工具栏
editor.setToolbarAutoFixed(true); // 设置工具栏固定
```

**全屏和预览**：
```javascript
editor.fullscreen();           // 全屏
editor.previewing();            // 预览模式
editor.previewed();             // 退出预览
editor.watch();                 // 开启实时预览
editor.unwatch();               // 关闭实时预览

// 双栏宽度：拖动中间分隔线等价调用 setSplitRatio()
editor.setSplitRatio(0.35);     // 编辑区占 35%，预览区占 65%
editor.getSplitRatio();         // 0.35
editor.setSplitRatio("50%");    // 恢复等宽；分隔线双击也会复位
```

**配置和事件**：
```javascript
editor.set(key, value);        // 设置配置
editor.config(key, value);     // 同 set
editor.on(event, callback);    // 绑定事件
editor.off(event);             // 解绑事件
```

**草稿管理**：
```javascript
editor.saveDraft();            // 保存草稿
editor.clearDraft();           // 清除草稿
```

### 静态方法

```javascript
xfEditor.markdownToHTML(id, options); // 渲染 Markdown 为 HTML
xfEditor.marked;                     // marked 解析器
xfEditor.defaults;                   // 全局默认配置
```

### 事件系统

```javascript
editor.on("onchange", function() {
    console.log("内容已变化");
});

editor.on("onfullscreen", function() {
    console.log("进入全屏");
});
```

**完整事件列表**：
- `onload` - 加载完成
- `onchange` - 内容变更
- `onresize` - 尺寸变化
- `onfullscreen` / `onfullscreenExit` - 全屏/退出
- `onwatch` / `onunwatch` - 开启/关闭预览
- `onpreviewing` / `onpreviewed` - 预览前/后
- `ontablechange` - 表格变化
- `onimagechange` - 图片尺寸变化
- `onkeydown` / `onkeyup` - 键盘事件
- `onpaste` / `ondrop` - 粘贴/拖放


## 💡 最佳实践

### 1. 性能优化

**大型文档**：
- 使用 `delay: 500` 增加解析延迟
- 禁用不需要的功能（如 `flowChart: false`）
- 使用 `codeFold: true` 折叠代码块

**图片优化**：
- 使用 CDN 加载图片
- 设置合理的图片尺寸
- 避免大量高清图片

### 2. 安全性

**XSS 防护**：
```javascript
htmlDecode: "style,script,iframe|on*"
```

**上传安全**：
- 使用白名单验证文件格式
- 限制文件大小
- 使用 HTTPS 上传

### 3. 嵌套语法

**推荐做法**：
```markdown
[[page:A4]]
[[tabs]]
[[tab:标签1]]
内容...
[[/tab]]
[[tab:标签2]]
[[columns:2]]
左栏内容...
右栏内容...
[[/columns]]
[[/tab]]
[[/tabs]]
[[/page]]
```

**注意事项**：
- 嵌套深度不超过 20 层
- 确保标签正确闭合
- 避免在代码块内使用嵌套语法

### 4. 打印优化

**CSS 打印样式**：
```css
@media print {
    .xf_editor-page-block {
        page-break-after: always;
    }
}
```

---

## ❓ 常见问题

### Q: 如何禁用实时预览？

```javascript
xfEditor("editor", {
    watch: false,
    previewOnly: true
});
```

### Q: 如何自定义工具栏？

```javascript
xfEditor("editor", {
    toolbarIcons: function() {
        return [
            "undo", "redo", "|",
            "bold", "italic", "|",
            "h1", "h2", "h3", "|",
            "link", "image", "|",
            "watch", "preview", "fullscreen"
        ];
    }
});
```

### Q: 如何添加自定义快捷键？

```javascript
editor.addKeyMap({
    "Ctrl-Shift-S": function() {
        // 自定义操作
        console.log("保存");
    }
});
```

### Q: 如何获取渲染后的 HTML？

```javascript
// 方法1：实时获取
var html = editor.getPreviewedHTML();

// 方法2：保存到 textarea
xfEditor("editor", {
    saveHTMLToTextarea: true
});
var html = editor.getHTML();
```

### Q: 如何处理图片上传？

```javascript
xfEditor("editor", {
    imageUpload: true,
    imageFormats: ["jpg", "jpeg", "gif", "png", "bmp", "webp", "avif"],
    imageUploadURL: "/upload",
    crossDomainUpload: false
});
```

拖放或粘贴文件到左侧编辑区时，编辑器会按后缀与 MIME 自动分类，分别调用 `imageUploadURL` / `videoUploadURL` / `fileUploadURL`（或统一走 `uploadFunction`），上传成功后回插到鼠标位置。该能力由 `dropPasteUpload` 控制，与工具栏弹窗的 `imageUpload` / `fileUpload` 开关互不影响。

无后端接口时可用自定义上传器，此时**不需要**配置任何 `uploadURL`：

```javascript
var editor = xfEditor("editor-container", {
    dropPasteUpload: true,
    uploadFunction: function(file, meta, done) {
        // meta.type: image | video | file；meta.fieldName: 表单字段名
        var formData = new FormData();
        formData.append(meta.fieldName, file, file.name || "image.png");
        fetch("/api/upload", { method: "POST", body: formData })
            .then(function(res) { return res.json(); })
            .then(function(json) { done(null, json); })
            .catch(function(err) { done(err); });
    }
});
// done(err, json) 中的 json 需包含 { success: true, url: "..." }
```

- 粘贴截图无文件名时按 MIME 推断扩展名（如 `image/png` → `png`），格式白名单与图片魔数校验照常生效。
- 文件事件在原生 DOM 捕获阶段接管，`onpaste` / `ondrop` 回调仍会正常收到通知；普通文本粘贴不受影响。
- 拖放/粘贴不仅识别 `files`，也识别 `dataTransfer.items` / `clipboardData.items`（`kind === "file"`），覆盖从网页拖图、截图粘贴等来源。
- 图片上传失败或未提供接口时默认降级为内嵌 base64（`dropPasteFallbackToBase64: true`），避免"粘贴了却什么都没出现"；设为 `false` 则仅报错不插入。
- 内嵌 base64 上限由 `dropPasteBase64MaxSize` 控制（默认 `5MB`）。超限图片只提示不插入，防止 FileReader 读取与 CodeMirror 渲染阻塞主线程。
- base64 在 Markdown 源中按 120 字符换行保存，预览解析时自动拼接；历史单行涂鸦块仍向后兼容。块解析已改为线性扫描，不再有 100 万字符截断问题。
- 服务端返回的 URL 必须位于 `allowedUploadProtocols` 白名单内；反斜杠协议相对地址（如 `/\evil.com`）、`javascript:`、`data:image/svg+xml` 等会被拒绝。显式失败响应（如 `{success:false,url:"..."}`）不会被误判为成功。
- XHR 上传默认 30 秒超时（`uploadTimeout`），超时后继续处理后续文件；可通过 `onUploadProgress` 显示进度。自定义 `uploadFunction` 同样受该超时约束，忘记回调不会让队列永久卡住。
- `dropPasteAtMouse: false` 时拖放也按当前光标位置插入；`readOnly` 或 `dropPasteUpload: false` 时不会吞掉浏览器默认事件。

### Q: 如何在页面内使用 Tabs 和 Columns？

```markdown
[[page:A4]]
[[tabs]]
[[tab:标签页]]
[[columns:2]]
左栏内容
右栏内容
[[/columns]]
[[/tab]]
[[/tabs]]
[[/page]]
```

### Q: 如何添加拼音标注？

```markdown
{汉字 | 拼音}
{中国 | zhōng guó}
```

使用工具栏"拼"按钮或快捷键快速插入。

### Q: 如何创建纸张页面？

```markdown
[[page:A4 header="标题" footer="第 {page} 页"]]
内容...
[[/page]]
```

支持 A0-A8、AN、LETTER、LEGAL 等纸张规格。

---

## 🧭 目录（TOC）导航行为（v2.1.3）

- 标题生成稳定且唯一的锚点 ID：中文保留原字符（如 `h1-第一章-概述`），英文转小写，空白与标点收敛为连字符；同名标题自动追加 `-2`、`-3` 后缀。
- TOC 链接直接指向标题真实 ID，并携带 `data-anchor`；点击目录时由 `xfEditor.bindTocNavigation()` 显式定位目标，滚动到预览区可视范围。
- 三种目录形态均已覆盖：预览区内 `[TOC]`、`tocDropdown: true` 下拉目录、外部 `tocContainer` 自定义容器。
- 兼容历史 `href="#显示文本"` 与 `<a name="标题">` 锚点（按规范化文本兜底匹配）。
- **纯预览与导出页**：`xfEditor.markdownToHTML()` 渲染的页面、`getHTML({wrap:true})` 导出的完整网页（含默认 `minify:true` 与 `wrap:false` 片段模式）均内置目录导航；导出脚本不依赖 `xfEditor` 全局对象，可离线打开直接跳转。
- **滚动定位策略（编辑器模式）**：直接计算预览容器的目标 `scrollTop` 并平滑滚动，不使用 `scrollIntoView`，避免连带滚动整个页面；导航期间暂停章节同步，用户下一次滚轮 / 触摸 / 点击时自动恢复双向同步。
- **滚动定位策略（纯预览 / 导出页）**：调用 `target.scrollIntoView({behavior:"smooth", block:"start"})`，自动滚动页面与所有可滚动祖先；保留 12px 顶部间距并短暂高亮目标标题。
- **异步渲染二次校准**：含 KaTeX 公式、ECharts 图表等异步内容时，目标标题可能在滚动期间继续下移；滚动停止后自动重新计算落点一次，保证最终定位到目标章节顶部。

**安全说明（v2.1.3）**：XSS 过滤不再对 `<pre>/<code>` 做占位豁免；`javascript&colon;` 等实体编码协议、`/onerror` 属性分隔符均被拦截；tooltip iframe 仅允许 http(s) 且带 sandbox。

---

## 🔗 超链接生成与跳转行为（v2.1.3 修复）

- **查询参数不再双重编码**：`[文本](https://example.com/path?a=1&b=2)` 渲染为 `href="...?a=1&amp;b=2"`，浏览器读取到的地址是 `?a=1&b=2`。旧实现会把 `&` 二次编码为 `&amp;amp;`，导致服务端收到的参数名被污染（如 `amp;b`），表现为「链接地址错误 / 带参数的链接无法跳转」。
- **页内锚点当前窗口跳转**：`[跳转到章节](#h2-章节)` 自动使用 `target="_self"`，不再默认 `_blank` 打开新标签页；iframe / 预览面板中点击可正确定位到本页章节。需要新窗口时仍可显式写 `{target=_blank}`。
- **URL 中的括号**：`[文本](https://example.com/a_(b)/c)` 会把括号编码为 `%28/%29`，避免 marked v0.3.3 在第一个 `)` 处截断 URL、正文多出尾部文本。仅对 http(s) 链接且括号成对出现时生效。
- **协议安全**：`javascript:` / `data:` 等危险协议在实体解码后统一拦截，`&amp;` 使用唯一占位符解码，避免 `&amp;lt;` 被二次解码成 `<` 形成注入。
- **链接后紧跟分隔线**：像下面这样链接行后紧跟 `---` / `===` 时，链接会正常渲染为可点击链接，`---` 渲染为分隔线，不会被误判为 setext 标题而丢失链接：

  ```markdown
  # 测试
  [超链接语法测试](http://demo.com "超链接语法测试")
  ---
  ```

  说明：普通文本 + `---`（如 `标题\n---`）仍按标准 Markdown 渲染为二级标题；代码块内的 `[链接](url)` 与 `---` 保持原样，不受影响。

---

## 📚 更多资源

- [完整示例列表](examples/index.html)
- [拼音参照表](examples/pinyin-reference.html)
- [纸张页面示例](examples/page-syntax.html)
- [文件上传示例](examples/file-upload.html)
- [视频上传示例](examples/video-upload.html)
- [事件系统演示](examples/event-handlers.html)
- [API 文档](README.md)

---

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

---

**最后更新**: 2026-12-06
**版本**: v2.1.3