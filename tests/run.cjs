/**
 * npm test 入口：面向当前版本 API 的综合冒烟测试。
 * 覆盖核心语法渲染、XSS 过滤、公开 API 与关键示例页的运行时健康度。
 * 仅使用仓库内已有依赖（playwright），不访问任何外部网络资源。
 */
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const port = 18800;
const mime = {
    '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
    '.png': 'image/png', '.gif': 'image/gif', '.ico': 'image/x-icon',
    '.woff': 'font/woff', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.md': 'text/plain; charset=utf-8'
};

const server = http.createServer((request, response) => {
    const urlPath = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    let filePath = path.join(root, urlPath);
    if (!filePath.startsWith(root)) { response.writeHead(403); response.end(); return; }
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, 'index.html');
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) { response.writeHead(404); response.end(); return; }
    response.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(response);
});

function chromePath() {
    return [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        '/usr/bin/google-chrome', '/usr/bin/chromium'
    ].find(candidate => fs.existsSync(candidate)) || null;
}

const syntaxCases = [
    ['标题', '# 测试标题', /<h1/i],
    ['粗体', '**测试粗体**', /<strong>测试粗体<\/strong>/],
    ['链接', '[链接](https://example.com)', /href="https:\/\/example.com"/],
    ['表格', '| A | B |\n|---|---|\n| 1 | 2 |', /<table/i],
    ['行内代码', '`const a = 1;`', /<code>/],
    ['围栏代码', '```js\nconst a = 1;\n```', /<pre/i],
    ['任务列表', '- [x] 完成', /type="checkbox"/],
    ['上标', '^上标^', /<sup/i],
    ['下标', '^^下标^^', /<sub/i],
    ['字体大小', '!32 大字!', /font-size/i],
    ['脚注', '正文[^a]\n\n[^a]: 注释内容', /xf_editor-footnote/i],
    ['@提及', '你好 @someone', /at-link/],
    ['邮箱自动链接', '联系 a@example.com', /href="mailto:a@example.com"/],
    ['嵌套括号链接', '[X](https://a.com/p_((1)))', /href="https:\/\/a.com\/p_%28%281%29%29"/],
    ['锚点括号链接', '[X](#sec_(1))', /href="#sec_%281%29"/],
    ['tooltip 括号', '[X](tooltip:text:hi (there))', /data-tooltip="hi \(there\)"/],
    ['拼音', '{汉字 | hàn zì}', /xf_editor-pinyin/i],
    ['目录', '[TOC]\n\n# 一', /markdown-toc/i],
    ['标签页', '[[tabs]]\n内容\n[[/tabs]]', /xf_editor-tabs/i],
    ['多栏', '[[columns:2]]\n内容\n[[/columns]]', /xf_editor-columns/i],
    ['栅格', '[[row]]\n[[col:5]]内容[[/col]]\n[[/row]]', /xf_editor-col/i],
    ['纸张', '[[page:A4]]\n内容\n[[/page]]', /xf_editor-page/i],
    ['字帖', '[[copybook]]\n汉字\n[[/copybook]]', /xf_editor-copybook/i]
];

