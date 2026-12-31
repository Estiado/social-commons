// 线上手机脚本，稿件数据由构建时注入。


const IS_DEV = false;
if (!IS_DEV) document.documentElement.classList.add('is-official-station');

const SECTIONS = ['观澜', '文选', '撷英', '日新', '破题'];
const THEME_LIST = ['自我与成长', '科技与人', '文化与社会', '时代与思辨'];
const SUB_MAP = {
  '观澜': ['社会现场', '科技与人', '文化反思', '青年视野'],
  '文选': ['名家散文', '考场标杆', '深度特稿'],
  '撷英': ['现代诗', '名言', '山水田园', '边塞征战', '咏史怀古', '咏物言志', '羁旅送别', '古文名篇'],
  '日新': ['名言', '社科名词', '哲学隐喻', '人物切面'],
  '破题': ['高考真题', '八省/九省联考', '27各省模拟卷', '26各省模拟卷', '25各省模拟卷', '自拟思辨'],
};

const store = structuredClone(initialData);
const narrow = window.matchMedia('(max-width: 960px)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let directoryPosition = null;
const IDLE_RETURN_SEC = 300;
const state = {
  mode: 'front', // 'front' | 'dir' | 'read'
  section: '头版',
  subFilter: '全部',
  activeId: null,
  showNotes: true,
  ink: 'red',
  size: 'md',
  frontTick: 0,
  frontAutoSec: 45,
  phonePaused: false,
  forceNormalFront: typeof location !== 'undefined' && /[?&]view=front\b/.test(location.search),
  activeSpecialId: null,
};
let frontFadingIn = false;
let viewCleanups = [];
function addViewCleanup(fn) {
  if (typeof fn === 'function') viewCleanups.push(fn);
}
function runViewCleanups() {
  while (viewCleanups.length) {
    try { viewCleanups.pop()(); } catch (_) {}
  }
}

function esc(s) {
  return String(s || '')
    .replaceAll('&', '&' + 'amp;')
    .replaceAll('<', '&' + 'lt;')
    .replaceAll('>', '&' + 'gt;')
    .replaceAll('"', '&' + 'quot;')
    .replaceAll("'", '&' + '#39;');
}
function rich(s) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong class="hl-bold">$1</strong>')
    .replace(/__(.+?)__/g, '<u class="hl-underline">$1</u>')
    .replace(/==(.+?)==/g, '<mark class="hl-mark">$1</mark>')
    .replace(/~~(.+?)~~/g, '<del class="hl-del">$1</del>');
}
function richRixin(s, art) {
  const isQuoteFocused =
    art &&
    (art.subSection === '名言' ||
      /名言|金句/.test(String(art.title || '')));
  let html = rich(s);
  // 识别名言与文学摘句（避开短词术语引号，如“实然”“大拒绝”“信息茧房”）
  html = html.replace(/“([^“”]+)”/g, (full, inner) => {
    const plain = inner.replace(/<[^>]+>/g, '').trim();
    const isSentence = /[。！？…!?；;，,]/.test(plain);
    const qualifies =
      plain.length >= 10 ||
      (plain.length >= 5 && isSentence) ||
      (isQuoteFocused && plain.length >= 6);
    if (!qualifies) return full;
    return `<span class="rixin-quote"><span class="rixin-qmark">“</span>${inner}<span class="rixin-qmark">”</span></span>`;
  });
  // 柔和弱化「适用主题：...」提示，突出名言本体
  html = html.replace(/「(适用主题：[^」]+)」/g, '<span class="rixin-topic-tag">「$1」</span>');
  return html;
}
function richNote(s) {
  return String(s || '')
    .replace(/\\n/g, '\n')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => '<p class="margin-note-p">' + rich(line) + '</p>')
    .join('');
}

function openNoteModal({ title, initialValue = '', canDelete = false, onSave, onDelete }) {
  const mask = document.createElement('div');
  mask.className = 'cms-mask';
  mask.innerHTML = `
    <div class="note-modal">
      <div class="note-modal-head">
        <h3>${esc(title)}</h3>
        <button type="button" class="top-btn" id="nm-close">取消</button>
      </div>
      <textarea id="nm-text" placeholder="输入旁批内容，直接按 Enter 换行...">${esc(initialValue)}</textarea>
      <div class="note-modal-foot">
        <div>${canDelete ? '<button type="button" class="top-btn" id="nm-del" style="color:var(--seal);">删除此批注</button>' : '<span class="note-modal-tip">Enter 换行 · Ctrl+Enter 保存</span>'}</div>
        <button type="button" class="top-btn" id="nm-save" style="border-color:var(--seal);color:var(--seal);">保存批注</button>
      </div>
    </div>`;
  document.body.appendChild(mask);
  const ta = mask.querySelector('#nm-text');
  ta.focus();
  ta.setSelectionRange(ta.value.length, ta.value.length);
  const close = () => mask.remove();
  const submit = async () => {
    const val = ta.value.replace(/\r\n/g, '\n').trim();
    close();
    if (onSave) await onSave(val);
  };
  mask.querySelector('#nm-close').onclick = close;
  mask.addEventListener('click', (e) => { if (e.target === mask) close(); });
  mask.querySelector('#nm-save').onclick = submit;
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); submit(); }
  });
  const delBtn = mask.querySelector('#nm-del');
  if (delBtn) {
    delBtn.onclick = async () => {
      close();
      if (onDelete) await onDelete();
    };
  }
}
function getBySec(sec, sub = '全部') {
  return (store.articles || []).filter(
    (a) => a.section === sec && a.approved !== false && (sub === '全部' || a.subSection === sub)
  );
}
function getFreshIdSet() {
  const ids = Array.isArray(store.freshIds) ? store.freshIds : [];
  if (ids.length) return new Set(ids);
  // 本地开发站未导出前：若存在晚于基线日期的更新稿件，自动识别为优先展示集合
  const all = (store.articles || []).filter((a) => a.approved !== false);
  const dates = [...new Set(all.map((a) => String(a.date || '')).filter(Boolean))].sort();
  const latestDate = dates.length > 1 ? dates[dates.length - 1] : '';
  return new Set(
    all
      .filter((a) => Boolean(a.updatedAt) || (latestDate && a.date === latestDate))
      .map((a) => a.id)
  );
}
const FRONT_EXCLUDED_IDS = new Set(['issue1-101']);
const FRONT_EXCLUDED_TITLES = new Set(['认可度', '认可度专题']);
function isExcludedFromFront(a) {
  if (!a) return true;
  if (a.excludeFromFront === true) return true;
  if (FRONT_EXCLUDED_IDS.has(a.id)) return true;
  if (FRONT_EXCLUDED_TITLES.has(String(a.title || '').trim())) return true;
  return false;
}
function getFrontBySec(sec) {
  const items = getBySec(sec).filter((a) => !isExcludedFromFront(a));
  const freshSet = getFreshIdSet();
  const idxMap = new Map(items.map((a, i) => [a.id, i]));
  return [...items].sort((a, b) => {
    const fa = freshSet.has(a.id) ? 1 : 0;
    const fb = freshSet.has(b.id) ? 1 : 0;
    if (fa !== fb) return fb - fa;
    const ua = String(a.updatedAt || '');
    const ub = String(b.updatedAt || '');
    if (ua !== ub) return ub.localeCompare(ua);
    const da = String(a.date || '');
    const db = String(b.date || '');
    if (da !== db) return db.localeCompare(da);
    return (idxMap.get(a.id) ?? 0) - (idxMap.get(b.id) ?? 0);
  });
}
function getTeachingWeekNum() {
  // 以 2026-12-21（周一）为第 17 周起点，每周一自动递增（本周第17周，下周第18周）
  const anchorStr = store.termWeekAnchor || '2026-12-21';
  const baseWeek = Number.isFinite(Number(store.termWeekBase)) ? Number(store.termWeekBase) : 17;
  const parts = String(anchorStr).split('-').map(Number);
  const anchor = new Date(parts[0] || 2026, (parts[1] || 12) - 1, parts[2] || 21);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((today.getTime() - anchor.getTime()) / 86400000);
  return Math.max(1, baseWeek + Math.floor(diffDays / 7));
}
function formatMastheadDate() {
  if (store.termWeekLabel) return String(store.termWeekLabel);
  return `第${getTeachingWeekNum()}周`;
}
function renderWeekMark(labelStr) {
  const txt = String(labelStr || formatMastheadDate()).trim();
  const m = txt.match(/^(第)\s*(\d+)\s*(周)$/);
  if (!m) return `<span class="top-date">${esc(txt)}</span>`;
  return `<span class="top-date top-week-mark" aria-label="${esc(txt)}"><span class="week-kicker">${m[1]}</span><span class="week-num">${m[2]}</span><span class="week-unit">${m[3]}</span></span>`;
}
const PROMPT_RE = /^(?:\*\*)?【(?:原题|题目|作文题|真题题干)】(?:\*\*)?\s*/;
const ANALYSIS_RE = /^(?:\*\*)?【(?:审题解析|题解|解析|审题)】(?:\*\*)?\s*/;
const EXAM_SOURCE_RE = /(?:20)?\d{2}(?:届|年(?:\d{1,2}月)?)?(?:[\u4e00-\u9fa5A-Za-z0-9ⅠⅡⅢ·]{0,18}?)(?:高考(?:新课标|全国)?[一二三甲乙新ⅠⅡⅢI]+卷|新课标[一二三ⅠⅡⅢI]+卷|全国[一二三甲乙新ⅠⅡⅢI]+卷|联考|[零一二三四]模|[一二三四]诊|模考|模拟(?:测试|考试)?|统考|调研|质检|诊断|适应性(?:测试|考试)|期中|期末|月考|高考)/;
function normalizeExamLabel(s) {
  return String(s || '')
    .replace(/^(?:__|\*\*)|(?:__|\*\*)$/g, '')
    .trim()
    .replace(/^(\d{2})(届|年)/, '20$1$2');
}
function extractExamFromArt(art) {
  if (!art) return '';
  for (const field of [art.summary, art.source]) {
    const m = String(field || '').match(EXAM_SOURCE_RE);
    if (m) return normalizeExamLabel(m[0]);
  }
  return '';
}
function isPromptPara(p) {
  return PROMPT_RE.test(String(p || '').trim());
}
function stripPrompts(paras) {
  return (paras || []).filter((p) => !isPromptPara(p));
}
function splitPromptParas(rawParas) {
  const prompts = [];
  const body = [];
  for (const raw of rawParas || []) {
    const str = String(raw || '').trim();
    if (!str) continue;
    if (body.length === 0 && isPromptPara(str)) {
      prompts.push(str);
    } else {
      body.push(str);
    }
  }
  return { prompts, body };
}
function getRelatedArticles(potiItem) {
  if (!potiItem || !Array.isArray(potiItem.relatedIds) || !potiItem.relatedIds.length) return [];
  const byId = new Map((store.articles || []).map((a) => [a.id, a]));
  return potiItem.relatedIds.map((id) => byId.get(id)).filter((a) => a && a.approved !== false);
}
function findParentPoti(articleId) {
  if (!articleId) return null;
  return (store.articles || []).find(
    (a) => a.section === '破题' && a.approved !== false && Array.isArray(a.relatedIds) && a.relatedIds.includes(articleId)
  ) || null;
}
function jumpToArticle(targetId, targetSec) {
  if (!targetId) return;
  const target = (store.articles || []).find((a) => a.id === targetId);
  const sec = targetSec || (target && target.section) || '文选';
  state.subFilter = '全部';
  state.mode = 'read';
  state.section = sec;
  state.activeId = targetId;
  render();
  if (sec !== '破题') {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}
function bindJumpLinks(scope) {
  if (!scope) return;
  scope.querySelectorAll('[data-jump-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      jumpToArticle(btn.dataset.jumpId, btn.dataset.jumpSec);
    });
  });
}

