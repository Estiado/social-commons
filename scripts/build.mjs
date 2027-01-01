import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE_HTML = path.join(ROOT, 'index.html');
const NEW_YEAR_HTML = path.join(ROOT, 'newyear-2027.html');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DIST_DIR = path.join(ROOT, 'dist');
const CLIENT_DIR = path.join(DIST_DIR, 'client');
const MOBILE_QUERY = '(max-width: 960px)';

function validateHtml(html, requireAppMount = true) {
  if (requireAppMount && !html.includes('<div id="app"></div>')) {
    throw new Error('index.html 缺少挂载节点 <div id="app"></div>');
  }
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/i);
  if (!scriptMatch) throw new Error('HTML 缺少内联脚本');
  if (/\bimport\.meta\b/.test(scriptMatch[1])) throw new Error('内联脚本中仍残留 import.meta');
  new Function(scriptMatch[1]);
  const external = html.match(/(?:href|src)=["']https?:\/\/[^"']+["']|url\(["']?https?:\/\/[^)"']+["']?\)/gi) || [];
  if (external.length) throw new Error('检测到外部静态资源依赖: ' + external.slice(0, 5).join(', '));
}

function phoneFonts() {
  const css = fs.readFileSync(path.join(ROOT, 'scripts', 'mobile-fonts.css'), 'utf8');
  const shards = [...css.matchAll(/url\("\/fonts\/([a-z]+-([a-f0-9]{12})\.woff2)"\)/g)];
  if (!shards.length || shards.length !== (css.match(/url\(/g) || []).length) {
    throw new Error('手机字体清单缺少同源 WOFF2 文件');
  }
  for (const [, name, digest] of shards) {
    const file = fs.readFileSync(path.join(PUBLIC_DIR, 'fonts', name));
    if (file.toString('ascii', 0, 4) !== 'wOF2' ||
        !createHash('sha256').update(file).digest('hex').startsWith(digest)) {
      throw new Error('字体文件损坏或缓存标识不匹配: ' + name);
    }
  }
  return ['<style media="' + MOBILE_QUERY + '">', css, ':root {',
    '  --font-display: "Paper Title", "Paper Song", "Songti SC", "STZhongsong", "SimSun", serif;',
    '  --font-serif: "Paper Song", "Songti SC", "Noto Serif CJK SC", "SimSun", serif;',
    '  --font-hand: "Paper Kai", "Kaiti SC", "KaiTi", "Paper Song", serif;',
    '}', '</style>'].join('\n');
}

function applyMobileDesign(html) {
  const originalStyle = html.match(/<style>([\s\S]*?)<\/style>/i);
  const originalScript = html.match(/<script>([\s\S]*?)<\/script>/i);
  if (!originalStyle || !originalScript) throw new Error('电子报入口缺少内联样式或脚本');

  const oldJs = originalScript[1];
  const prefix = oldJs.match(/^\s*\(function\s*\(\)\s*\{\r?\n[ \t]*const initialData = [^\r\n]+;\r?\n/);
  const suffix = oldJs.match(/\r?\n\}\)\(\);\s*$/);
  if (!prefix || !suffix) throw new Error('电子报入口结构发生变化，请检查手机端构建适配');
  const desktopJs = oldJs.slice(prefix[0].length, oldJs.length - suffix[0].length);

  const mobileJs = fs.readFileSync(path.join(ROOT, 'scripts', 'mobile-app.js'), 'utf8')
    .replace(/^\uFEFF/, '')
    .replace(/<\/script>/gi, '<\\/script>');
  if (/\bimport\.meta\b/.test(mobileJs)) throw new Error('手机端脚本中仍残留 import.meta');
  new Function(mobileJs);
  const mobileCss = fs.readFileSync(path.join(ROOT, 'scripts', 'mobile-layout.css'), 'utf8').replace(/^\uFEFF/, '');
  if (/<\/style/i.test(mobileCss)) throw new Error('手机端样式包含不支持的结束标签');

  // Keep the currently open article when a resize crosses the layout breakpoint.
  const restoreBefore = [
    "const migrationKey = 'socialCommons.layoutMigration.v1';",
    'let migration = null;',
    'try {',
    '  migration = JSON.parse(sessionStorage.getItem(migrationKey));',
    '  sessionStorage.removeItem(migrationKey);',
    '} catch (_) {}',
    "phoneLayoutQuery.addEventListener('change', () => {",
    '  try {',
    "    const keys = ['mode', 'section', 'subFilter', 'activeId', 'showNotes', 'ink', 'size', 'frontTick', 'frontAutoSec', 'phonePaused'];",
    '    const snapshot = Object.fromEntries(keys.filter(k => k in state).map(k => [k, state[k]]));',
    '    sessionStorage.setItem(migrationKey, JSON.stringify({ state: snapshot, top: window.scrollY }));',
    '  } catch (_) {}',
    '  window.location.reload();',
    '});'
  ].join('\n');
  const restoreAfter = [
    'if (migration && migration.state && typeof migration.state === "object") {',
    '  Object.assign(state, migration.state);',
    '  render();',
    '  if (Number.isFinite(migration.top)) requestAnimationFrame(() => window.scrollTo(0, migration.top));',
    '}'
  ].join('\n');
  const script = [prefix[0], "const phoneLayoutQuery = window.matchMedia('" + MOBILE_QUERY + "');",
    'if (phoneLayoutQuery.matches) {', restoreBefore, mobileJs, restoreAfter,
    '} else {', restoreBefore, desktopJs, restoreAfter, '}', '})();'].join('\n');
  const styles = '<style media="(min-width: 961px)">' + originalStyle[1] +
    '</style>\n<style media="' + MOBILE_QUERY + '">\n' + mobileCss + '\n</style>';
  const viewport = /(<meta\s+name="viewport"\s+content=")([^"]*)(")/i;
  if (!viewport.test(html)) throw new Error('电子报入口缺少 viewport');
  return html.replace(originalStyle[0], () => styles)
    .replace(originalScript[0], () => '<script>' + script + '</script>')
    .replace(viewport, (_all, start, value, end) =>
      start + (value.includes('viewport-fit=cover') ? value : value + ', viewport-fit=cover') + end);
}

function build() {
  const html = fs.readFileSync(SOURCE_HTML, 'utf8').replace(/^\uFEFF/, '');
  validateHtml(html, true);
  const icon = html.includes('rel="icon"') ? '' : '<link rel="icon" type="image/svg+xml" href="/favicon.svg" />';
  const fontsBlock = phoneFonts();
  const frontHtml = applyMobileDesign(html).replace('</head>', () => icon + '\n' + fontsBlock + '\n</head>');
  validateHtml(frontHtml, true);

  let landingHtml = frontHtml;
  let hasNewYear = false;
  if (fs.existsSync(NEW_YEAR_HTML)) {
    const rawNy = fs.readFileSync(NEW_YEAR_HTML, 'utf8').replace(/^\uFEFF/, '');
    validateHtml(rawNy, false);
    const nyIcon = rawNy.includes('rel="icon"') ? '' : '<link rel="icon" type="image/svg+xml" href="/favicon.svg" />';
    const allScreenFonts = fontsBlock.replace('<style media="' + MOBILE_QUERY + '">', '<style>');
    landingHtml = rawNy.replace('</head>', () => nyIcon + '\n' + allScreenFonts + '\n</head>');
    validateHtml(landingHtml, false);
    hasNewYear = true;
  }

  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(CLIENT_DIR, { recursive: true });
  fs.writeFileSync(path.join(CLIENT_DIR, 'index.html'), landingHtml, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), landingHtml, 'utf8');
  fs.writeFileSync(path.join(CLIENT_DIR, 'front.html'), frontHtml, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'front.html'), frontHtml, 'utf8');
  if (hasNewYear) {
    fs.writeFileSync(path.join(CLIENT_DIR, 'newyear.html'), landingHtml, 'utf8');
  }
  if (fs.existsSync(PUBLIC_DIR)) {
    for (const entry of fs.readdirSync(PUBLIC_DIR)) {
      fs.cpSync(path.join(PUBLIC_DIR, entry), path.join(CLIENT_DIR, entry), { recursive: true });
    }
  }
  console.log('Built social-commons online site -> dist/client/index.html (' +
    (Buffer.byteLength(landingHtml, 'utf8') / 1024).toFixed(1) + ' KB)' +
    (hasNewYear ? ' [2027 新年特刊入口 + /front.html 常规头版 (' + (Buffer.byteLength(frontHtml, 'utf8') / 1024).toFixed(1) + ' KB)]' : ''));
}

build();
