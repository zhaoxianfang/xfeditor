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
    ['data:text/html', '<a href="data:text/html;base64,PHNjcmlwdD4=">x</a>', /data:text\/html/i]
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

    const checks = await page.evaluate(({ syntaxCases, xssCases }) => {
        const xf = window.xfEditor;
        const expectedVersion = '2.1.2';
        const opts = { toc: true, taskList: true, tex: true, tabs: true, columns: true, grid: true,
            pageBlock: true, pinyin: true, copybook: true, htmlDecode: true, autoLoadKaTeX: false };
        let seq = 0;
        function render(markdown) {
            const id = 'xf-smoke-' + (++seq);
            const container = document.createElement('div');
            container.id = id;
            document.body.appendChild(container);
            try { xf.markdownToHTML(id, Object.assign({}, opts, { markdown })); return container.innerHTML; }
            finally { container.remove(); }
        }
        return {
            version: xf.version === expectedVersion,
            api: ['markdownToHTML', 'filterHTMLTags', 'escapeHtml', 'escapeMarkdownText', 'safeFileName',
                'dateFormat', 'bindTocNavigation', 'registerLang', 'loadScript', 'loadCSS']
                .filter(name => typeof xf[name] !== 'function'),
            syntax: syntaxCases.filter(([, markdown, pattern]) => !pattern.test(render(markdown) || '')).map(([name]) => name),
            xss: xssCases.filter(([, payload, pattern]) => pattern.test(xf.filterHTMLTags(payload) || '')).map(([name]) => name)
        };
    }, { syntaxCases, xssCases });

    if (!checks.version) failures.push('版本号与 package.json 不一致（期望 2.1.2）');
    checks.api.forEach(name => failures.push('缺失 API: ' + name));
    checks.syntax.forEach(name => failures.push('语法渲染失败: ' + name));
    checks.xss.forEach(name => failures.push('XSS 过滤失败: ' + name));

    for (const pageName of ['simple.html', 'full-preview.html', 'api-reference.html']) {
        await page.goto('http://127.0.0.1:' + port + '/examples/' + pageName, { waitUntil: 'domcontentloaded', timeout: 20000 });
        await page.waitForTimeout(500);
    }

    await browser.close();
    server.close();

    const passed = syntaxCases.length + xssCases.length + 11 + 3 - failures.length;
    const total = syntaxCases.length + xssCases.length + 11 + 3;
    console.log('xfEditor 冒烟测试：' + (passed > 0 ? passed : 0) + '/' + total + ' 通过');
    failures.slice(0, 20).forEach(message => console.error('  ✗ ' + message.replace(/\s+/g, ' ').slice(0, 180)));
    process.exitCode = failures.length ? 1 : 0;
})().catch(error => {
    console.error('测试运行失败:', error);
    server.close();
    process.exitCode = 1;
});