function renderPromptBox(promptParas, isWide = false, art = null) {
  if (!promptParas || !promptParas.length) return '';
  const lines = promptParas
    .flatMap((p) =>
      String(p)
        .replace(PROMPT_RE, '')
        .replace(/\\n/g, '\n')
        .split(/\r?\n/)
    )
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return '';

  let examKicker = '';
  const firstClean = lines[0].replace(/^(?:__|\*\*)|(?:__|\*\*)$/g, '').trim();
  if (lines.length > 1 && firstClean.length <= 28 && !/[。？！…]$/.test(firstClean)) {
    examKicker = normalizeExamLabel(lines.shift());
  } else {
    const inlineMarked = lines[0].match(/^(?:__|\*\*)([^_*]{3,28})(?:__|\*\*)\s+(.+)$/);
    if (inlineMarked && EXAM_SOURCE_RE.test(inlineMarked[1])) {
      examKicker = normalizeExamLabel(inlineMarked[1]);
      lines[0] = inlineMarked[2].trim();
    } else {
      const inlineBare = lines[0].match(new RegExp(`^(${EXAM_SOURCE_RE.source})(?:[\\s：:]+)(.+)$`));
      if (inlineBare) {
        examKicker = normalizeExamLabel(inlineBare[1]);
        lines[0] = inlineBare[2].trim();
      }
    }
  }
  if (!examKicker) {
    examKicker = extractExamFromArt(art);
  }

  const parentPoti = art && art.section === '文选' ? findParentPoti(art.id) : null;
  const backPotiHtml = parentPoti
    ? `<button type="button" class="prompt-jump-poti" data-jump-id="${esc(parentPoti.id)}" data-jump-sec="破题" title="查看破题栏目的同题审题解析">查看破题 <span class="poti-ref-arrow" aria-hidden="true">↗</span></button>`
    : '';

  return `
    <section class="essay-prompt-block ${isWide ? 'is-wide' : ''}" aria-label="作文原题">
      <div class="essay-prompt-head">
        <span>原题${examKicker ? ` · ${esc(examKicker)}` : ''}</span>
        ${backPotiHtml}
      </div>
      <div class="essay-prompt-lines">
        ${lines.map((line) => `<p class="essay-prompt-p">${rich(line)}</p>`).join('')}
      </div>
    </section>`;
}
function stripNotes(rawParas) {
  return (rawParas || [])
    .map((p) => String(p || '').trim())
    .filter((p) => p && !p.startsWith('//'))
    .map((p) => {
      const idx = p.indexOf('//');
      const isUrl = idx > 0 && p.slice(Math.max(0, idx - 6), idx).includes(':');
      return idx > 0 && !isUrl ? p.slice(0, idx).trim() : p;
    });
}
function parseAnnotated(rawParas) {
  const items = [];
  for (const raw of rawParas || []) {
    const str = String(raw || '').trim();
    if (!str) continue;
    if (str.startsWith('//')) {
      const note = str.replace(/^\/\/\s*/, '').trim();
      if (note && items.length) items[items.length - 1].notes.push(note.replace(/\\n/g, '\n'));
    } else {
      const idx = str.indexOf('//');
      const isUrl = idx > 0 && str.slice(Math.max(0, idx - 6), idx).includes(':');
      if (idx > 0 && !isUrl) {
        items.push({ text: str.slice(0, idx).trim(), notes: [str.slice(idx + 2).trim()].filter(Boolean) });
      } else {
        items.push({ text: str, notes: [] });
      }
    }
  }
  return items;
}
function rebuildParas(items) {
  const out = [];
  for (const it of items) {
    if (it.text) out.push(it.text);
    for (const n of it.notes) if (n.trim()) out.push('//' + n.trim().replace(/\r?\n/g, '\\n'));
  }
  return out;
}
async function saveToDisk() {
  if (!IS_DEV) return;
  await fetch('/api/save-articles', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(store),
  });
}

