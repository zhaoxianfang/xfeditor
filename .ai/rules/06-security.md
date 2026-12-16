# 安全规范（2.1.3）

## XSS 过滤链路

`xfEditor.filterHTMLTags(html, filters)` 是统一入口，**始终执行**，与 `htmlDecode` 配置无关。关键点：

- 取消 `<pre>` / `<code>` 占位豁免，所有内容走同一过滤链；仅严格校验通过的编辑器自生成字帖 SVG 会占位保护。
- 危险标签整体移除：`script`、`style`、`iframe`、`frame`、`frameset`、`object`、`embed`、`applet`、`base`、`basefont`、`link`、`meta`、`noscript`、`template`、`form` 及表单控件、`svg`、`math`、`foreignobject`。
- 任意 `on[a-z]+` 事件属性通配移除（含 `/` 作为属性分隔符的写法）。
- `href` / `src` 按引号完整捕获，实体解码后做协议判断（危险协议黑名单 + 自定义 scheme 放行）：
  - 危险协议：`javascript`、`vbscript`、`mocha`、`livescript`、`jar`、`blob`、`file`、`about`、`chrome`、`chrome-extension`、`edge`、`resource`、`filesystem`，以及 `data:text/html`、`data:image/svg`；命中即替换为 `javascript:void(0);`。
  - 安全位图 `data:image/(png|jpeg|gif|webp|avif|bmp)` 放行。
  - 其余符合 RFC 3986 的自定义协议（`yoc://`、`weixin://`、`sms:`、`geo:` 等 APP deeplink）放行——浏览器仅唤起外部应用、不执行页面脚本；业务跳转不得被误杀。
  - **协议黑名单单一来源**：`xfEditor._dangerousUrlSchemes` 与 `xfEditor._dangerousUrlSchemeRe` 是唯一定义，XSS 过滤与 Markdown 链接渲染共用；新增危险协议只改此处，不得在渲染器里另写正则。`data:` 策略差异（HTML 过滤放行安全位图 / 链接渲染一律拦截）由调用方单独处理。
- 危险属性额外移除：`srcdoc`、`formaction`、`srcset`、`poster`、`background`、`xlink:href`、`autofocus`、`is`。
- `style` 属性过滤 `expression()`、`behavior:`、`-ms-behavior:`、`binding:`、`url(javascript:...)`、`@import` 等 CSS 载荷。
- 实体解码使用浏览器 DOM 解析器，含 `&#xNN;`、`&#NN;`、`&colon;`、`&Tab;`、`&NewLine;` 等；解码后删除控制字符再判断，避免 `javascr&#x09;ipt:` 绕过。

**新增代码时**：不要为任何内容开 XSS 过滤白名单；需要保留结构时，先走严格校验再占位保护，且占位符必须带随机 nonce。

## 上传安全

- 扩展名 + MIME + 文件魔数三重校验（`strictMimeCheck: true`）；图片不接受 SVG。
- 服务端返回地址按 `allowedUploadProtocols` 白名单过滤，拒绝未知协议。
- 上传字段名固定；请求头仅在同源时附加 `X-CSRF-TOKEN`，避免跨域请求触发 CORS 预检。
- XHR 超时后继续处理队列后续文件，不会假死。
- base64 内联图片有单图大小上限，避免编辑器与预览卡顿。
- 上传结果由 `_parseUploadResult` 统一归一，禁止在业务代码里直接判断原始 JSON 字段。

## Tooltip 安全

- iframe 类型禁止 javascript/vbscript/data/blob/file 等协议，仅允许 http(s)、协议相对与同源相对路径；同源页面不启用 sandbox，跨域页面启用 `sandbox="allow-scripts"`（不授予 allow-same-origin）。
- `html-selector` 类型对选择器做白名单校验，防止伪造 `data-tooltip-type` 在过滤后二次注入标签或属性。
- 用户手写 SVG 一律按危险标签移除。

## 文件名与导出

- 下载文件名经 `safeFileName()` 去除 Markdown 残留与 Windows/POSIX 非法字符。
- `getHTML()` / `getPreviewedHTML()` 导出自包含文档时，标题等用户内容必须经 `escapeHtml()` 转义后再拼入。
- fetch Promise 统一防 unhandled rejection。

## 禁止事项

- 禁止 `eval`、旧版 IE polyfill、全局别名（如 `window.dom`、`escapeHTML`）。
- 禁止把未净化的用户输入直接写入 `innerHTML`。
- 禁止为兼容性重新引入已移除的旧语法别名。
