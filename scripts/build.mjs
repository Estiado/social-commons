import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE_HTML = path.join(ROOT, 'index.html');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DIST_DIR = path.join(ROOT, 'dist');
const CLIENT_DIR = path.join(DIST_DIR, 'client');

function validateHtml(html) {
  if (!html.includes('<div id="app"></div>')) {
    throw new Error('index.html 缺少挂载节点 <div id="app"></div>');
  }
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/i);
  if (!scriptMatch) {
    throw new Error('index.html 缺少内联 <script> 脚本');
  }
  const inlineJs = scriptMatch[1];
  if (/\bimport\.meta\b/.test(inlineJs)) {
    throw new Error('内联脚本中仍残留 import.meta 引用');
  }
  // 语法自检
  // eslint-disable-next-line no-new-func
  new Function(inlineJs);

  const extAssets = html.match(/(?:href|src)=["']https?:\/\/[^"']+["']|url\(["']?https?:\/\/[^)"']+["']?\)/gi) || [];
  if (extAssets.length > 0) {
    throw new Error(`检测到外部静态资源依赖: ${extAssets.slice(0, 5).join(', ')}`);
  }
}

function build() {
  const html = fs.readFileSync(SOURCE_HTML, 'utf8').replace(/^\uFEFF/, '');
  validateHtml(html);

  const onlineHtml = html.includes('rel="icon"')
    ? html
    : html.replace(
        '</head>',
        '  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n</head>'
      );

  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(CLIENT_DIR, { recursive: true });
  fs.writeFileSync(path.join(CLIENT_DIR, 'index.html'), onlineHtml, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), onlineHtml, 'utf8');

  if (fs.existsSync(PUBLIC_DIR)) {
    for (const entry of fs.readdirSync(PUBLIC_DIR)) {
      const src = path.join(PUBLIC_DIR, entry);
      const dst = path.join(CLIENT_DIR, entry);
      fs.cpSync(src, dst, { recursive: true });
    }
  }

  const sizeKB = (Buffer.byteLength(onlineHtml, 'utf8') / 1024).toFixed(1);
  console.log(`Built social-commons online newspaper -> dist/client/index.html (${sizeKB} KB)`);
}

build();