function openEditor(art) {
  if (!IS_DEV) return;
  const isNew = !art;
  const defSec = SECTIONS.includes(state.section) ? state.section : '观澜';
  const target = art || {
    id: 'art-' + Date.now(), section: defSec, theme: THEME_LIST[0], subSection: (SUB_MAP[defSec] || [''])[0],
    day: 1, title: '', author: '', source: '', date: new Date().toISOString().slice(0, 10),
    approved: true, summary: '', paragraphs: [], custom_notes: []
  };
  const mask = document.createElement('div');
  mask.className = 'cms-mask';
  const renderSubOptions = (sec) => (SUB_MAP[sec] || []).map((x) => `<option value="${x}">`).join('');

  mask.innerHTML = `
    <div class="cms-modal">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h3 style="font-size:18px;">${isNew ? '新增稿件' : '编辑与审稿'}</h3>
        <button class="top-btn" id="cms-close">关闭</button>
      </div>
      <div class="cms-row">
        <select id="f-sec">${SECTIONS.map((s) => `<option value="${s}" ${target.section === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
        <input id="f-theme" list="theme-list" value="${esc(target.theme || '')}" placeholder="主题分类（如 自我与成长 / 科技与人）" />
        <datalist id="theme-list">${THEME_LIST.map((x) => `<option value="${x}">`).join('')}</datalist>
      </div>
      <div class="cms-row">
        <input id="f-sub" list="sub-list" value="${esc(target.subSection || '')}" placeholder="子分类（可选或手填）" />
        <datalist id="sub-list">${renderSubOptions(target.section)}</datalist>
        <input id="f-date" value="${esc(target.date)}" placeholder="日期（如 2026-12-06）" />
      </div>
      <input id="f-title" value="${esc(target.title)}" placeholder="文章标题（破题栏目直接写作文题目）" />
      <div class="cms-row">
        <input id="f-source" value="${esc(target.source)}" placeholder="转载媒体 / 出处" />
        <input id="f-author" value="${esc(target.author)}" placeholder="作者（选填）" />
      </div>
      <input id="f-summary" value="${esc(target.summary)}" placeholder="头版与目录页摘要" />
      <div class="cms-toolbar">
        <span style="font-size:13px;color:var(--ink-muted);">正文（每行一段；观澜/文选可用 // 开头写旁批）：</span>
        <button type="button" class="top-btn" id="fmt-b"><b>B 加粗</b></button>
        <button type="button" class="top-btn" id="fmt-u"><u>U 划线</u></button>
        <button type="button" class="top-btn" id="fmt-m">高亮</button>
        <button type="button" class="top-btn" id="fmt-d"><del>删除线</del></button>
      </div>
      <textarea id="f-body" rows="9">${esc((target.paragraphs || []).join('\n'))}</textarea>
      <textarea id="f-notes" rows="3" placeholder="手记 / 赏析（《撷英》必填）">${esc((target.custom_notes || []).join('\n'))}</textarea>
      <div style="display:flex;justify-content:space-between;">
        ${!isNew ? '<button class="top-btn" id="cms-del" style="color:var(--seal);">删除本篇</button>' : '<span></span>'}
        <button class="top-btn" id="cms-save" style="border-color:var(--seal);color:var(--seal);">保存并写入本地文件</button>
      </div>
    </div>`;
  document.body.appendChild(mask);

  mask.querySelector('#f-sec').onchange = (e) => {
    mask.querySelector('#sub-list').innerHTML = renderSubOptions(e.target.value);
  };
  const wrap = (pre, suf) => {
    const ta = mask.querySelector('#f-body');
    const [s, e] = [ta.selectionStart, ta.selectionEnd];
    const sel = ta.value.slice(s, e) || '重点文字';
    ta.value = ta.value.slice(0, s) + pre + sel + suf + ta.value.slice(e);
    ta.focus();
  };
  mask.querySelector('#fmt-b').onclick = () => wrap('**', '**');
  mask.querySelector('#fmt-u').onclick = () => wrap('__', '__');
  mask.querySelector('#fmt-m').onclick = () => wrap('==', '==');
  mask.querySelector('#fmt-d').onclick = () => wrap('~~', '~~');
  mask.querySelector('#cms-close').onclick = () => mask.remove();
  if (!isNew) {
    mask.querySelector('#cms-del').onclick = async () => {
      if (!confirm('确定删除这篇吗？')) return;
      store.articles = store.articles.filter((a) => a.id !== target.id);
      await saveToDisk();
      mask.remove();
      state.mode = 'dir';
      render();
    };
  }
  mask.querySelector('#cms-save').onclick = async () => {
    target.section = mask.querySelector('#f-sec').value;
    target.theme = mask.querySelector('#f-theme').value.trim();
    target.subSection = mask.querySelector('#f-sub').value.trim();
    target.date = mask.querySelector('#f-date').value.trim();
    target.title = mask.querySelector('#f-title').value.trim() || '未命名';
    target.source = mask.querySelector('#f-source').value.trim();
    target.author = mask.querySelector('#f-author').value.trim();
    target.summary = mask.querySelector('#f-summary').value.trim();
    target.paragraphs = mask.querySelector('#f-body').value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    target.custom_notes = mask.querySelector('#f-notes').value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
    target.updatedAt = new Date().toISOString();
    if (!Array.isArray(store.freshIds)) store.freshIds = [];
    store.freshIds = [target.id, ...store.freshIds.filter((id) => id !== target.id)];
    if (isNew) store.articles.unshift(target);
    await saveToDisk();
    mask.remove();
    state.mode = 'read';
    state.section = target.section;
    state.activeId = target.id;
    render();
  };
}

function getSpecialBroadsheets() {
  return (store.articles || [])
    .filter((a) => a && a.approved !== false && a.broadsheet)
    .sort((a, b) => (Number(a.specialOrder) || 99) - (Number(b.specialOrder) || 99));
}
function getSpecialBroadsheet() {
  const list = getSpecialBroadsheets();
  if (!list.length) return null;
  if (state.activeSpecialId) {
    const picked = list.find((a) => a.id === state.activeSpecialId);
    if (picked) return picked;
  }
  return list[list.length - 1];
}
function isSpecialFrontActive(sp = getSpecialBroadsheet()) {
  if (!sp || !sp.broadsheet) return false;
  const until = String(sp.specialFrontUntil || '2027-01-05');
  const m = until.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return false;
  const endTs = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 23, 59, 59, 999).getTime();
  return Date.now() <= endTs;
}
function renderMobileBroadsheet(main, art, { isFrontTakeover = false } = {}) {
  const bs = art.broadsheet;
  const mh = bs.masthead || {};
  const sections = bs.sections || [];
  const specials = getSpecialBroadsheets();
  const colophon = bs.colophon || { left: '高三教室电子报 · 2027 元旦特辑', right: art.source || '' };
  const renderCase = (c) => `
    <article class="bs-case ${c.tone === 'literary' ? 'is-literary' : ''}">
      ${c.no || c.tag ? `<div class="bs-case-head">${c.no ? `<span class="bs-case-no">${esc(c.no)}</span>` : ''}${c.tag ? `<span class="bs-case-tag">${esc(c.tag)}</span>` : ''}</div>` : ''}
      ${c.question ? `<p class="bs-case-question">${rich(c.question)}</p>` : ''}
      ${c.leads && c.leads.length ? `<div class="bs-case-leads">${c.leads.map((p) => `<p class="bs-lead-p">${rich(p)}</p>`).join('')}</div>` : ''}
      ${c.notes && c.notes.length ? `<aside class="bs-case-aside">${c.notes.map((n) => `<p class="bs-aside-p">${rich(n)}</p>`).join('')}</aside>` : ''}
    </article>`;
  const renderSec = (sec) => {
    if (sec.layout === 'triad') {
      return `<section class="bs-section" id="${esc(sec.id)}">
        <header class="bs-sec-head"><div class="bs-sec-title-group"><span class="bs-sec-num">${esc(sec.num)}</span><h2 class="bs-sec-title">${esc(sec.title)}</h2></div>${sec.kicker ? `<div class="bs-sec-kicker">${esc(sec.kicker)}</div>` : ''}</header>
        <div class="bs-triad-stack">${(sec.items || []).map((it) => `<article class="bs-triad-col">${it.no ? `<div class="bs-triad-no">${esc(it.no)}</div>` : ''}<h3 class="bs-triad-title">${rich(it.title)}</h3>${(it.body || []).map((p) => `<p class="bs-triad-p">${rich(p)}</p>`).join('')}</article>`).join('')}</div>
      </section>`;
    }
    if (sec.layout === 'cases') {
      return `<section class="bs-section" id="${esc(sec.id)}">
        <header class="bs-sec-head"><div class="bs-sec-title-group"><span class="bs-sec-num">${esc(sec.num)}</span><h2 class="bs-sec-title">${esc(sec.title)}</h2></div>${!sec.intro && sec.kicker ? `<div class="bs-sec-kicker">${esc(sec.kicker)}</div>` : ''}</header>
        ${sec.intro ? `<p class="bs-sec-intro">${rich(sec.intro)}</p>` : ''}
        <div class="bs-cases-stack">${(sec.cases || []).map(renderCase).join('')}</div>
      </section>`;
    }
    if (sec.layout === 'paired') {
      return `<section class="bs-section" id="${esc(sec.id)}">
        <header class="bs-sec-head"><div class="bs-sec-title-group"><span class="bs-sec-num">${esc(sec.num)}</span><h2 class="bs-sec-title">${esc(sec.title)}</h2></div>${sec.kicker ? `<div class="bs-sec-kicker">${esc(sec.kicker)}</div>` : ''}</header>
        <div class="bs-paired-stack">
          <div class="bs-paired-box"><h3 class="bs-paired-title">${esc(sec.left.title)}</h3>${(sec.left.paras || []).map((p) => `<p class="bs-lead-p">${rich(p)}</p>`).join('')}</div>
          <div class="bs-paired-box"><h3 class="bs-paired-title">${esc(sec.right.title)}</h3>${(sec.right.paras || []).map((p) => `<p class="bs-lead-p">${rich(p)}</p>`).join('')}</div>
        </div>
      </section>`;
    }
    if (sec.layout === 'interlude') {
      return `<section class="bs-interlude" id="${esc(sec.id)}">
        <div class="bs-interlude-kicker">✦ ${esc(sec.title)} ✦</div>
        <div class="bs-interlude-quotes">${(sec.quotes || []).map((q) => `<p class="bs-interlude-p">${rich(q)}</p>`).join('')}</div>
      </section>`;
    }
    if (sec.layout === 'speech') {
      const paras = sec.paras || [];
      const first = paras[0] || '';
      const dm = first.match(/^([\s\S])([\s\S]*)$/);
      const firstHtml = dm ? `<p class="bs-speech-p is-first"><span class="bs-drop-cap">${esc(dm[1])}</span>${rich(dm[2])}</p>` : `<p class="bs-speech-p">${rich(first)}</p>`;
      const salutation = sec.salutation || [];
      return `<section class="bs-speech" id="${esc(sec.id)}">
        <header class="bs-speech-head"><div class="bs-speech-kicker">${esc(sec.kickerLabel || '元旦附刊 · 岁末赠言')}</div><h2 class="bs-speech-title">${esc(sec.title)}</h2>${sec.subtitle ? `<div class="bs-speech-sub">${esc(sec.subtitle)}</div>` : ''}</header>
        ${salutation.length ? `<div class="bs-speech-salutation">${salutation.map((s) => `<p>${esc(s)}</p>`).join('')}</div>` : ''}
        <div class="bs-speech-body">${firstHtml}${paras.slice(1).map((p) => `<p class="bs-speech-p">${rich(p)}</p>`).join('')}</div>
        ${sec.closing ? `<div class="bs-speech-closing">${esc(sec.closing)}</div>` : ''}
      </section>`;
    }
    return '';
  };
  const nyCoverHref = typeof location !== 'undefined' && location.protocol === 'file:' ? '../新年特刊预览.html' : '/newyear.html';
  const edHtml = specials.length >= 1 ? `<div class="bs-editions" role="tablist"><a class="bs-ed-btn" href="${nyCoverHref}" style="text-decoration:none;">第一辑 · 2027新年献词</a><span class="bs-ed-sep">/</span>${specials.map((sp, i) => `<button type="button" class="bs-ed-btn ${sp.id === art.id ? 'is-active' : ''}" data-bs-edition="${esc(sp.id)}">${esc(sp.specialTabLabel || `第${i + 2}辑`)}</button>`).join('<span class="bs-ed-sep">/</span>')}</div>` : '';
  const tocHtml = sections.map((s) => `<button type="button" class="bs-toc-btn" data-bs-scroll="${esc(s.id)}"><span class="bs-toc-num">${esc(s.num)}</span>${esc(s.title.replace(/？$/, ''))}</button>`).join('<span class="bs-toc-sep">·</span>');
  main.innerHTML = `<div class="broadsheet-wall">
    <header class="bs-masthead">
      <div class="bs-mh-top"><span>${esc(mh.leftTag || '元旦增刊')}</span><span class="bs-mh-seal">${esc(mh.seal || art.specialBadge || '元旦特辑')}</span></div>
      <h1 class="bs-mh-title">${esc(mh.title || art.title)}</h1>
      ${mh.subtitle ? `<p class="bs-mh-sub">${esc(mh.subtitle)}</p>` : ''}
      <div class="bs-mh-meta">${esc(mh.rightMeta || art.source || '')}</div>
      ${edHtml}
      <div class="bs-mh-bar">
        <nav class="bs-toc">${tocHtml}</nav>
        ${isFrontTakeover ? '<button type="button" class="bs-sw-trigger" id="btn-to-normal-front">常规头版 ↗</button>' : ''}
      </div>
    </header>
    <div class="bs-body">${sections.map(renderSec).join('')}</div>
    <footer class="bs-colophon"><span>${esc(colophon.left || '高三教室电子报 · 2027 元旦特辑')}</span><span>${esc(colophon.right || '')}</span></footer>
  </div>`;
  main.querySelectorAll('[data-bs-edition]').forEach((btn) => {
    btn.onclick = () => {
      const targetId = btn.dataset.bsEdition;
      if (!targetId || targetId === art.id) return;
      state.activeSpecialId = targetId;
      if (!isFrontTakeover) state.activeId = targetId;
      render();
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
  });
  const btnNorm = main.querySelector('#btn-to-normal-front');
  if (btnNorm) btnNorm.onclick = () => { state.forceNormalFront = true; state.mode = 'front'; state.section = '头版'; render(); };
  main.querySelectorAll('[data-bs-scroll]').forEach((btn) => {
    btn.onclick = () => {
      const target = main.querySelector('#' + btn.dataset.bsScroll);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  });
}

function renderTopbar(todayStr) {
  const isFront = state.mode === 'front';
  const isDir = state.mode === 'dir';
  return `
    ${isFront && narrow.matches ? `
      <div class="masthead">
        <strong>教室电子报</strong>
        ${renderWeekMark(todayStr)}
      </div>` : ''}
    <header class="topbar">
      <nav class="topbar-left" aria-label="报纸栏目">
        ${isFront || isDir ? `
          <button class="tab-link ${isFront ? 'is-active' : ''}" data-nav="front">头版</button>
          ${SECTIONS.map((s) => `<button class="tab-link ${isDir && state.section === s ? 'is-active' : ''}" data-nav="${s}">${s}</button>`).join('')}
          ${getSpecialBroadsheet() ? '<button class="tab-link is-special-tab" data-nav="special">元旦</button>' : ''}
        ` : narrow.matches ? `
          <button class="tab-link" id="btn-back-dir">${chevron('prev')}${state.section}专版</button>
          <button class="tab-link" data-nav="front">头版</button>
        ` : `
          <button class="tab-link" id="btn-back-dir">← 返回${state.section}专版</button>
          <span class="crumb-sep">/</span>
          <button class="tab-link" data-nav="front">头版</button>
          <span class="crumb-sep">/</span>
          <span class="crumb-sec">${state.section}</span>
        `}
      </nav>
      <div class="topbar-right">
        ${state.mode === 'read' ? '<button class="top-btn dev-only" id="btn-edit-top">编辑本篇</button>' : ''}
        <button class="top-btn dev-only" id="btn-new-page">+ 另起一页</button>
        <button class="top-btn dev-only" id="btn-export-offline" style="border-color:var(--seal);color:var(--seal);">导出本期离线报</button>
        ${renderWeekMark(todayStr)}
      </div>
    </header>`;
}

function chevron(direction) {
  return `<svg class="chevron ${direction}" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
    <path d="m7 4 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function headline(title) {
  if (!narrow.matches) return esc(title);
  // 尽量把短书名、数字与量词排在同一行。放大字号时仍可在组内换行。
  return esc(title).replace(/《[^《》]{1,10}》|\d+(?:年|月|条|篇|个)/g, '<span class="title-unit">$&</span>');
}

function storyTitle(title) {
  return narrow.matches
    ? `<button type="button" class="story-link">${headline(title)}</button>`
    : esc(title);
}

// 头版摘读取完整自然段。先排富文本，避免把行首的 **、__ 或引号当作下沉字。
function phoneLead(article, paragraphs) {
  const excerpt = [];
  let count = 0;
  for (const text of paragraphs) {
    if (count >= 100) break;
    excerpt.push(text);
    count += text.length;
  }
  const letter = excerpt[0]?.endsWith('：') && excerpt[0].length < 12;
  const byline = [article.author, article.date].filter(Boolean).map(esc).join(' · ');
  return `
    <h1 class="f-lead-title">${storyTitle(article.title)}</h1>
    <div class="lead-byline"><span>文选</span>${byline}</div>
    <div class="lead-copy ${letter ? 'is-letter' : ''}">
      ${excerpt.map((p) => `<p class="f-lead-p">${rich(p)}</p>`).join('')}
    </div>
    <span class="lead-more" aria-hidden="true">阅读全文${chevron('next')}</span>`;
}

function getArticleTheme(item) {
  return String((item && (item.theme || item.subSection || item.section)) || '未分类').trim();
}

function articleSteps() {
  return `<div class="title-sw-steppers">
    <button type="button" class="title-sw-step" id="sw-prev" title="上一篇" aria-label="上一篇">${narrow.matches ? chevron('prev') : '‹'}</button>
    <button type="button" class="title-sw-step" id="sw-next" title="下一篇" aria-label="下一篇">${narrow.matches ? chevron('next') : '›'}</button>
  </div>`;
}

function renderTitleSwitcherMenu(art, list) {
  const presentThemes = [];
  const addTheme = (t) => { if (t && !presentThemes.includes(t)) presentThemes.push(t); };
  THEME_LIST.forEach((t) => {
    if (list.some((item) => getArticleTheme(item) === t)) addTheme(t);
  });
  list.forEach((item) => addTheme(getArticleTheme(item)));

  const activeTheme = getArticleTheme(art);
  const currentTheme = presentThemes.includes(activeTheme) ? activeTheme : (presentThemes[0] || '');

  const panelsHtml = presentThemes.map((theme) => {
    const itemsInTheme = list.filter((item) => getArticleTheme(item) === theme);
    const subMap = new Map();
    itemsInTheme.forEach((item) => {
      const sub = String(item.subSection || item.section || '').trim();
      if (!subMap.has(sub)) subMap.set(sub, []);
      subMap.get(sub).push(item);
    });
    const groupsHtml = [...subMap.entries()].map(([sub, items]) => `
      <div class="title-sw-sub-group">
        ${sub ? `<div class="title-sw-sub-label">${esc(sub)}</div>` : ''}
        <div class="title-sw-sub-items">
          ${items.map((item) => `
            <button type="button" class="title-sw-item ${item.id === art.id ? 'is-current' : ''}" data-pick-id="${esc(item.id)}" ${item.id === art.id ? 'aria-current="true"' : ''}>
              ${esc(item.title)}
            </button>
          `).join('')}
        </div>
      </div>
    `).join('');

    return `<div class="title-sw-panel" data-theme-panel="${esc(theme)}" ${theme === currentTheme ? '' : 'hidden'}>${groupsHtml}</div>`;
  }).join('');

  return `
    <div class="title-sw-menu" id="title-sw-menu" role="group" aria-label="篇目目录" hidden>
      <div class="title-sw-cols">
        <div class="title-sw-themes" role="group" aria-label="主题">
          ${presentThemes.map((theme) => `
            <button type="button" class="title-sw-theme-btn ${theme === currentTheme ? 'is-active' : ''}" data-theme-tab="${esc(theme)}" aria-pressed="${theme === currentTheme}">${esc(theme)}</button>
          `).join('')}
        </div>
        <div class="title-sw-panels">${panelsHtml}</div>
      </div>
    </div>`;
}

function bindTitleSwitcher(root, list, idx, onPick = null) {
  if (!root || list.length <= 1) return;
  const wrap = root.querySelector('#title-sw-wrap');
  const toggle = root.querySelector('#title-sw-toggle');
  const menu = root.querySelector('#title-sw-menu');
  const prevBtn = root.querySelector('#sw-prev');
  const nextBtn = root.querySelector('#sw-next');

  const closeMenu = () => {
    if (!menu || !wrap || !toggle) return;
    menu.hidden = true;
    wrap.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  };

  const selectTheme = (theme) => {
    if (!menu) return;
    menu.querySelectorAll('[data-theme-tab]').forEach((btn) => {
      const isAct = btn.dataset.themeTab === theme;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });
    menu.querySelectorAll('[data-theme-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.themePanel !== theme;
    });
  };

  if (toggle && menu && wrap) {
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = menu.hidden;
      menu.hidden = !willOpen;
      wrap.classList.toggle('is-open', willOpen);
      toggle.setAttribute('aria-expanded', String(willOpen));
    });

    menu.querySelectorAll('[data-theme-tab]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        selectTheme(btn.dataset.themeTab);
      });
    });

    menu.querySelectorAll('[data-pick-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const picked = btn.dataset.pickId;
        closeMenu();
        if (!picked) return;
        if (onPick) {
          onPick(picked);
        } else if (picked !== state.activeId) {
          state.activeId = picked;
          render();
        }
      });
    });

    const onDocClick = (e) => {
      if (!wrap.contains(e.target)) closeMenu();
    };
    const onDocKey = (e) => {
      if (e.key === 'Escape' && menu && !menu.hidden) {
        closeMenu();
        toggle.focus({ preventScroll: true });
      }
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onDocKey);
    addViewCleanup(() => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onDocKey);
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.activeId = list[(idx - 1 + list.length) % list.length].id;
      render();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.activeId = list[(idx + 1) % list.length].id;
      render();
    });
  }
}