const xssCases = [
    ['事件属性', '<img src="x" onerror="alert(1)">', /onerror\s*=/i],
    ['斜杠分隔事件属性', '<img/onerror=alert(1)>', /onerror\s*=/i],
    ['javascript 协议', '<a href="javascript:alert(1)">x</a>', /javascript:alert/i],
    ['实体编码协议', '<a href="javascript&colon;alert(1)">x</a>', /javascript:alert/i],
    ['SVG 事件', '<svg onload="alert(1)"></svg>', /onload|<svg/i],
    ['iframe', '<iframe src="https://evil.com"></iframe>', /<iframe/i],
    ['srcset', '<img srcset="x onerror=alert(1)">', /srcset/i],
    ['CSS 表达式', '<div style="width:expression(alert(1))">x</div>', /expression\s*\(/i],
    ['data:text/html', '<a href="data:text/html;base64,PHNjcmlwdD4=">x</a>', /data:text\/html/i],
    ['实体编码协议', '<a href="java&#x09;script:alert(1)">x</a>', /javascript:alert/i],
    ['data SVG 图片', '<img src="data:image/svg+xml;base64,PHN2Zz48c2NyaXB0Pg==">', /data:image\/svg/i],
    ['事件通配过滤', '<div onpointerover="alert(1)">x</div>', /onpointerover\s*=/i]
];

// 超链接协议回归：自定义 scheme 必须放行，危险协议仍须拦截为 javascript:void(0)。
const linkCases = [
    ['自定义协议', '[YOC](yoc://hello){target=_blank}', 'yoc://hello'],
    ['自定义协议编码', '[X](yoc&#58;//hello)', 'yoc://hello'],
    ['自定义协议括号', '[X](yoc://hello/p_(1)/c)', 'yoc://hello/p_%281%29/c'],
    ['mailto 括号', '[X](mailto:a(b)@c.com)', 'mailto:a%28b%29@c.com'],
    ['大写自定义协议', '[X](YOC://HELLO)', 'YOC://HELLO'],
    ['a 标签自定义协议', '<a href="yoc://hello" target="_blank">Y</a>', 'yoc://hello'],
    ['a 标签 https', '<a href="https://demo.com/a" target="_blank">Y</a>', 'https://demo.com/a'],
    ['javascript 拦截', '<a href="javascript:alert(1)">x</a>', 'javascript:void(0);'],
    ['blob 拦截', '<a href="blob:https://x.com/u">x</a>', 'javascript:void(0);'],
    ['file 拦截', '<a href="file:///etc/passwd">x</a>', 'javascript:void(0);'],
    ['jar 拦截', '<a href="jar:https://x/a.jar!/b">x</a>', 'javascript:void(0);'],
    ['尖括号空格 URL', '[X](<https://a.com/a b>)', 'https://a.com/a%20b']
];

(async () => {
    await new Promise(resolve => server.listen(port, '127.0.0.1', resolve));
    const executablePath = chromePath();
    const browser = await chromium.launch({
        headless: true, ...(executablePath ? { executablePath } : {}), args: ['--no-sandbox']
    });
    const failures = [];
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    page.on('pageerror', error => failures.push('pageerror: ' + error.message));
    page.on('console', message => {
        if (message.type() === 'error' && !/favicon/i.test(message.text())) failures.push('console: ' + message.text());
    });
    page.on('response', response => {
        if (response.status() >= 400 && !/favicon/i.test(response.url())) failures.push('HTTP' + response.status() + ': ' + response.url());
    });

    await page.goto('http://127.0.0.1:' + port + '/examples/all-features.html', { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1800);

    const checks = await page.evaluate(async ({ syntaxCases, xssCases, linkCases }) => {
        const xf = window.xfEditor;
        const expectedVersion = '2.1.3';
        const opts = { toc: true, taskList: true, tex: true, tabs: true, columns: true, grid: true,
            pageBlock: true, pinyin: true, copybook: true, htmlDecode: true, autoLoadKaTeX: false };
        let seq = 0;
        function render(markdown, extra) {
            const id = 'xf-smoke-' + (++seq);
            const container = document.createElement('div');
            container.id = id;
            document.body.appendChild(container);
            try { xf.markdownToHTML(id, Object.assign({}, opts, extra || {}, { markdown })); return container.innerHTML; }
            finally { container.remove(); }
        }
        return {
            version: xf.version === expectedVersion,
            // 本轮加固：target 指令必须拒绝非法值，不得拼出畸形 title/target 属性
            targetWhitelist: (() => {
                const probe = document.createElement('div');
                probe.innerHTML = render('[X](https://a.com){target=_blank" onmouseover="alert(1)}');
                const anchor = probe.querySelector('a');
                return !!anchor && anchor.getAttribute('href') === 'https://a.com'
                    && !anchor.hasAttribute('onmouseover')
                    && !/target\s*=/.test(anchor.getAttribute('title') || '');
            })(),
            // 本轮加固：协议黑名单必须来自单一来源，且不影响自定义 scheme
            schemeSingleSource: Array.isArray(xf._dangerousUrlSchemes)
                && xf._dangerousUrlSchemes.indexOf('javascript') >= 0
                && xf._dangerousUrlSchemeRe instanceof RegExp
                && xf._dangerousUrlSchemeRe.test('javascript:alert(1)')
                && !xf._dangerousUrlSchemeRe.test('yoc://hello'),
            api: ['markdownToHTML', 'filterHTMLTags', 'escapeHtml', 'escapeMarkdownText', 'safeFileName',
                'dateFormat', 'bindTocNavigation', 'registerLang', 'loadScript', 'loadCSS']
                .filter(name => typeof xf[name] !== 'function'),
            syntax: syntaxCases.filter(([, markdown, pattern]) => !pattern.test(render(markdown) || '')).map(([name]) => name),
            xss: xssCases.filter(([, payload, pattern]) => pattern.test(xf.filterHTMLTags(payload) || '')).map(([name]) => name),
            link: linkCases.filter(([, markdown, expected]) => {
                const html = render(markdown) || '';
                const match = html.match(/<a\b[^>]*href="([^"]*)"/i);
                return !match || match[1].replace(/&amp;/g, '&') !== expected;
            }).map(([name]) => name),
            // 图表开关：`xxx: false` 必须回退为普通代码块，不得残留图表容器
            toggles: [
                ['时序图开关', '```seq\nA->B: hi\n```', 'sequenceDiagram', /class="sequence-diagram"/],
                ['流程图开关', '```flow\nst=>start: A\n```', 'flowChart', /class="flowchart"/]
            ].filter(([, markdown, key, pattern]) => {
                const html = render(markdown, { [key]: false }) || '';
                return pattern.test(html);
            }).map(([name]) => name),
            // a11y：工具栏每个可点击按钮都必须有可访问名称（aria-label/title/文本）
            a11yToolbar: [...document.querySelectorAll('.xf_editor-toolbar a[role="button"], .xf_editor-toolbar button')]
                .filter(el => !el.getAttribute('aria-label') && !el.getAttribute('title') && !el.textContent.trim()).length,
            // a11y：任务列表 checkbox 必须带 aria-label
            a11yCheckbox: /type="checkbox"[^>]*aria-label=/.test(render('- [x] 完成')),
            // a11y/DOM：同页不得出现重复 id（流程图/时序图库默认会生成固定 id）
            duplicateIds: (function() {
                var seen = Object.create(null);
                var duplicates = 0;
                [].forEach.call(document.querySelectorAll('[id]'), function(element) {
                    if (seen[element.id]) duplicates++;
                    seen[element.id] = 1;
                });
                return duplicates;
            })(),
            // 多实例 ID 命名空间：3 个容器渲染相同文档，内部锚点 id 必须全局唯一且各自可解析
            idNamespace: (function() {
                const md = '# 相同标题\n\n正文[^1]\n\n[^1]: 注释';
                const hosts = [];
                for (let index = 0; index < 3; index++) {
                    const host = document.createElement('div');
                    host.id = 'xf-ns-' + index;
                    document.body.appendChild(host);
                    xf.markdownToHTML(host.id, Object.assign({}, opts, { markdown: md }));
                    hosts.push(host);
                }
                const allIds = [];
                hosts.forEach(host => {
                    [].forEach.call(host.querySelectorAll('[id]'), element => allIds.push(element.id));
                });
                const unique = new Set(allIds).size === allIds.length;
                const selfResolve = hosts.every(host => {
                    const localIds = new Set();
                    [].forEach.call(host.querySelectorAll('[id]'), element => localIds.add(element.id));
                    const links = host.querySelectorAll('a[href^="#"]');
                    for (let index = 0; index < links.length; index++) {
                        let anchor = links[index].getAttribute('href').slice(1);
                        if (!anchor) continue;
                        try { anchor = decodeURIComponent(anchor); } catch (decodeErr) {}
                        if (!localIds.has(anchor)) return false;
                    }
                    return true;
                });
                hosts.forEach(host => host.remove());
                return unique && selfResolve;
            })(),
            // 多实例事件隔离：销毁 A 后，B 的全屏 ESC 监听必须仍然有效；
            // 同时 destroy 不得清空宿主页面注册的 document.onmouseup。
            multiInstance: await (async function() {
                try {
                    function makeInstance(suffix) {
                        var textarea = document.createElement('textarea');
                        textarea.id = 'xf-mi-' + suffix;
                        document.body.appendChild(textarea);
                        // 测试页位于 /examples/，依赖库位于上一级目录，显式指定避免误报 404。
                        return xf(textarea.id, {
                            watch: false, autoLoadKaTeX: false, toolbar: false,
                            path: '../lib/', pluginPath: '../plugins/'
                        });
                    }
                    var first = makeInstance('first');
                    var second = makeInstance('second');
                    await new Promise(resolve => setTimeout(resolve, 600));
                    var nativeHandler = function() {};
                    document.onmouseup = nativeHandler;
                    second.fullscreen();
                    var before = second.state.fullscreen === true;
                    first.destroy();
                    var escapeEvent = document.createEvent('Event');
                    escapeEvent.initEvent('keyup', true, true);
                    Object.defineProperty(escapeEvent, 'keyCode', { value: 27 });
                    Object.defineProperty(escapeEvent, 'shiftKey', { value: false });
                    document.dispatchEvent(escapeEvent);
                    var after = second.state.fullscreen === false;
                    var nativeKept = document.onmouseup === nativeHandler;
                    second.destroy();
                    return before && after && nativeKept;
                } catch (multiErr) {
                    return false;
                }
            })()
        };
    }, { syntaxCases, xssCases, linkCases });

    if (!checks.version) failures.push('版本号与 package.json 不一致（期望 2.1.3）');
    if (!checks.targetWhitelist) failures.push('target 指令非法值未过滤，产生畸形属性');
    if (!checks.schemeSingleSource) failures.push('危险协议黑名单单一来源缺失或不一致');
    checks.api.forEach(name => failures.push('缺失 API: ' + name));
    checks.syntax.forEach(name => failures.push('语法渲染失败: ' + name));
    checks.xss.forEach(name => failures.push('XSS 过滤失败: ' + name));
    checks.link.forEach(name => failures.push('超链接协议失败: ' + name));
    checks.toggles.forEach(name => failures.push('开关失效: ' + name));
    if (checks.a11yToolbar > 0) failures.push('工具栏存在 ' + checks.a11yToolbar + ' 个无可访问名称的按钮');
    if (!checks.a11yCheckbox) failures.push('任务列表 checkbox 缺少 aria-label');
    if (checks.duplicateIds > 0) failures.push('页面存在 ' + checks.duplicateIds + ' 个重复 DOM id');
    if (!checks.idNamespace) failures.push('多实例渲染产生重复 DOM id 或锚点无法在自身容器内解析');
    if (!checks.multiInstance) failures.push('多实例销毁后事件隔离失败或宿主原生事件被清空');

    for (const pageName of ['simple.html', 'full-preview.html', 'api-reference.html']) {
        await page.goto('http://127.0.0.1:' + port + '/examples/' + pageName, { waitUntil: 'domcontentloaded', timeout: 20000 });
        await page.waitForTimeout(500);
    }

    await browser.close();
    server.close();

    const extraChecks = 2 + 11 + 3 + 3 + 1 + 1 + 2; // 版本+API+开关 11 + 固定项 3 + a11y 3 + ID 命名空间 1 + 多实例事件隔离 1 + 本轮安全加固 2
    const passed = syntaxCases.length + xssCases.length + linkCases.length + extraChecks - failures.length;
    const total = syntaxCases.length + xssCases.length + linkCases.length + extraChecks;
    console.log('xfEditor 冒烟测试：' + (passed > 0 ? passed : 0) + '/' + total + ' 通过');
    failures.slice(0, 20).forEach(message => console.error('  ✗ ' + message.replace(/\s+/g, ' ').slice(0, 180)));
    process.exitCode = failures.length ? 1 : 0;
})().catch(error => {
    console.error('测试运行失败:', error);
    server.close();
    process.exitCode = 1;
});
