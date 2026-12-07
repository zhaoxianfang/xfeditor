# 开发约定与自检（2.1.3）

## 编码约定

- 源码注释使用中文，简洁说明关键逻辑，不逐行解释。
- 禁止单字母函数名、方法名与循环变量名；使用语义化命名。
- 用户可见文案使用简体中文；技术术语保留英文即可。
- 公开 API 唯一命名，不保留历史别名、不做旧版本兼容。
- 所有语法与接口改动必须同步更新 `.ai/rules/` 对应文档与 `examples/` 演示页。

## 修改清单

| 改动 | 必须同步 |
|------|----------|
| `xf_editor.js` | `xf_editor.min.js`、`xf_editor.preview.min.js`、`.ai/rules/`、相关示例 |
| `scss/*.scss` | `css/*.css`、`css/*.min.css` |
| `package.json` 版本 | `package-lock.json`（用 `npm version`）、源码版本常量、构建产物、全部示例与文档 |
| 新增配置项 | `xfEditor.defaults`、`.ai/rules/03-configuration.md`、`examples/api-reference.html` |
| 新增事件 | `.ai/rules/05-events.md`、`examples/events-reference.html` |

## 交付前自检

```bash
node --check xf_editor.js                    # 语法
npm test                                     # 浏览器冒烟
node build-inline-flowchart.js               # 重建主包
node build-preview.js                        # 重建预览包
node --check xf_editor.min.js xf_editor.preview.min.js
```

另外必须人工确认：

- CSS / SCSS 大括号数量平衡。
- 全部 JS 文件 `node --check` 通过。
- 示例中本地 `src` / `href` 引用存在，无外部网络依赖。
- `xfEditor.version`、`package.json`、`package-lock.json` 与构建产物版本头一致。
- 无 NUL 字节、无脱敏工具注入的占位符残留、无旧版本号残留。
- 语法渲染、XSS 过滤、导出自包含、多实例隔离与 `destroy()` 清理无回归。
- 同页面多次渲染相同文档无重复 DOM id，每个实例的脚注 / TOC 锚点都能在自身容器内解析；
  流程图 / 时序图渲染后必须确认 `xf-svg-<seq>-` 前缀已覆盖节点 id 与 `#id` 引用。
- 销毁一个实例后，其余实例的预览 ESC / 全屏 ESC / 草稿对话框 / 下拉 / 颜色面板仍正常响应。
- 工具栏每个按钮在默认语言包与所有内置语言包中都有 `lang.toolbar` 文案；渲染时缺键回退按钮名，保证 `aria-label` 非空。
- 任务列表 checkbox 带 `aria-label="任务状态"`；图片带 `alt`。
- `document` / `window` 上的原生事件属性（如 `onmouseup`）不被 `destroy()` 清空。
- `.ai/rules/` 不含变更记录、废弃特性与旧版兼容说明。

## 常见陷阱

- `loadScript` / `loadCSS` 的去重键已去掉查询串；失败记录按类型分开（`failedCSS` / `failedJS`），
  新增资源加载逻辑时不得把同名 CSS/JS 混用同一队列或失败列表。
- 全局事件绑定必须带 `_uid` 命名空间；`destroy()` 只解绑自身，旧命名空间仅在最后一个实例销毁时清理。
- `markdownToHTML()` 第一个参数是容器 ID，不是 Markdown 文本。
- `xfEditor.dateFormat(format, [date])` 参数顺序不可颠倒。
- 语言包注册用 `xfEditor.langs` 或 `xfEditor.registerLang()`；插件执行是实例方法 `editor.executePlugin()`。
- 主包已内联 Raphael / Underscore / flowchart，示例不要再引用这三个 lib；sequence-diagram 必须放在主包之后。
- 视频示例使用相对路径占位，不要引入外部 HTTP 视频地址。