function render() {
  runViewCleanups();
  window.onresize = null;
  if (narrow.matches) window.scrollTo(0, 0);
  document.body.className = 'size-' + state.size + (state.mode === 'front' ? ' is-front-mode' : '');
  const app = document.getElementById('app');
  const todayStr = formatMastheadDate();

  // ==================== 1. 头版 ====================
  if (state.mode === 'front') {
    const specialFront = getSpecialBroadsheet();
    if (specialFront && isSpecialFrontActive(specialFront) && !state.forceNormalFront) {
      document.body.className = 'size-' + state.size;
      app.innerHTML = `
        <div class="shell">
          ${renderTopbar(todayStr)}
          <main class="page-main is-broadsheet-page" id="reader-main"></main>
          <footer class="bottombar">
            <div class="bottom-group"><span>${esc(specialFront.specialBadge || '2027 元旦特辑')} · 展期至 1 月 5 日</span></div>
            <div class="bottom-group">
              <span>字号：</span>
              <button class="b-btn ${state.size === 'sm' ? 'is-active' : ''}" data-size="sm">小</button>
              <button class="b-btn ${state.size === 'md' ? 'is-active' : ''}" data-size="md">中</button>
              <button class="b-btn ${state.size === 'lg' ? 'is-active' : ''}" data-size="lg">大</button>
              <span>|</span>
              <button class="b-btn" id="btn-bottom-normal-front">常规头版</button>
            </div>
          </footer>
        </div>`;
      bindCommon(app, specialFront);
      renderMobileBroadsheet(app.querySelector('#reader-main'), specialFront, { isFrontTakeover: true });
      const bNorm = app.querySelector('#btn-bottom-normal-front');
      if (bNorm) bNorm.onclick = () => { state.forceNormalFront = true; render(); };
      return;
    }

    const freshSet = getFreshIdSet();
    const pickFront = (sec) => {
      const items = getFrontBySec(sec);
      if (!items.length) return null;
      return items[state.frontTick % items.length];
    };
    const isFreshTag = (art) => (art && freshSet.has(art.id) ? ' · 新' : '');
    const maxCycle = Math.max(1, ...SECTIONS.map((s) => getFrontBySec(s).length));
    const rotates = maxCycle > 1 && state.frontAutoSec > 0;
    const guanlan = pickFront('观澜');
    const poti = pickFront('破题');
    const wenxuan = pickFront('文选');
    const rixin = pickFront('日新');
    const xieying = pickFront('撷英');

    const leadParas = wenxuan ? stripPrompts(stripNotes(wenxuan.paragraphs)).slice(0, 3) : [];
    const firstP = leadParas[0] || '';
    const dropChar = firstP.slice(0, 1);
    const restFirst = firstP.slice(1);

    const renderFrontXieying = (poem) => {
      if (!poem) return '';
      const rawLines = stripNotes(poem.paragraphs || []);
      const isClassicVerse =
        poem.subSection !== '古文名篇' &&
        poem.subSection !== '现代诗' &&
        rawLines.length > 0 &&
        rawLines.length <= 8 &&
        rawLines.every((l) => l.replace(/\*\*|__|==|~~|[，。！？；：、\s]/g, '').length <= 16);

      if (!isClassicVerse || narrow.matches) {
        const previewLines = rawLines.slice(0, 4);
        return `<article class="f-block" data-open="${poem.id}" data-sec="撷英">
          <div class="f-kicker">撷英 ${poem.subSection ? '· ' + esc(poem.subSection) : ''}${isFreshTag(poem)}</div>
          <h2 class="f-title">${storyTitle(poem.title)}</h2>
          ${previewLines.length && rawLines.every((l) => l.replace(/\*\*|__|==|~~/g, '').length <= 24)
            ? previewLines.map((l) => `<div class="f-poem-line">${rich(l)}</div>`).join('')
            : `<p class="f-poem-prose">${esc(poem.summary || rawLines[0] || '').slice(0, 100)}</p>`}
          <div class="f-meta">${esc(poem.author || poem.source || '')}</div>
        </article>`;
      }

      const displayLines = rawLines.slice(0, 8);
      const isLongPoem = displayLines.length > 4;
      return `<article class="f-block f-poem-block" data-open="${poem.id}" data-sec="撷英">
        <div class="f-kicker">撷英 ${poem.subSection ? '· ' + esc(poem.subSection) : ''}${isFreshTag(poem)}</div>
        <div class="f-poem-vertical-wrap">
          <div class="f-poem-vertical ${isLongPoem ? 'is-long-poem' : ''}">
            <div class="f-poem-v-title">${esc(poem.title)}</div>
            ${displayLines.map((l) => `<div class="f-poem-v-line">${rich(l)}</div>`).join('')}
            ${poem.author ? `<div class="f-poem-v-author">${esc(poem.author)}</div>` : ''}
          </div>
        </div>
      </article>`;
    };

    const fadeClass = frontFadingIn ? 'is-fading-in' : '';
    frontFadingIn = false;

    app.innerHTML = `
      <div class="shell">
        ${renderTopbar(todayStr)}
        <main class="page-main">
          <div class="front-board ${fadeClass}" id="front-board">
            <div class="front-col-left">
              ${guanlan ? `<article class="f-block" data-open="${guanlan.id}" data-sec="观澜">
                <div class="f-kicker">观澜 ${guanlan.subSection ? '· ' + esc(guanlan.subSection) : ''}${isFreshTag(guanlan)}</div>
                <h2 class="f-title">${storyTitle(guanlan.title)}</h2>
                <p class="f-excerpt">${esc(guanlan.summary || stripNotes(guanlan.paragraphs)[0] || '').slice(0, 110)}</p>
                <div class="f-meta">${esc(guanlan.source || '')}</div>
              </article>` : ''}
              ${poti ? `<article class="f-block" data-open="${poti.id}" data-sec="破题">
                <div class="f-kicker">破题 ${poti.subSection ? '· ' + esc(poti.subSection) : ''}${isFreshTag(poti)}</div>
                <h2 class="f-title">${storyTitle(poti.title)}</h2>
                <p class="f-excerpt">${esc(poti.summary || stripNotes(poti.paragraphs)[0] || '').slice(0, 100)}</p>
                <div class="f-meta">${esc(poti.source || '')}</div>
              </article>` : ''}
            </div>

            <article class="front-col-center" ${wenxuan ? `data-open="${wenxuan.id}" data-sec="文选"` : ''}>
              ${wenxuan ? narrow.matches ? phoneLead(wenxuan, leadParas) : `
                <h1 class="f-lead-title">${esc(wenxuan.title)}</h1>
                ${firstP ? `<p class="f-lead-p is-first"><span class="drop-cap">${esc(dropChar)}</span>${rich(restFirst)}</p>` : ''}
                ${leadParas.slice(1).map((p) => `<p class="f-lead-p">${rich(p)}</p>`).join('')}
                <div class="f-lead-meta">${esc(wenxuan.source || '')}${wenxuan.date ? ' · ' + esc(wenxuan.date) : ''}</div>
              ` : '<p style="color:var(--ink-faint);text-align:center;">暂无文选主文</p>'}
            </article>

            <div class="front-col-right">
              ${rixin ? `<article class="f-block" data-open="${rixin.id}" data-sec="日新">
                <div class="f-kicker">日新 ${rixin.subSection ? '· ' + esc(rixin.subSection) : ''}${isFreshTag(rixin)}</div>
                <h2 class="f-title">${storyTitle(rixin.title)}</h2>
                <p class="f-excerpt">${esc(rixin.summary || stripNotes(rixin.paragraphs)[0] || '').slice(0, 110)}</p>
                <div class="f-meta">${esc(rixin.source || '')}</div>
              </article>` : ''}
              ${renderFrontXieying(xieying)}
            </div>
          </div>
        </main>

        <footer class="bottombar">
          ${rotates ? '<div class="front-auto-bar" id="front-auto-bar" aria-hidden="true"></div>' : ''}
          <div class="bottom-group front-issue"><span>教室电子报 · 共 ${(store.articles || []).length} 篇${maxCycle > 1 ? ` · 第 ${(state.frontTick % maxCycle) + 1}/${maxCycle} 组` : ''}</span></div>
          <div class="bottom-group">
            <span>字号：</span>
            <button class="b-btn ${state.size === 'sm' ? 'is-active' : ''}" data-size="sm">小</button>
            <button class="b-btn ${state.size === 'md' ? 'is-active' : ''}" data-size="md">中</button>
            <button class="b-btn ${state.size === 'lg' ? 'is-active' : ''}" data-size="lg">大</button>
            ${maxCycle > 1 ? `
              <span>|</span>
              ${rotates && narrow.matches ? '<button type="button" class="b-btn" id="btn-front-pause"></button>' : ''}
              <button class="b-btn" id="btn-front-next" title="立即切换下一组头版精选">换一版</button>
            ` : ''}
          </div>
        </footer>
      </div>`;
    bindCommon(app);

    const boardEl = app.querySelector('#front-board');
    if (narrow.matches) {
      boardEl.prepend(boardEl.querySelector('.front-col-center'));
      boardEl.after(app.querySelector('.front-issue'));
    }
    if (boardEl && boardEl.classList.contains('is-fading-in')) {
      requestAnimationFrame(() => boardEl.classList.remove('is-fading-in'));
    }

    let switching = false;
    const advanceFront = (automatic = false) => {
      if (switching || state.mode !== 'front') return;
      if (document.querySelector('.cms-mask')) return;
      switching = true;
      // 自动换版时保留正在浏览的栏目，手动换版才回到新头条。
      const anchor = automatic && narrow.matches && window.scrollY > 0
        ? [...boardEl.querySelectorAll('[data-sec]')].find(el => el.getBoundingClientRect().bottom > window.innerHeight / 3)
        : null;
      const offset = anchor?.getBoundingClientRect().top;
      if (boardEl) boardEl.classList.add('is-fading-out');
      const t = setTimeout(() => {
        state.frontTick = (state.frontTick + 1) % maxCycle;
        frontFadingIn = true;
        render();
        if (anchor) {
          const next = app.querySelector(`[data-sec="${anchor.dataset.sec}"]`);
          if (next) {
            const rect = next.getBoundingClientRect();
            window.scrollBy(0, rect.top - Math.max(offset, 100 - rect.height));
          }
        }
      }, narrow.matches ? (reducedMotion.matches ? 0 : 140) : 240);
      addViewCleanup(() => clearTimeout(t));
    };

    const btnNext = app.querySelector('#btn-front-next');
    if (btnNext) btnNext.onclick = () => advanceFront();

    if (rotates) {
      const barEl = app.querySelector('#front-auto-bar');
      const pauseBtn = app.querySelector('#btn-front-pause');
      const duration = state.frontAutoSec * 1000;
      let remaining = duration;
      let deadline = 0;
      let timerId = null;
      let isHovered = false;

      const clearTimer = () => {
        if (timerId) { clearTimeout(timerId); timerId = null; }
      };
      const resetBar = (progress = 0) => {
        if (!barEl) return;
        barEl.style.transition = 'none';
        if (pauseBtn) barEl.style.transform = `scaleX(${progress})`;
        else barEl.style.width = '0%';
        void barEl.offsetWidth;
      };
      const startTimer = (resume = false) => {
        clearTimer();
        if (!resume) remaining = duration;
        resetBar(1 - remaining / duration);
        if (isHovered || document.hidden || (pauseBtn && state.phonePaused) || document.querySelector('.cms-mask')) return;
        if (barEl) {
          barEl.style.transition = `${pauseBtn ? 'transform' : 'width'} ${remaining}ms linear`;
          if (pauseBtn) barEl.style.transform = 'scaleX(1)';
          else barEl.style.width = '100%';
        }
        deadline = performance.now() + remaining;
        timerId = setTimeout(() => advanceFront(true), remaining);
      };

      if (pauseBtn) {
        const labelPause = () => {
          const label = state.phonePaused ? '继续' : '暂停';
          const path = state.phonePaused ? 'M6 4l9 6-9 6Z' : 'M7 5v10M13 5v10';
          pauseBtn.innerHTML = `<svg aria-hidden="true" viewBox="0 0 20 20" width="17" height="17">
            <path d="${path}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>
          </svg>${label}`;
          pauseBtn.setAttribute('aria-label', label + '自动换版');
        };
        labelPause();
        pauseBtn.onclick = () => {
          if (switching) return;
          state.phonePaused = !state.phonePaused;
          if (timerId) remaining = Math.max(0, deadline - performance.now());
          labelPause();
          startTimer(true);
        };
      }

      const onInteract = (e) => {
        if (pauseBtn && (state.phonePaused || pauseBtn.contains(e.target))) return;
        startTimer();
      };
      const onPointerEnter = (e) => {
        if (!pauseBtn && e.pointerType === 'mouse') {
          isHovered = true;
          clearTimer();
          resetBar();
        }
      };
      const onPointerLeave = (e) => {
        if (!pauseBtn && e.pointerType === 'mouse') {
          isHovered = false;
          startTimer();
        }
      };
      const onVisChange = () => {
        if (pauseBtn && state.phonePaused) return;
        if (document.hidden) { clearTimer(); resetBar(); }
        else startTimer();
      };

      document.addEventListener('pointerdown', onInteract, { passive: true });
      document.addEventListener('wheel', onInteract, { passive: true });
      document.addEventListener('keydown', onInteract);
      document.addEventListener('visibilitychange', onVisChange);
      if (boardEl) {
        boardEl.addEventListener('pointerenter', onPointerEnter);
        boardEl.addEventListener('pointerleave', onPointerLeave);
      }

      addViewCleanup(() => {
        clearTimer();
        document.removeEventListener('pointerdown', onInteract);
        document.removeEventListener('wheel', onInteract);
        document.removeEventListener('keydown', onInteract);
        document.removeEventListener('visibilitychange', onVisChange);
        if (boardEl) {
          boardEl.removeEventListener('pointerenter', onPointerEnter);
          boardEl.removeEventListener('pointerleave', onPointerLeave);
        }
      });

      const frame = requestAnimationFrame(() => startTimer());
      addViewCleanup(() => cancelAnimationFrame(frame));
    }
    return;
  }

  // 正式教室离线版：在专版/阅读页长时间无人操作（5分钟）后自动返回头版恢复轮换
  if (!IS_DEV && state.frontAutoSec > 0 && !narrow.matches) {
    let idleTimer = null;
    const armIdleReturn = () => {
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        if (state.mode !== 'front' && !document.hidden && !document.querySelector('.cms-mask')) {
          state.mode = 'front';
          state.section = '头版';
          frontFadingIn = true;
          render();
        }
      }, IDLE_RETURN_SEC * 1000);
    };
    const evs = ['pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'];
    evs.forEach((ev) => window.addEventListener(ev, armIdleReturn, { passive: true }));
    addViewCleanup(() => {
      if (idleTimer) clearTimeout(idleTimer);
      evs.forEach((ev) => window.removeEventListener(ev, armIdleReturn));
    });
    armIdleReturn();
  }

  // ==================== 2. 专版目录页（含子分类筛选条） ====================
  if (state.mode === 'dir') {
    const allInSec = getBySec(state.section, '全部');
    const predefined = SUB_MAP[state.section] || [];
    const extraSubs = [...new Set(allInSec.map((a) => a.subSection).filter((x) => x && !predefined.includes(x)))];
    const tabs = ['全部', ...predefined, ...extraSubs];
    const filtered = getBySec(state.section, state.subFilter);

    app.innerHTML = `
      <div class="shell">
        ${renderTopbar(todayStr)}
        <main class="page-main">
          <div class="dir-head">
            <h1 class="dir-title">${state.section}专版</h1>
            <div class="sub-tabs">
              ${tabs.map((t) => {
                const cnt = t === '全部' ? allInSec.length : allInSec.filter((a) => a.subSection === t).length;
                if (narrow.matches && !cnt && t !== '全部') return '';
                return `<button class="sub-tab ${state.subFilter === t ? 'is-active' : ''}" aria-pressed="${state.subFilter === t}" data-sub="${esc(t)}">${esc(t)}${narrow.matches ? `<span>${cnt}</span>` : `（${cnt}）`}</button>`;
              }).join('')}
            </div>
          </div>

          ${filtered.length ? `
            <div class="dir-grid">
              ${filtered.map((a) => {
                const relCount = state.section === '破题' ? getRelatedArticles(a).length : 0;
                return `
                <article class="dir-item" data-open="${a.id}" data-sec="${state.section}">
                  <div class="dir-item-kicker">${esc(a.subSection || state.section)}</div>
                  <h2 class="dir-item-title">${storyTitle(a.title)}</h2>
                  <p class="dir-item-excerpt">${esc(a.summary || stripPrompts(stripNotes(a.paragraphs))[0] || '').slice(0, 120)}</p>
                  <div class="dir-item-meta">${esc(a.source || a.author || '')}${a.date ? ' · ' + esc(a.date) : ''}${relCount ? ` · 关联 ${relCount} 篇文选` : ''}</div>
                </article>`;
              }).join('')}
            </div>
          ` : '<p style="color:var(--ink-faint);padding:32px 0;">该分类下暂无稿件。</p>'}
        </main>
        <footer class="bottombar">
          <div class="bottom-group"><span>${state.section} · ${state.subFilter}（共 ${filtered.length} 篇）</span></div>
          <div class="bottom-group">
            <span>字号：</span>
            <button class="b-btn ${state.size === 'sm' ? 'is-active' : ''}" data-size="sm">小</button>
            <button class="b-btn ${state.size === 'md' ? 'is-active' : ''}" data-size="md">中</button>
            <button class="b-btn ${state.size === 'lg' ? 'is-active' : ''}" data-size="lg">大</button>
          </div>
        </footer>
      </div>`;

    bindCommon(app);
    if (narrow.matches) {
      const tabs = app.querySelector('.sub-tabs');
      const activeTab = tabs.querySelector('.is-active');
      if (activeTab) tabs.scrollLeft = activeTab.offsetLeft - (tabs.clientWidth - activeTab.offsetWidth) / 2;
    }
    app.querySelectorAll('[data-sub]').forEach((b) => (b.onclick = () => { state.subFilter = b.dataset.sub; render(); }));
    return;
  }

  // ==================== 3. 沉浸阅读页 ====================
  const list = getBySec(state.section, state.subFilter);
  const idx = Math.max(0, list.findIndex((a) => a.id === state.activeId));
  const art = list[idx] || getBySec(state.section, '全部')[0];
  const isBroadsheet = Boolean(art && art.broadsheet);
  const isAnnotatedSec = !isBroadsheet && (state.section === '观澜' || state.section === '文选');

  app.innerHTML = `
    <div class="shell">
      ${renderTopbar(todayStr)}
      <main class="page-main" id="reader-main"></main>
      <footer class="bottombar">
        <div class="bottom-group">
          <span>${state.section}${art && art.subSection ? ' · ' + esc(art.subSection) : ''}${list.length > 1 ? ` · 第 ${idx + 1} / ${list.length} 篇` : ''}</span>
        </div>
        <div class="bottom-group">
          <span>字号：</span>
          <button class="b-btn ${state.size === 'sm' ? 'is-active' : ''}" data-size="sm">小</button>
          <button class="b-btn ${state.size === 'md' ? 'is-active' : ''}" data-size="md">中</button>
          <button class="b-btn ${state.size === 'lg' ? 'is-active' : ''}" data-size="lg">大</button>
          ${isAnnotatedSec ? `
            <span>|</span>
            <button class="b-btn ${state.showNotes ? 'is-active' : ''}" id="btn-notes">${state.showNotes ? '本版批注：开' : '本版批注：关'}</button>
            <button class="b-btn" id="btn-ink">${state.ink === 'red' ? '朱红笔' : '蓝黑笔'}</button>
          ` : ''}
        </div>
      </footer>
    </div>`;

  bindCommon(app, art);
  const backDir = app.querySelector('#btn-back-dir');
  if (backDir) backDir.onclick = () => {
    state.mode = 'dir';
    render();
    if (narrow.matches && directoryPosition?.section === state.section && directoryPosition.sub === state.subFilter) {
      window.scrollTo(0, directoryPosition.top);
      app.querySelector(`[data-open="${CSS.escape(directoryPosition.id)}"] .story-link`)?.focus({ preventScroll: true });
    }
  };
  if (isAnnotatedSec) {
    const notes = app.querySelector('#btn-notes');
    const ink = app.querySelector('#btn-ink');
    const updateNotes = () => {
      notes.setAttribute('aria-pressed', String(state.showNotes));
      ink.setAttribute('aria-pressed', String(state.ink === 'blue'));
      if (!narrow.matches) return;
      notes.textContent = state.showNotes ? '隐藏批注' : '显示批注';
      ink.textContent = state.ink === 'red' ? '朱红笔' : '蓝黑笔';
      ink.disabled = !state.showNotes;
    };
    updateNotes();
    notes.onclick = () => {
      state.showNotes = !state.showNotes;
      if (!narrow.matches) return render();
      keepReadingPosition(() => {
        app.querySelector('.dual-annotated').classList.toggle('notes-hidden', !state.showNotes);
        updateNotes();
      });
    };
    ink.onclick = () => {
      state.ink = state.ink === 'red' ? 'blue' : 'red';
      if (!narrow.matches) return render();
      app.querySelector('.dual-annotated').classList.toggle('ink-blue', state.ink === 'blue');
      updateNotes();
    };
  }

  const main = app.querySelector('#reader-main');
  if (!art) { main.innerHTML = '<p style="color:var(--ink-faint);">本栏目暂无稿件。</p>'; return; }

  if (isBroadsheet) {
    renderMobileBroadsheet(main, art, { isFrontTakeover: false });
    return;
  }

  // A. 撷英：全栏目统一横排（左上角无边框切篇 1/N ▾ ‹ › + 居中和谐双栏：左诗文 / 右手记）
  if (state.section === '撷英') {
    const notes = (art.custom_notes || []).filter(Boolean);
    const topSwitcherHtml = list.length > 1
      ? `<div class="poem-top-switcher">
          <button type="button" class="poem-sw-btn" id="title-sw-toggle" aria-expanded="false" aria-controls="title-sw-menu" aria-label="撷英篇目目录，${idx + 1}/${list.length}" title="点击展开撷英篇目目录">
            <span class="poem-sw-count">${idx + 1}/${list.length}</span>
            <span class="title-sw-caret" aria-hidden="true">▾</span>
          </button>
          ${articleSteps()}
        </div>`
      : '';
    const rawPoemLines = art.paragraphs || [];
    const isLongProse =
      art.subSection === '古文名篇' ||
      rawPoemLines.some((l) => String(l || '').replace(/\*\*|__|==|~~/g, '').length > 26);

    main.innerHTML = `
      <div class="poem-shell" id="title-sw-wrap">
        ${topSwitcherHtml}
        ${list.length > 1 ? renderTitleSwitcherMenu(art, list) : ''}
        <div class="poem-spread is-horizontal ${isLongProse ? 'is-prose' : ''}">
          <div class="poem-left-stage">
            <div class="poem-horizontal">
              <h1 class="poem-h-title">${esc(art.title)}</h1>
              ${art.author ? `<div class="poem-h-author">${esc(art.author)}</div>` : ''}
              <div class="poem-h-body">
                ${rawPoemLines.map((l) => String(l || '').trim() === ''
                  ? '<div class="poem-h-gap" aria-hidden="true"></div>'
                  : `<p class="poem-h-line">${rich(l)}</p>`).join('')}
              </div>
            </div>
          </div>
          <div class="poem-right-note">
            <div class="poem-note-label">手记 ${art.subSection ? '· ' + esc(art.subSection) : ''}</div>
            <div class="poem-note-body">${notes.length ? notes.map((n) => `<p>${rich(n)}</p>`).join('') : '<p style="color:var(--ink-faint);">暂无手记</p>'}</div>
          </div>
        </div>
      </div>`;
    bindTitleSwitcher(main, list, idx);
    bindJumpLinks(main);
    return;
  }

  // 通用报纸头（标题即切篇入口 + 无边框报纸宋体出处右，目录原地纯文字展开）
  const titleBlockHtml = list.length > 1
    ? `<div class="title-sw-row">
        <h1 class="reader-heading"><button type="button" class="reader-h1-btn" id="title-sw-toggle" aria-expanded="false" aria-controls="title-sw-menu" title="点击标题切换本栏目篇目">
          <span class="reader-h1-text">${headline(art.title)}</span>
          <span class="title-sw-pill">${narrow.matches ? '篇目 ' : ''}${idx + 1}/${list.length} <span class="title-sw-caret" aria-hidden="true">▾</span></span>
        </button></h1>
        ${articleSteps()}
      </div>`
    : `<h1 class="reader-h1">${headline(art.title)}</h1>`;

  const headHtml = `
    <div class="title-sw-wrap" id="title-sw-wrap">
      <div class="reader-head">
        ${titleBlockHtml}
        ${art.source || art.author || art.date ? `<div class="reader-meta-right">${art.source ? `<strong>转载 / 出处：</strong>${esc(art.source)}` : ''}${art.author && !String(art.source).includes(art.author) ? ` · ${esc(art.author)}` : ''}${art.date ? ` · ${esc(art.date)}` : ''}</div>` : ''}
      </div>
      ${list.length > 1 ? renderTitleSwitcherMenu(art, list) : ''}
    </div>`;

  // B. 观澜 & 文选：正文与旁批轨彻底解耦 + 任意行自由落笔与拖拽
  if (isAnnotatedSec) {
    if (!IS_DEV) document.body.classList.add('is-official-body');
    const { prompts: promptRawParas, body: bodyRawParas } =
      state.section === '文选'
        ? splitPromptParas(art.paragraphs)
        : { prompts: [], body: art.paragraphs || [] };
    const items = parseAnnotated(bodyRawParas);
    if (!Array.isArray(art.freeNotes)) art.freeNotes = [];
    if (!art.noteOffsets || typeof art.noteOffsets !== 'object') art.noteOffsets = {};

    const total = items.reduce((s, x) => s + x.text.length + 30, 0);
    let acc = 0, split = Math.ceil(items.length / 2);
    for (let i = 0; i < items.length; i++) {
      acc += items[i].text.length + 30;
      if (acc >= total / 2) { split = Math.max(1, Math.min(items.length - 1, i + 1)); break; }
    }
    const leftItems = items.length > 1 ? items.slice(0, split) : items;
    const rightItems = items.length > 1 ? items.slice(split) : [];
    const svg = '<svg class="margin-svg" viewBox="0 0 60 10" fill="none"><path d="M2 7 C 18 2, 42 9, 58 4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>';

    const buildTrackNotes = (colItems, offset, side) => {
      const notes = [];
      colItems.forEach((it, localIdx) => {
        const gIdx = offset + localIdx;
        it.notes.forEach((txt, nIdx) => {
          const key = 'p' + gIdx + '-n' + nIdx;
          notes.push({
            kind: 'para', key, pIdx: gIdx, nIdx, localIdx, side, text: txt,
            yRatio: typeof art.noteOffsets[key] === 'number' ? art.noteOffsets[key] : null
          });
        });
      });
      art.freeNotes.filter((fn) => fn.side === side).forEach((fn) => {
        notes.push({
          kind: 'free', id: fn.id, side, text: fn.text,
          yRatio: typeof fn.yRatio === 'number' ? fn.yRatio : 0
        });
      });
      return notes;
    };

    const leftNotes = buildTrackNotes(leftItems, 0, 'left');
    const rightNotes = buildTrackNotes(rightItems, leftItems.length, 'right');
    const hasAnyNotes = leftNotes.length > 0 || rightNotes.length > 0;
    if (narrow.matches && !hasAnyNotes) {
      app.querySelector('#btn-notes').hidden = true;
      app.querySelector('#btn-ink').hidden = true;
    }
    const hideM = !state.showNotes || (!IS_DEV && !hasAnyNotes);
    const promptHtml = renderPromptBox(promptRawParas, hideM, art);

    const renderNoteCards = (notes) => notes.map((n) => `
      <div class="margin-note-card"
        data-kind="${n.kind}"
        data-key="${esc(n.key || '')}"
        data-id="${esc(n.id || '')}"
        data-p="${n.pIdx ?? ''}"
        data-n="${n.nIdx ?? ''}"
        data-local="${n.localIdx ?? ''}"
        data-side="${n.side}"
        data-yratio="${n.yRatio !== null ? n.yRatio : ''}"
        title="${IS_DEV ? '按住上下拖动可对齐任意行；双击编辑或删除' : ''}"
      >${richNote(n.text)}${svg}</div>`).join('');

    const renderHalf = (colItems, offset, notes, side) => {
      const flowHtml = `<div class="text-flow" data-flow="${side}">${colItems.map((it, li) => {
        const inlineNotesHtml = it.notes.length
          ? `<div class="mobile-inline-notes">${it.notes.map((txt) => `<div class="mobile-inline-note">${richNote(txt)}</div>`).join('')}</div>`
          : '';
        return `<div class="text-para" data-p="${offset + li}" data-local="${li}">${rich(it.text)}</div>${inlineNotesHtml}`;
      }).join('')}</div>`;
      const trackHtml = `<div class="margin-track" data-track="${side}" title="${IS_DEV ? '点击任意行高度即可在此处落笔写旁批' : ''}">
        ${IS_DEV ? '<div class="margin-ghost-line"><span class="margin-ghost-tag">+ 在此行落笔</span></div>' : ''}
        ${renderNoteCards(notes)}
      </div>`;
      return `<div class="dual-half dual-half-${side}">${side === 'left' ? trackHtml + flowHtml : flowHtml + trackHtml}</div>`;
    };

    main.innerHTML = headHtml + promptHtml + `
      <div class="dual-annotated ${hideM ? 'notes-hidden' : ''} ${state.ink === 'blue' ? 'ink-blue' : ''}">
        ${renderHalf(leftItems, 0, leftNotes, 'left')}
        ${renderHalf(rightItems, leftItems.length, rightNotes, 'right')}
      </div>`;
    bindTitleSwitcher(main, list, idx);
    bindJumpLinks(main);

    // 核心：根据正文真实行高定位旁批 + 自动防重叠避让（绝不撑开正文；窄屏切换内联旁批时跳过）
    const layoutTrack = (side) => {
      if (window.innerWidth <= 960) return;
      const flow = main.querySelector(`[data-flow="${side}"]`);
      const track = main.querySelector(`[data-track="${side}"]`);
      if (!flow || !track) return;
      const flowH = Math.max(flow.scrollHeight, 260);
      const cards = [...track.querySelectorAll('.margin-note-card')];
      const positioned = cards.map((el) => {
        const yr = el.dataset.yratio;
        let desired = 0;
        if (yr !== '') {
          desired = parseFloat(yr) * flowH;
        } else {
          const para = flow.querySelector(`[data-local="${el.dataset.local}"]`);
          desired = para ? para.offsetTop : 0;
        }
        return { el, desired: Math.max(0, desired) };
      }).sort((a, b) => a.desired - b.desired);

      let lastBottom = -10;
      for (const item of positioned) {
        const top = Math.max(item.desired, lastBottom + 10);
        item.el.style.top = top + 'px';
        lastBottom = top + item.el.offsetHeight;
      }
      track.style.minHeight = Math.max(flowH, lastBottom + 36) + 'px';
    };

    const layoutAll = () => { layoutTrack('left'); layoutTrack('right'); };
    requestAnimationFrame(layoutAll);
    window.onresize = layoutAll;

    // 点击旁批联动高亮对应段落
    main.querySelectorAll('.margin-note-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (card.dataset.justDragged === '1') { card.dataset.justDragged = ''; return; }
        e.stopPropagation();
        const p = card.dataset.p;
        main.querySelectorAll('.is-hi').forEach((x) => x.classList.remove('is-hi'));
        card.classList.add('is-hi');
        if (p !== '') {
          const para = main.querySelector(`.text-para[data-p="${p}"]`);
          if (para) para.classList.add('is-hi');
        }
      });
    });

    if (IS_DEV) {
      // 1. 旁批轨任意高度悬停显示落笔虚线 + 点击即在该行落笔
      main.querySelectorAll('.margin-track').forEach((track) => {
        const side = track.dataset.track;
        const flow = main.querySelector(`[data-flow="${side}"]`);
        const ghost = track.querySelector('.margin-ghost-line');

        track.addEventListener('mousemove', (e) => {
          if (e.target.closest('.margin-note-card')) { if (ghost) ghost.style.display = 'none'; return; }
          const rect = track.getBoundingClientRect();
          const y = Math.max(4, e.clientY - rect.top);
          if (ghost) { ghost.style.display = 'block'; ghost.style.top = y + 'px'; }
        });
        track.addEventListener('mouseleave', () => { if (ghost) ghost.style.display = 'none'; });

        track.addEventListener('click', async (e) => {
          if (e.target.closest('.margin-note-card')) return;
          const rect = track.getBoundingClientRect();
          const y = Math.max(0, e.clientY - rect.top);
          const flowH = Math.max(flow ? flow.scrollHeight : 300, 260);
          openNoteModal({
            title: '在此行落笔写旁批',
            initialValue: '',
            canDelete: false,
            onSave: async (txt) => {
              if (!txt) return;
              art.freeNotes.push({
                id: 'fn-' + Date.now(),
                side,
                yRatio: Number((y / flowH).toFixed(4)),
                text: txt
              });
              await saveToDisk();
              render();
            }
          });
        });
      });

      // 2. 按住任意旁批上下自由拖拽对齐 + 双击编辑/删除
      main.querySelectorAll('.margin-note-card').forEach((card) => {
        card.addEventListener('mousedown', (e) => {
          if (e.button !== 0) return;
          const side = card.dataset.side;
          const track = main.querySelector(`[data-track="${side}"]`);
          const flow = main.querySelector(`[data-flow="${side}"]`);
          const startY = e.clientY;
          const origTop = parseFloat(card.style.top) || 0;
          let moved = false;

          const onMove = (ev) => {
            const dy = ev.clientY - startY;
            if (Math.abs(dy) > 4) { moved = true; card.classList.add('is-dragging'); }
            if (moved) card.style.top = Math.max(0, origTop + dy) + 'px';
          };
          const onUp = async () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            card.classList.remove('is-dragging');
            if (!moved) return;
            card.dataset.justDragged = '1';
            const finalTop = parseFloat(card.style.top) || 0;
            const flowH = Math.max(flow ? flow.scrollHeight : 300, 260);
            const ratio = Number((finalTop / flowH).toFixed(4));
            card.dataset.yratio = String(ratio);
            if (card.dataset.kind === 'free') {
              const fn = art.freeNotes.find((x) => x.id === card.dataset.id);
              if (fn) fn.yRatio = ratio;
            } else {
              art.noteOffsets[card.dataset.key] = ratio;
            }
            layoutTrack(side);
            await saveToDisk();
          };
          window.addEventListener('mousemove', onMove);
          window.addEventListener('mouseup', onUp);
        });

        card.addEventListener('dblclick', (e) => {
          e.stopPropagation();
          if (card.dataset.kind === 'free') {
            const idx = art.freeNotes.findIndex((x) => x.id === card.dataset.id);
            if (idx < 0) return;
            openNoteModal({
              title: '编辑自由旁批',
              initialValue: art.freeNotes[idx].text,
              canDelete: true,
              onSave: async (next) => {
                if (!next) art.freeNotes.splice(idx, 1);
                else art.freeNotes[idx].text = next;
                await saveToDisk();
                render();
              },
              onDelete: async () => {
                art.freeNotes.splice(idx, 1);
                await saveToDisk();
                render();
              }
            });
          } else {
            const pi = Number(card.dataset.p), ni = Number(card.dataset.n);
            openNoteModal({
              title: '编辑段落旁批',
              initialValue: items[pi].notes[ni],
              canDelete: true,
              onSave: async (next) => {
                if (!next) items[pi].notes.splice(ni, 1);
                else items[pi].notes[ni] = next;
                art.paragraphs = [...promptRawParas, ...rebuildParas(items)];
                await saveToDisk();
                render();
              },
              onDelete: async () => {
                items[pi].notes.splice(ni, 1);
                art.paragraphs = [...promptRawParas, ...rebuildParas(items)];
                await saveToDisk();
                render();
              }
            });
          }
        });
      });
    }
    return;
  }

  // C. 破题：按来源分类 + 左侧纯文墨可展开索引 + 右侧单页顺序连读（无边框、无主题下拉）
  if (state.section === '破题') {
    const rawPotiList = list.length ? list : [art];
    const sourceOrder = SUB_MAP['破题'] || [];
    const extraSources = [...new Set(rawPotiList.map((a) => a.subSection || '其他来源').filter((s) => !sourceOrder.includes(s)))];
    const allSources = [...sourceOrder, ...extraSources];

    const groups = [];
    const potiList = [];
    for (const src of allSources) {
      const itemsInSrc = rawPotiList.filter((a) => (a.subSection || '其他来源') === src);
      if (!itemsInSrc.length) continue;
      const startIndex = potiList.length;
      itemsInSrc.forEach((it) => potiList.push(it));
      groups.push({
        source: src,
        items: itemsInSrc.map((item, offset) => ({ item, idx: startIndex + offset })),
      });
    }

    let currentIdx = Math.max(0, potiList.findIndex((a) => a.id === art.id));
    const activeSource = (potiList[currentIdx] && potiList[currentIdx].subSection) || (groups[0] && groups[0].source) || '';

    const formatPotiSourceLabel = (item) => {
      const raw = String(item.source || '').trim();
      if (!raw || /自拟思辨命题/.test(raw)) return item.title || item.subSection || '';
      const cleaned = raw
        .replace(/（[^）]*(?:解析|参考|学字小记|素材)[^）]*）/g, '')
        .replace(/\s*·\s*个人整理素材库/g, '')
        .replace(/普通高等学校招生全国统一考试(?:语文)?/g, '')
        .replace(/新高考适应性演练/g, '')
        .replace(/语文作文(?:真)?题|作文(?:真)?题/g, '')
        .replace(/高三年级|高三/g, '')
        .replace(/第([一二三四])次联考/g, '$1联')
        .replace(/(\d{4})年\d{1,2}月/g, '$1')
        .replace(/(\d{4})年(?=新课标|全国|高考)/g, '$1')
        .replace(/\d{1,2}月(?=\S*联考)/g, '')
        .replace(/卷）/g, '）')
        .trim();
      return cleaned || extractExamFromArt(item) || item.title || '';
    };

    const indexHtml = `
      <aside class="poti-index" id="poti-index" aria-label="按来源索引">
        <button type="button" class="poti-index-head" id="poti-index-toggle" aria-expanded="${!narrow.matches}" aria-controls="poti-groups">
          <span>按来源索引${narrow.matches ? '' : ` · 共 ${potiList.length} 题`}</span>
          ${narrow.matches ? '<span class="poti-current"></span>' : ''}
          <span class="poti-index-caret" aria-hidden="true">▾</span>
        </button>
        <nav class="poti-index-groups" id="poti-groups" aria-label="题目来源">
          ${groups.map((g) => {
            const isOpen = g.source === activeSource || groups.length === 1;
            return `
              <div class="poti-idx-group ${isOpen ? 'is-open' : ''}" data-idx-group="${esc(g.source)}">
                <button type="button" class="poti-idx-group-btn" data-toggle-group="${esc(g.source)}" aria-expanded="${isOpen}">
                  <span class="poti-idx-group-name">${esc(g.source)}</span>
                  <span class="poti-idx-group-count">${g.items.length}</span>
                </button>
                <div class="poti-idx-list" ${isOpen ? '' : 'hidden'}>
                  ${g.items.map(({ item, idx: itemIdx }) => `
                    <button type="button" class="poti-idx-item ${itemIdx === currentIdx ? 'is-active' : ''}" data-poti-jump="${itemIdx}" title="${esc(item.title)}">
                      <span class="poti-idx-num">${String(itemIdx + 1).padStart(2, '0')}</span>
                      <span class="poti-idx-title">${esc(formatPotiSourceLabel(item))}</span>
                    </button>
                  `).join('')}
                </div>
              </div>`;
          }).join('')}
        </nav>
      </aside>`;

    const renderEntry = (item, i) => {
      const paras = stripNotes(item.paragraphs || []);
      const leftParas = paras.length > 1 ? [paras[0]] : paras;
      const rightParas = paras.length > 1 ? paras.slice(1) : [];
      const examLabel = extractExamFromArt(item) || item.subSection || '';
      const cleanLeft = leftParas.map((p) => String(p || '').replace(PROMPT_RE, '').trim()).filter(Boolean);
      const cleanRight = rightParas.map((p) => String(p || '').replace(ANALYSIS_RE, '').trim()).filter(Boolean);
      const metaText = [
        item.source ? `<strong>转载 / 出处：</strong>${esc(item.source)}` : '',
        item.author && !String(item.source).includes(item.author) ? esc(item.author) : '',
        item.date ? esc(item.date) : '',
      ].filter(Boolean).join(' · ');

      const related = getRelatedArticles(item);
      const relatedHtml = related.length
        ? `<div class="poti-refs" aria-label="同题文选">
            <span class="poti-refs-label">同题文选</span>
            <div class="poti-refs-list">
              ${related.map((r) => `<button type="button" class="poti-ref-link" data-jump-id="${esc(r.id)}" data-jump-sec="${esc(r.section || '文选')}" title="跳转至文选阅读《${esc(r.title)}》">《${esc(r.title)}》${r.author ? `<span class="poti-ref-author"> · ${esc(r.author)}</span>` : ''}<span class="poti-ref-arrow" aria-hidden="true"> ↗</span></button>`).join('')}
            </div>
          </div>`
        : '';

      return `
        <article class="poti-entry" data-poti-id="${esc(item.id)}" data-poti-idx="${i}" data-poti-source="${esc(item.subSection || '其他来源')}" id="poti-item-${i}">
          <div class="poti-entry-head">
            <div class="poti-entry-title-wrap">
              <span class="poti-entry-num">${String(i + 1).padStart(2, '0')}</span>
              <h2 class="poti-entry-title">${headline(item.title)}</h2>
            </div>
            ${metaText ? `<div class="poti-entry-meta">${metaText}</div>` : ''}
          </div>
          ${cleanRight.length
            ? `<div class="poti-dual">
                <div class="poti-pane">
                  <div class="poti-pane-head">原题${examLabel ? ` · ${esc(examLabel)}` : ''}</div>
                  ${cleanLeft.map((p) => `<p>${rich(p)}</p>`).join('')}
                </div>
                <div class="poti-pane">
                  <div class="poti-pane-head">审题解析</div>
                  ${cleanRight.map((p) => `<p>${rich(p)}</p>`).join('')}
                </div>
              </div>`
            : `<div class="poti-pane">
                <div class="poti-pane-head">原题${examLabel ? ` · ${esc(examLabel)}` : ''}</div>
                ${cleanLeft.map((p) => `<p>${rich(p)}</p>`).join('')}
              </div>`}
          ${relatedHtml}
        </article>`;
    };

    const feedHtml = `
      <div class="poti-feed">
        ${groups.map((g) => `
          <section class="poti-source-section" data-source-sec="${esc(g.source)}">
            <div class="poti-source-heading">
              <h2 class="poti-source-name">${esc(g.source)}</h2>
              <span class="poti-source-count">共 ${g.items.length} 题</span>
            </div>
            ${g.items.map(({ item, idx: itemIdx }) => renderEntry(item, itemIdx)).join('')}
          </section>
        `).join('')}
      </div>`;

    main.innerHTML = `<div class="poti-layout">${indexHtml}${feedHtml}</div>`;
    bindJumpLinks(main);

    const entries = Array.from(main.querySelectorAll('.poti-entry'));
    const idxItems = Array.from(main.querySelectorAll('.poti-idx-item'));
    const idxGroups = Array.from(main.querySelectorAll('.poti-idx-group'));
    const bottomLeftSpan = app.querySelector('.bottombar .bottom-group span');
    const currentLabel = main.querySelector('.poti-current');
    const btnEditTop = app.querySelector('#btn-edit-top');

    const setGroupOpen = (groupEl, open) => {
      if (!groupEl) return;
      const btn = groupEl.querySelector('.poti-idx-group-btn');
      const listEl = groupEl.querySelector('.poti-idx-list');
      groupEl.classList.toggle('is-open', open);
      if (btn) btn.setAttribute('aria-expanded', String(open));
      if (listEl) listEl.hidden = !open;
    };

    const syncActive = (nextIdx, autoExpand = true) => {
      if (nextIdx < 0 || nextIdx >= potiList.length) return;
      currentIdx = nextIdx;
      const cur = potiList[currentIdx];
      state.activeId = cur.id;
      if (bottomLeftSpan) {
        bottomLeftSpan.textContent = `${state.section}${cur.subSection ? ' · ' + cur.subSection : ''}${potiList.length > 1 ? ` · 第 ${currentIdx + 1} / ${potiList.length} 篇` : ''}`;
      }
      if (btnEditTop) btnEditTop.onclick = () => openEditor(cur);

      const curSrc = cur.subSection || '其他来源';
      if (currentLabel) currentLabel.textContent = `${curSrc} · ${currentIdx + 1}/${potiList.length}`;
      if (autoExpand) {
        const targetGroup = idxGroups.find((g) => g.dataset.idxGroup === curSrc);
        if (targetGroup && !targetGroup.classList.contains('is-open')) {
          setGroupOpen(targetGroup, true);
        }
      }
      idxItems.forEach((btn) => {
        const isAct = Number(btn.dataset.potiJump) === currentIdx;
        btn.classList.toggle('is-active', isAct);
        if (isAct) btn.setAttribute('aria-current', 'true');
        else btn.removeAttribute('aria-current');
      });
    };

    let jumpLockUntil = 0;
    const jumpTo = (targetIdx, smooth = true) => {
      if (narrow.matches) smooth = false;
      const clamped = (targetIdx + potiList.length) % potiList.length;
      syncActive(clamped, true);
      jumpLockUntil = Date.now() + (smooth ? 550 : 100);
      const targetEl = entries[clamped];
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
      }
    };

    idxGroups.forEach((groupEl) => {
      const toggleBtn = groupEl.querySelector('.poti-idx-group-btn');
      if (!toggleBtn) return;
      toggleBtn.addEventListener('click', () => {
        const nextOpen = !groupEl.classList.contains('is-open');
        setGroupOpen(groupEl, nextOpen);
      });
    });

    const indexAside = main.querySelector('#poti-index');
    const indexToggle = main.querySelector('#poti-index-toggle');
    const setIndexOpen = (open) => {
      indexAside.classList.toggle('is-mobile-open', open);
      indexToggle.setAttribute('aria-expanded', String(open));
      if (open) indexAside.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
    };
    if (narrow.matches) {
      indexToggle.onclick = () => setIndexOpen(!indexAside.classList.contains('is-mobile-open'));
      const dismiss = (e) => {
        if (!indexAside.classList.contains('is-mobile-open')) return;
        if (e.key === 'Escape') {
          setIndexOpen(false);
          indexToggle.focus({ preventScroll: true });
        } else if (!indexAside.contains(e.target)) setIndexOpen(false);
      };
      for (const event of ['pointerdown', 'focusin', 'keydown']) {
        document.addEventListener(event, dismiss);
        addViewCleanup(() => document.removeEventListener(event, dismiss));
      }
    }

    idxItems.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetIdx = Number(btn.dataset.potiJump);
        if (narrow.matches) {
          setIndexOpen(false);
          indexToggle.focus({ preventScroll: true });
        }
        if (!Number.isNaN(targetIdx)) jumpTo(targetIdx, true);
      });
    });

    let scrollTick = false;
    const onScroll = () => {
      if (scrollTick || Date.now() < jumpLockUntil) return;
      scrollTick = true;
      requestAnimationFrame(() => {
        scrollTick = false;
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
          if (entries.length - 1 !== currentIdx) syncActive(entries.length - 1, true);
          return;
        }
        const anchorY = 120;
        if (narrow.matches) {
          const current = entries.findIndex((el) => el.getBoundingClientRect().bottom > anchorY);
          if (current !== -1 && current !== currentIdx) syncActive(current, true);
          return;
        }
        let bestIdx = currentIdx;
        let bestDist = Infinity;
        entries.forEach((el, i) => {
          const top = el.getBoundingClientRect().top;
          const dist = Math.abs(top - anchorY);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = i;
          }
        });
        if (bestIdx !== currentIdx) syncActive(bestIdx, true);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    addViewCleanup(() => window.removeEventListener('scroll', onScroll));

    if (narrow.matches) syncActive(currentIdx);
    if (currentIdx > 0) {
      const frame = requestAnimationFrame(() => jumpTo(currentIdx, false));
      addViewCleanup(() => cancelAnimationFrame(frame));
    }
    return;
  }

  // D. 日新：经典双栏（自动识别名言摘句并以文学楷体加粗排印）
  main.innerHTML = headHtml + `<div class="plain-dual rixin-dual">${stripNotes(art.paragraphs).map((p) => `<p>${richRixin(p, art)}</p>`).join('')}</div>`;
  bindTitleSwitcher(main, list, idx);
}

// 批注收放、字号变化只重排当前页面，保留正在读的段落。
function keepReadingPosition(change) {
  const line = document.querySelector('.topbar').getBoundingClientRect().bottom + 72;
  const anchor = [...document.querySelectorAll(
    '.text-para, .essay-prompt-p, .poem-h-line, .poem-note-body p, .plain-dual p, .poti-pane p, [data-open]'
  )].find((el) => el.getBoundingClientRect().bottom > line);
  const before = anchor?.getBoundingClientRect().top;
  const atStart = window.scrollY === 0;
  change();
  if (!atStart && anchor) {
    const offset = Math.min(before, line);
    window.scrollBy(0, anchor.getBoundingClientRect().top - offset);
  }
}

function bindCommon(app, currentArt = null) {
  app.querySelector('[data-nav].is-active')?.setAttribute('aria-current', 'page');
  app.querySelectorAll('[data-nav]').forEach((b) => (b.onclick = () => {
    directoryPosition = null;
    const target = b.dataset.nav;
    if (target === 'front') { state.forceNormalFront = false; state.mode = 'front'; state.section = '头版'; }
    else if (target === 'special') {
      const sp = getSpecialBroadsheet();
      if (!sp) return;
      state.mode = 'read';
      state.section = sp.section || '文选';
      state.subFilter = '全部';
      state.activeId = sp.id;
    }
    else { state.mode = 'dir'; state.section = target; state.subFilter = '全部'; }
    render();
  }));
  app.querySelectorAll('[data-open]').forEach((el) => (el.onclick = () => {
    if (narrow.matches && state.mode === 'dir') {
      directoryPosition = { section: state.section, sub: state.subFilter, id: el.dataset.open, top: window.scrollY };
    }
    if (state.mode === 'front') state.subFilter = '全部';
    state.mode = 'read';
    state.section = el.dataset.sec;
    state.activeId = el.dataset.open;
    render();
  }));
  const sizes = app.querySelectorAll('[data-size]');
  const updateSizes = () => sizes.forEach((btn) => {
    const active = state.size === btn.dataset.size;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
    btn.setAttribute('aria-label', btn.textContent + '字号');
  });
  updateSizes();
  sizes.forEach((b) => (b.onclick = () => {
    if (state.size === b.dataset.size) return;
    const previous = state.size;
    state.size = b.dataset.size;
    if (!narrow.matches) return render();
    keepReadingPosition(() => {
      document.body.classList.replace('size-' + previous, 'size-' + state.size);
      updateSizes();
    });
  }));
  const btnEdit = app.querySelector('#btn-edit-top');
  if (btnEdit) btnEdit.onclick = () => openEditor(state.mode === 'read' ? currentArt : null);

  const btnNewPage = app.querySelector('#btn-new-page');
  if (btnNewPage) btnNewPage.onclick = () => openEditor(null);
  const btnExport = app.querySelector('#btn-export-offline');
  if (btnExport) {
    btnExport.onclick = async () => {
      btnExport.textContent = '正在打包...';
      try {
        await saveToDisk();
        const r = await fetch('/api/export-offline', { method: 'POST' });
        const j = await r.json();
        if (j.ok) {
          const freshHint = j.freshCount > 0
            ? `\n本次共检测到 ${j.freshCount} 篇新增/更新稿件，已自动置顶至新站头版优先轮换展示。`
            : '';
          alert('导出成功！' + freshHint + '\n\n已生成以下 2 个文件：\n' + j.dir + '\\高三电子报.html\n' + j.dir + '\\一键更新.bat\n\n直接把这两个文件拷进 U 盘即可去教室一体机一键更新。');
        } else {
          alert('导出失败：' + (j.error || '未知错误'));
        }
      } finally {
        btnExport.textContent = '导出本期离线报';
      }
    };
  }

}

narrow.addEventListener('change', render);
render();
