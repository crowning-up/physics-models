const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const esc = (s) => String(s ?? "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

function nl2br(s) {
  return esc(s).replace(/\n/g, "<br>");
}

function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("show"), 1800);
}

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ================= 全局状态 ================= */
const state = {
  view: "library",
  lib: { group: "all", q: "", onlyAnim: false },
  modal: { id: null, tab: "model" }
};

let aiContextId = null;
let busy = false;

const Practice = { group: "all", deck: [], current: null };
const Tutor = {
  active: false, model: null, ex: null, stage: "",
  kpIndex: 0, stepIndex: 0, unknown: [], awaitingKp: false
};

/* ================= 视图切换 ================= */
function switchView(name) {
  state.view = name;
  $$(".view").forEach(v => v.classList.toggle("active", v.id === "view-" + name));
  $$(".step").forEach(b => b.classList.toggle("active", b.dataset.view === name));
}

/* ================= 侧栏 ================= */
function groupButtonMarkup(g, count, active) {
  return `<button type="button" class="group-btn${active ? " on" : ""}" data-group="${esc(g.id)}" style="--c:${g.color}">
    <span class="gb-icon">${esc(g.short)}</span>
    <span class="gb-text"><b>${esc(g.name)}</b><small>${esc(g.desc)}</small></span>
    <em>${count}</em>
  </button>`;
}

function renderSidebar() {
  const box = $("#group-list");
  const allActive = state.lib.group === "all";
  box.innerHTML = groupButtonMarkup({
    id: "all", name: "全部模型", short: "全", desc: "所有板块的模型", color: "#C8372D"
  }, MODELS.length, allActive) + GROUPS.map(g =>
    groupButtonMarkup(g, MODELS.filter(m => m.group === g.id).length, state.lib.group === g.id)
  ).join("");

  const featured = ["overall", "fluid", "conveyor", "board", "spring", "magnetic", "singlerod", "projectile", "boat", "bullet", "arc"];
  $("#side-featured").innerHTML = featured.map(id => {
    const m = MODEL_BY_ID[id];
    if (!m) return "";
    return `<button type="button" class="mini-item" data-model-jump="${m.id}">
      <b>${esc(m.name)}</b><i>${esc(m.groupName)} · ${m.knowledge.length} 个知识点</i>
    </button>`;
  }).join("");
}

/* ================= 模型库 ================= */
function filterModels() {
  const q = state.lib.q.trim().toLowerCase();
  const terms = q ? q.split(/\s+/) : [];
  return MODELS.filter(m => {
    if (state.lib.group !== "all" && m.group !== state.lib.group) return false;
    if (state.lib.onlyAnim && !m.anim) return false;
    if (!terms.length) return true;
    const hay = [
      m.name, m.en, m.one, m.desc, m.groupName,
      m.keywords.join(" "),
      m.knowledge.map(k => k.name + " " + k.desc).join(" "),
      m.methodSteps.map(s => s.title + " " + s.desc).join(" "),
      m.example.q
    ].join(" ").toLowerCase();
    return terms.every(t => hay.includes(t));
  });
}

function modelCardMarkup(m) {
  return `<article class="model-card" role="button" tabindex="0" data-model-jump="${m.id}" style="--c:${m.groupColor}">
    <div class="mc-top">
      <span class="mc-badge">${esc(m.groupShort)}</span>
      <span class="mc-group">${esc(m.groupName)}</span>
      ${m.anim ? `<span class="mc-anim">动图</span>` : ""}
    </div>
    <h3 class="mc-name">${esc(m.name)}</h3>
    <p class="mc-one">${esc(m.one)}</p>
    <div class="mc-tags">${m.keywords.slice(0, 3).map(k => `<span>${esc(k)}</span>`).join("")}</div>
    <div class="mc-foot">
      <span>${m.knowledge.length} 个知识点</span>
      <span>${esc(m.example.type)}题</span>
      <span class="mc-open">打开 →</span>
    </div>
  </article>`;
}

function renderLibrary() {
  const list = filterModels();
  const isFiltered = state.lib.group !== "all" || !!state.lib.q.trim() || state.lib.onlyAnim;
  const animated = MODELS.filter(m => m.anim).length;
  const summary = `<div class="lib-summary">
    <div class="lib-stats">
      <span><b>${MODELS.length}</b> 个模型</span>
      <span><b>${animated}</b> 个动图</span>
      <span><b>${MODELS.length}</b> 道例题</span>
      <span><b>${GROUPS.length}</b> 个板块</span>
    </div>
    <span class="lib-current">${isFiltered ? `当前显示 <b>${list.length}</b> 个` : "全部模型"}</span>
    ${isFiltered ? `<button type="button" class="lib-clear" data-clear-filters>清除筛选</button>` : ""}
  </div>`;

  if (!list.length) {
    $("#library-root").innerHTML = summary + `<div class="lib-empty">
      <b>没有找到匹配的模型</b>
      <p>换个关键词试试，或者清除筛选，看看全部模型。</p>
      <button type="button" class="btn ghost small" data-clear-filters>清除筛选</button>
    </div>`;
    return;
  }

  const groups = state.lib.group === "all" ? GROUPS : [GROUP_BY_ID[state.lib.group]].filter(Boolean);
  const sections = groups.map(g => {
    const items = list.filter(m => m.group === g.id);
    if (!items.length) return "";
    return `<section class="group-section" style="--c:${g.color}">
      <header class="group-head">
        <span class="gh-icon">${esc(g.short)}</span>
        <h3>${esc(g.name)}</h3>
        <span class="gh-count">${items.length}</span>
        <p>${esc(g.desc)}</p>
      </header>
      <div class="model-grid">${items.map(modelCardMarkup).join("")}</div>
    </section>`;
  }).join("");

  $("#library-root").innerHTML = summary + sections;
}

/* ================= 模型详情 ================= */
function figureHtml(m) {
  const isAnim = !!m.anim && typeof Anim !== "undefined";
  const body = isAnim
    ? Anim.render(m.anim)
    : `<img class="model-img" src="img/figures/${esc(m.id)}.svg" alt="${esc(m.name)}示意图" loading="lazy">`;
  return `<figure class="model-figure">
    <div class="mf-head">
      <span class="mf-tag">${isAnim ? "动图演示" : "模型示意图"}</span>
      <span class="mf-title">${esc(m.name)}</span>
      ${isAnim ? `<button type="button" class="mf-replay" data-anim-replay="${m.anim}">↻ 重播</button>` : ""}
    </div>
    <div class="mf-anim">${body}</div>
  </figure>`;
}

function renderModelTab() {
  const m = MODEL_BY_ID[state.modal.id];
  if (!m) return;
  $$("#tabs .tab").forEach(t => t.classList.toggle("active", t.dataset.tab === state.modal.tab));
  const body = $("#tab-body");
  body.scrollTop = 0;

  if (state.modal.tab === "model") {
    body.innerHTML = `
      ${figureHtml(m)}
      <p class="model-desc">${esc(m.desc)}</p>
      <h4>识别信号</h4>
      <div class="signal-list">${m.signals.map(s => `<span class="signal-chip">${esc(s)}</span>`).join("")}</div>
      <h4>分析步骤</h4>
      <ol class="method-steps">
        ${m.methodSteps.map(s => `<li><b>${esc(s.title)}</b><p>${esc(s.desc)}</p></li>`).join("")}
      </ol>
      <h4>关键公式</h4>
      <div class="formula-grid">
        ${m.formulas.map(f => `<div class="formula-card"><code>${esc(f[0])}</code><span>${esc(f[1])}</span></div>`).join("")}
      </div>`;
    return;
  }

  if (state.modal.tab === "kps") {
    body.innerHTML = `<p class="tab-lead">这个模型主要靠下面 ${m.knowledge.length} 个知识点。点开例题时，AI 会逐个和你确认。</p>
      <div class="model-kp-list">${m.knowledge.map((k, i) => `<div class="model-kp">
        <span class="kp-num">${i + 1}</span>
        <div><b>${esc(k.name)}</b><p>${esc(k.desc)}</p></div>
      </div>`).join("")}</div>`;
    return;
  }

  if (state.modal.tab === "example") {
    body.innerHTML = `
      ${figureHtml(m)}
      <div class="ex-meta">
        <span class="tag type">${esc(m.example.type)}</span>
        <span class="tag lv">${esc(m.example.level)}</span>
        <span class="ex-kps">用到：${m.knowledge.map(k => esc(k.name)).join(" / ")}</span>
      </div>
      <div class="ex-q">${nl2br(m.example.q)}</div>
      <div class="ex-actions">
        <button type="button" class="btn small ghost" data-ex-toggle>查看答案与解析</button>
        <button type="button" class="btn small primary" data-ex-tutor>AI 一步步带我</button>
      </div>
      <div class="ex-ans" hidden>
        <p><b>答案：</b>${esc(m.example.answer)}</p>
        <p><b>解析：</b>${esc(m.example.analysis)}</p>
      </div>`;
    return;
  }

  if (state.modal.tab === "pitfalls") {
    body.innerHTML = `<p class="tab-lead">这些是这一类题里最常见的错法。做例题前先看一眼，能少走很多弯路。</p>
      <ul class="pitfall-list">${m.pitfalls.map(p => `<li>${esc(p)}</li>`).join("")}</ul>`;
    return;
  }

  if (state.modal.tab === "related") {
    const rel = (m.related || []).map(id => MODEL_BY_ID[id]).filter(Boolean);
    body.innerHTML = rel.length
      ? `<p class="tab-lead">这几个模型和它用的方法或情境有关，可以对照着看。</p>
         <div class="related-grid">${rel.map(r => `<button type="button" class="related-card" data-model-jump="${r.id}" style="--c:${r.groupColor}">
            <span class="rc-badge">${esc(r.groupShort)}</span>
            <span class="rc-main"><b>${esc(r.name)}</b><i>${esc(r.one)}</i></span>
            <span class="rc-arrow">→</span>
          </button>`).join("")}</div>`
      : `<div class="lib-empty"><b>暂无关联模型</b><p>可以先回到模型库，按板块继续看。</p></div>`;
    return;
  }
}

function openModel(id, tab = "model") {
  const m = MODEL_BY_ID[id];
  if (!m) return;
  closeModal("#settings-modal");
  state.modal.id = id;
  state.modal.tab = tab;
  const badge = $("#mh-badge");
  badge.textContent = m.groupShort;
  badge.style.background = m.groupColor + "18";
  badge.style.color = m.groupColor;
  $("#mh-title").textContent = m.name;
  $("#mh-one").textContent = m.one;
  $("#mfoot-hint").textContent = `${m.groupName} · ${m.knowledge.length} 个知识点 · 1 道例题`;
  setAiContext(m);
  renderModelTab();
  openModal("#modal");
}

/* ================= 知识方法 ================= */
function renderMethods() {
  $("#method-list").innerHTML = METHODS.map((med, idx) => {
    const models = (med.models || []).map(id => MODEL_BY_ID[id]).filter(Boolean);
    return `<article class="method-card">
      <div class="mc-head">
        <span class="mc-no">${String(idx + 1).padStart(2, "0")}</span>
        <h3>${esc(med.title)}</h3>
      </div>
      <p class="mc-one">${esc(med.one)}</p>
      <ul class="mc-points">${med.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul>
      <div class="method-models">
        <span>对应模型</span>
        <div>${models.map(m => `<button type="button" class="m-chip" data-model-jump="${m.id}">${esc(m.name)}</button>`).join("")}</div>
      </div>
      <button type="button" class="btn small ghost method-ask" data-method-ask="${esc(med.q)}">问 AI 这个方法</button>
    </article>`;
  }).join("");
}

/* ================= 随机抽题 ================= */
function initPractice() {
  const box = $("#practice-filter");
  const chips = [`<button type="button" class="chip on" data-practice-group="all">全部 ${MODELS.length}</button>`]
    .concat(GROUPS.map(g => `<button type="button" class="chip" data-practice-group="${g.id}" title="${esc(g.name)}">${esc(g.short)} ${MODELS.filter(m => m.group === g.id).length}</button>`));
  box.innerHTML = `<span>范围：</span>${chips.join("")}`;
  $$("#practice-filter .chip").forEach(c => c.classList.toggle("on", c.dataset.practiceGroup === Practice.group));
  $("#practice-count").textContent = MODELS.length;
}

function practiceItems() {
  return MODELS.map(m => ({ model: m })).filter(it => Practice.group === "all" || it.model.group === Practice.group);
}

function drawPractice() {
  const items = practiceItems();
  if (!items.length) return;
  if (!Practice.deck.length) {
    Practice.deck = shuffle(items.slice());
    if (Practice.current && Practice.deck.length > 1) {
      const last = Practice.deck.length - 1;
      if (Practice.deck[last].model.id === Practice.current.model.id) {
        const t = Practice.deck[last]; Practice.deck[last] = Practice.deck[0]; Practice.deck[0] = t;
      }
    }
  }
  Practice.current = Practice.deck.pop();
  exitTutor(true);
  if (Practice.current) setAiContext(Practice.current.model);
  renderPracticeCard();
}

function renderPracticeCard() {
  const empty = $("#practice-empty");
  const card = $("#practice-card");
  const item = Practice.current;
  if (!item) { empty.hidden = false; card.hidden = true; return; }
  const m = item.model;
  empty.hidden = true;
  card.hidden = false;
  card.innerHTML = `<div class="bk-head">
      <span class="tag bk-grp" style="background:${m.groupColor}18;color:${m.groupColor}">${esc(m.groupShort)} ${esc(m.groupName)}</span>
      <span class="tag type">${esc(m.example.type)}</span>
      <span class="tag lv">${esc(m.example.level)}</span>
      <span class="bk-concept">关联模型：${esc(m.name)}</span>
    </div>
    ${figureHtml(m)}
    <div class="ex-q">${nl2br(m.example.q)}</div>
    <div class="ex-kps">用到知识点：${m.knowledge.map(k => esc(k.name)).join(" / ")}</div>
    <div class="ex-actions">
      <button type="button" class="btn small ghost" data-practice-act="answer">查看答案与解析</button>
      <button type="button" class="btn small primary" data-practice-act="tutor">AI 一步步带我</button>
      <button type="button" class="btn small ghost" data-practice-act="model">去模型页</button>
    </div>
    <div class="bk-ans" hidden>
      <p><b>答案：</b>${esc(m.example.answer)}</p>
      <p><b>解析：</b>${esc(m.example.analysis)}</p>
    </div>`;
}

/* ================= 弹窗控制 ================= */
function openModal(sel) {
  const m = $(sel);
  if (!m) return;
  m.classList.add("open");
  m.setAttribute("aria-hidden", "false");
}
function closeModal(sel) {
  const m = $(sel);
  if (!m) return;
  m.classList.remove("open");
  m.setAttribute("aria-hidden", "true");
}

/* ================= AI 小助手 ================= */
const log = () => $("#ai-log");

function openAssistant() {
  document.body.classList.add("ai-open");
}
function closeAssistant() {
  document.body.classList.remove("ai-open");
}

function bubble(role, html) {
  const d = document.createElement("div");
  d.className = "msg " + role;
  d.innerHTML = `<div class="avatar">${role === "ai" ? "AI" : "你"}</div><div class="bubble">${html}</div>`;
  log().appendChild(d);
  log().scrollTop = log().scrollHeight;
  return d;
}

function greet() {
  log().innerHTML = "";
  window.__chatHistory = [];
  bubble("ai", Assistant.md(
    "你好！我是你的**物理模型小助手**。\n" +
    "• 可以问“整体法什么时候能用？”“流体模型怎么分析？”“传送带模型怎么看？”\n" +
    "• 打开一个模型，点「AI 一步步带我」，我会先确认知识点，再带你拆题\n" +
    "• 也可以把判断题、错题直接发给我，我会判对错并纠正"
  ));
}

function setAiContext(m) {
  aiContextId = m ? m.id : null;
  const box = $("#ai-ctx");
  if (!m) { box.hidden = true; box.innerHTML = ""; return; }
  box.hidden = false;
  box.innerHTML = `<span>当前模型</span><b>${esc(m.name)}</b><button type="button" id="ctx-clear" title="取消">✕</button>`;
  $("#ctx-clear").onclick = () => setAiContext(null);
}

async function askAI(q, ctxId) {
  if (busy) return;
  q = (q || "").trim();
  if (!q) return;
  const id = ctxId === undefined ? aiContextId : ctxId;
  openAssistant();
  bubble("user", Assistant.md(q));
  window.__chatHistory = window.__chatHistory || [];
  window.__chatHistory.push({ role: "user", content: q });
  const thinking = bubble("ai", `<span class="typing"><i></i><i></i><i></i></span>`);
  thinking.classList.add("thinking");
  busy = true;
  const cfg = Assistant.getConfig();
  const useRemote = !!cfg.apiKey;
  const t0 = Date.now();
  try {
    const res = await Assistant.ask(q, id);
    const delay = useRemote ? 0 : Math.max(0, 420 - (Date.now() - t0));
    if (delay) await new Promise(r => setTimeout(r, delay));
    thinking.classList.remove("thinking");
    thinking.querySelector(".bubble").innerHTML = Assistant.md(res.text) +
      `<div class="src-line">${res.src === "remote" ? "在线模型回答" : "本地知识库回答"}</div>`;
    window.__chatHistory.push({ role: "assistant", content: res.text });
    if (window.__chatHistory.length > 20) window.__chatHistory = window.__chatHistory.slice(-20);
  } catch (err) {
    thinking.classList.remove("thinking");
    thinking.querySelector(".bubble").innerHTML = "出错了：" + esc(err.message);
  } finally {
    busy = false;
    log().scrollTop = log().scrollHeight;
  }
}

function submitQuestion(q) {
  q = (q || "").trim();
  if (!q) return;
  if (Tutor.active) {
    bubble("user", Assistant.md(q));
    if (isTutorQuestion(q)) { answerTutorQuestion(q); return; }
    if (handleTutorInput(q)) return;
    return;
  }
  askAI(q);
}

/* ================= 苏格拉底式辅导 ================= */
function renderTutorBar() {
  const bar = $("#tutor-bar");
  if (!bar) return;
  if (!Tutor.active) { bar.hidden = true; bar.innerHTML = ""; return; }
  const m = Tutor.model;
  const kps = m.knowledge || [];
  const steps = (Tutor.ex && Tutor.ex.steps) || [];
  let prog = "";
  if (Tutor.stage === "kps") prog = `知识点 ${Math.min(Tutor.kpIndex + 1, kps.length)}/${kps.length}`;
  else if (Tutor.stage === "thinking") prog = "分析思路";
  else if (Tutor.stage === "steps") prog = `解题第 ${Math.min(Tutor.stepIndex + 1, steps.length)}/${steps.length} 步`;
  bar.hidden = false;
  bar.innerHTML = `<span class="tb-tag">辅导 · ${esc(m.name)}</span>
    <span class="tb-progress">${prog}</span>
    <button type="button" data-tutor-exit="1">结束辅导</button>`;
  const btn = bar.querySelector("[data-tutor-exit]");
  if (btn) btn.onclick = () => exitTutor();
}

function exitTutor(silent) {
  if (!Tutor.active) return;
  Tutor.active = false;
  Tutor.awaitingKp = false;
  $$("#ai-log .kp-card [data-kp]").forEach(b => { b.disabled = true; });
  renderTutorBar();
  if (!silent) bubble("ai", Assistant.md("好的，已退出辅导。想继续时，点题目里的「AI 一步步带我」就行。"));
}

function startTutor(modelId) {
  const m = MODEL_BY_ID[modelId];
  if (!m) return;
  if (Tutor.active) exitTutor(true);
  closeModal("#modal");
  $$("#ai-log .kp-card [data-kp]").forEach(b => { b.disabled = true; });
  Tutor.active = true;
  Tutor.model = m;
  Tutor.ex = m.example;
  Tutor.stage = "kps";
  Tutor.kpIndex = 0;
  Tutor.stepIndex = 0;
  Tutor.unknown = [];
  Tutor.awaitingKp = false;
  setAiContext(m);
  openAssistant();
  renderTutorBar();

  const intro = `**难题辅导开始**\n这道题属于【${m.name}】。\n\n**识别信号**：${m.signals.join("；")}\n\n**这道题会用到**：${m.knowledge.map(k => k.name).join("、")}\n\n**这类题的分析顺序**：\n${m.methodSteps.map((s, i) => `${i + 1}. ${s.title}`).join("\n")}\n\n**题目**：\n${m.example.q}\n\n先不急着看答案。过程中如果对某个知识点有疑问，可以直接问我。`;
  bubble("ai", Assistant.md(intro));
  if (m.knowledge.length) askKp();
  else enterThinking();
}

function askKp() {
  const m = Tutor.model;
  const kps = m.knowledge || [];
  if (Tutor.kpIndex >= kps.length) { finishKpCheck(); return; }
  const kp = kps[Tutor.kpIndex];
  Tutor.awaitingKp = true;
  renderTutorBar();
  const html = Assistant.md(`先确认一下这个模型用到的知识点。\n**第 ${Tutor.kpIndex + 1}/${kps.length} 个知识点**：`) +
    `<div class="kp-card"><b>${esc(kp.name)}</b><p>${esc(kp.desc || "")}</p>` +
    `<div class="kp-btns"><button type="button" class="btn small primary" data-kp="know">知道</button>` +
    `<button type="button" class="btn small ghost" data-kp="no">不知道</button></div></div>`;
  bubble("ai", html);
}

function disableLastKpButtons() {
  const cards = $$("#ai-log .kp-card");
  const last = cards[cards.length - 1];
  if (last) last.querySelectorAll("[data-kp]").forEach(b => { b.disabled = true; });
}

function answerKp(known) {
  if (!Tutor.active || Tutor.stage !== "kps" || !Tutor.awaitingKp) return;
  Tutor.awaitingKp = false;
  disableLastKpButtons();
  const m = Tutor.model;
  const kp = (m.knowledge || [])[Tutor.kpIndex];
  if (!kp) return;
  if (known) {
    bubble("ai", Assistant.md("很好，这个知识点你掌握了，我们继续。"));
  } else {
    Tutor.unknown.push(kp.name);
    bubble("ai", Assistant.md(`没关系，我先帮你补一下这个知识点：\n**${kp.name}**：${kp.desc || ""}`));
  }
  Tutor.kpIndex++;
  if (Tutor.kpIndex < (m.knowledge || []).length) askKp();
  else finishKpCheck();
}

function enterThinking() {
  Tutor.stage = "thinking";
  Tutor.awaitingKp = false;
  renderTutorBar();
  bubble("ai", Assistant.md("现在先说说你对这道题的**思路**：你打算从哪里入手？把你的想法写下来，写错也没关系。"));
}

function finishKpCheck() {
  Tutor.awaitingKp = false;
  Tutor.stage = "thinking";
  let msg = "";
  if (!Tutor.unknown.length) {
    msg = "所有知识点你都清楚，那么这道题卡住的就不是知识，而是**思路**。";
  } else {
    msg = `有 ${Tutor.unknown.length} 个知识点还需要巩固：**${Tutor.unknown.join("、")}**。别担心，我们结合题目边做边补。`;
  }
  msg += "\n\n现在先说说你对这道题的**思路**：你打算从哪里入手？把你的想法写下来，写错也没关系。";
  renderTutorBar();
  bubble("ai", Assistant.md(msg));
}

function isTutorQuestion(q) {
  const s = q.trim();
  if (!s) return false;
  if (/[？?]/.test(s)) return true;
  if (/(为什么|为啥|怎么|如何|什么是|是什么|啥意思|区别|联系|原理|能不能|可不可以|是不是|对不对|吗$|呢$)/.test(s)) return true;
  return false;
}

function restateTutorPrompt() {
  if (Tutor.stage === "kps") {
    if (Tutor.awaitingKp) bubble("ai", Assistant.md("—— 回到刚才的知识点：请点「知道」/「不知道」，或直接回复「知道」/「不知道」。"));
  } else if (Tutor.stage === "thinking") {
    bubble("ai", Assistant.md("—— 回到思路：说说你对这道题的思路，你打算从哪里入手？"));
  } else if (Tutor.stage === "steps") {
    const st = (Tutor.ex.steps || [])[Tutor.stepIndex];
    if (st) bubble("ai", Assistant.md(`—— 回到**第 ${Tutor.stepIndex + 1} 步**：${st.hint}\n请回答：为什么要这样做？`));
  }
}

function answerTutorQuestion(q) {
  if (!Tutor.model) return;
  const ans = Assistant.localAnswer(q, Tutor.model.id);
  bubble("ai", Assistant.md(ans));
  restateTutorPrompt();
}

function handleTutorInput(q) {
  if (!Tutor.active) return false;
  if (Tutor.stage === "kps") {
    if (!Tutor.awaitingKp) {
      bubble("ai", Assistant.md("请先点上面的「知道」或「不知道」按钮，或直接回复「知道」/「不知道」。"));
      return true;
    }
    if (/不知道|不会|不懂|不清楚|不记得|忘了/.test(q)) answerKp(false);
    else if (/知道|会|清楚|记得/.test(q)) answerKp(true);
    else bubble("ai", Assistant.md("请点上面的「知道」或「不知道」按钮，或直接回复「知道」/「不知道」。"));
    return true;
  }
  if (Tutor.stage === "thinking") { tutorThinking(q); return true; }
  if (Tutor.stage === "steps") { tutorStepAnswer(q); return true; }
  return false;
}

function tutorThinking(q) {
  const ex = Tutor.ex;
  const s = q.replace(/\s+/g, "");
  let reply = "";
  const err = (ex.errors || []).find(e => e.k.some(k => s.includes(k)));
  if (err) {
    reply = `我看到了你的思路，其中有一个关键问题：\n${err.why}`;
  } else if (/不知道|不会|没思路|不懂|想不出|没想法/.test(s)) {
    reply = "没关系，想不出来很正常。我们把题目拆成几步，我一步步提示你。";
  } else {
    const good = (ex.steps || []).some(st => (st.keys || []).some(k => s.includes(k)));
    reply = good ? "你的方向基本是对的，我们把它变成规范的步骤。" : "我了解了你的想法，我们来看看可以怎样一步一步推进。";
  }
  Tutor.stage = "steps";
  Tutor.stepIndex = 0;
  reply += "\n\n下面我们一步一步来：每一步我先告诉你该做什么，你再想想**为什么要这样做**。";
  renderTutorBar();
  bubble("ai", Assistant.md(reply));
  askStep();
}

function askStep() {
  const steps = Tutor.ex.steps || [];
  if (Tutor.stepIndex >= steps.length) { finishTutor(); return; }
  const st = steps[Tutor.stepIndex];
  renderTutorBar();
  bubble("ai", Assistant.md(`**第 ${Tutor.stepIndex + 1} 步**：${st.hint}\n\n想一想：**为什么要这样做**？把你的理由写下来。`));
}

function tutorStepAnswer(q) {
  const steps = Tutor.ex.steps || [];
  const st = steps[Tutor.stepIndex];
  if (!st) { finishTutor(); return; }
  const s = q.replace(/\s+/g, "");
  if (/不知道|不会|没思路|不懂|想不出/.test(s)) {
    bubble("ai", Assistant.md(`没关系，我直接告诉你正确原因：\n${st.why}`));
    advanceStep();
    return;
  }
  const keys = st.keys || [];
  const hit = !keys.length || keys.some(k => s.includes(k));
  bubble("ai", Assistant.md((hit ? "说得对！" : "还差一点点，正确的原因是：") + `\n${st.why}`));
  advanceStep();
}

function advanceStep() {
  Tutor.stepIndex++;
  const steps = Tutor.ex.steps || [];
  if (Tutor.stepIndex >= steps.length) { finishTutor(); return; }
  const next = steps[Tutor.stepIndex];
  renderTutorBar();
  bubble("ai", Assistant.md(`很好，我们进入下一步。\n**下一步的思路**：${next.hint}\n\n你觉得**为什么要这样做**？`));
}

function finishTutor() {
  const m = Tutor.model;
  const ex = Tutor.ex;
  Tutor.stage = "done";
  Tutor.active = false;
  renderTutorBar();
  const steps = ex.steps || [];
  const review = steps.map((s, i) => `${i + 1}. ${s.hint}`).join("\n");
  bubble("ai", Assistant.md(
    `**解出来了！**\n\n**最终答案**：${ex.answer}\n\n**解析**：${ex.analysis}\n\n**思路回顾**：\n${review}\n\n` +
    `这类题的关键知识点：${m.knowledge.map(k => k.name).join("、")}。\n` +
    "以后遇到同类题，先问自己两句话：① 这是哪个模型？② 第一步该选谁作研究对象 / 列哪个关系？"
  ));
}

/* ================= 设置 ================= */
function updateAiStatus() {
  const cfg = Assistant.getConfig();
  $("#ai-status").textContent = cfg.apiKey
    ? `在线模型 · ${cfg.model || "deepseek-chat"}`
    : "本地知识库 · 模型问答 · 一步步辅导";
}

function openSettings() {
  closeModal("#modal");
  const cfg = Assistant.getConfig();
  $("#cfg-base").value = cfg.baseUrl || "";
  $("#cfg-model").value = cfg.model || "";
  $("#cfg-key").value = cfg.apiKey || "";
  openModal("#settings-modal");
}

/* ================= 事件绑定 ================= */
function bind() {
  // 顶部三个视图
  $$(".step").forEach(btn => btn.addEventListener("click", () => {
    const name = btn.dataset.view;
    if ((name === "methods" || name === "practice") && !Tutor.active) setAiContext(null);
    switchView(name);
    if (name === "library") renderLibrary();
    if (name === "methods") renderMethods();
    if (name === "practice") initPractice();
  }));

  // 左侧分类
  $("#group-list").addEventListener("click", (e) => {
    const b = e.target.closest("[data-group]");
    if (!b) return;
    state.lib.group = b.dataset.group;
    renderSidebar();
    renderLibrary();
    switchView("library");
  });

  // 侧栏高频模型
  $("#side-featured").addEventListener("click", (e) => {
    const b = e.target.closest("[data-model-jump]");
    if (b) openModel(b.dataset.modelJump);
  });

  // 搜索 / 只看动图
  $("#model-search").addEventListener("input", (e) => {
    state.lib.q = e.target.value;
    renderLibrary();
  });
  $("#anim-only").addEventListener("change", (e) => {
    state.lib.onlyAnim = e.target.checked;
    renderLibrary();
  });

  // 模型库里的卡片、清除筛选
  document.addEventListener("click", (e) => {
    const clear = e.target.closest("[data-clear-filters]");
    if (clear) {
      state.lib.group = "all";
      state.lib.q = "";
      state.lib.onlyAnim = false;
      $("#model-search").value = "";
      $("#anim-only").checked = false;
      renderSidebar();
      renderLibrary();
      return;
    }
    const card = e.target.closest("[data-model-jump]");
    if (card) openModel(card.dataset.modelJump);
  });

  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches(".model-card[data-model-jump]")) {
      e.preventDefault();
      openModel(e.target.dataset.modelJump);
    }
  });

  // 弹窗关闭（✕、遮罩）
  document.addEventListener("click", (e) => {
    const closer = e.target.closest("[data-close]");
    if (closer) {
      const modal = closer.closest(".modal");
      if (modal) closeModal("#" + modal.id);
    }
  });

  // Esc 关闭
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if ($("#settings-modal").classList.contains("open")) closeModal("#settings-modal");
    else if ($("#modal").classList.contains("open")) closeModal("#modal");
  });

  // 模型详情 tabs
  $("#tabs").addEventListener("click", (e) => {
    const tab = e.target.closest("[data-tab]");
    if (!tab) return;
    state.modal.tab = tab.dataset.tab;
    renderModelTab();
  });

  // 模型详情底部按钮
  $("#explain-model").onclick = () => {
    const m = MODEL_BY_ID[state.modal.id];
    if (!m) return;
    closeModal("#modal");
    if (Tutor.active) exitTutor(true);
    askAI(`请用模型识别、知识点、分析步骤这几个方面讲解「${m.name}」这个模型。`, m.id);
  };
  $("#open-example").onclick = () => {
    if (!state.modal.id) return;
    state.modal.tab = "example";
    renderModelTab();
  };

  // 例题：显示/隐藏答案、开始辅导
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-ex-toggle]");
    if (t) {
      const body = t.closest(".tab-body");
      const ans = body && body.querySelector(".ex-ans");
      if (ans) {
        ans.hidden = !ans.hidden;
        t.textContent = ans.hidden ? "查看答案与解析" : "收起答案与解析";
        if (!ans.hidden) ans.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      return;
    }
    const start = e.target.closest("[data-ex-tutor]");
    if (start && state.modal.id) {
      startTutor(state.modal.id);
      return;
    }
    const replay = e.target.closest("[data-anim-replay]");
    if (replay) {
      const fig = replay.closest(".model-figure");
      const host = fig && fig.querySelector(".mf-anim");
      if (host) host.innerHTML = Anim.render(replay.dataset.animReplay);
      return;
    }
    const kpBtn = e.target.closest("[data-kp]");
    if (kpBtn) {
      answerKp(kpBtn.dataset.kp === "know");
    }
  });

  // 知识方法
  document.addEventListener("click", (e) => {
    const ask = e.target.closest("[data-method-ask]");
    if (!ask) return;
    if (Tutor.active) exitTutor(true);
    switchView("methods");
    askAI(ask.dataset.methodAsk, null);
  });

  // 随机抽题
  $("#practice-filter").addEventListener("click", (e) => {
    const chip = e.target.closest("[data-practice-group]");
    if (!chip) return;
    Practice.group = chip.dataset.practiceGroup;
    Practice.deck = [];
    Practice.current = null;
    $$("#practice-filter .chip").forEach(c => c.classList.toggle("on", c === chip));
    drawPractice();
  });
  $("#practice-draw").onclick = drawPractice;

  document.addEventListener("click", (e) => {
    const act = e.target.closest("[data-practice-act]");
    if (!act || !Practice.current) return;
    const m = Practice.current.model;
    const card = $("#practice-card");
    if (act.dataset.practiceAct === "answer") {
      const ans = card.querySelector(".bk-ans");
      if (ans) {
        ans.hidden = !ans.hidden;
        act.textContent = ans.hidden ? "查看答案与解析" : "收起答案与解析";
        if (!ans.hidden) ans.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    } else if (act.dataset.practiceAct === "tutor") {
      startTutor(m.id);
    } else if (act.dataset.practiceAct === "model") {
      openModel(m.id);
    }
  });

  // AI 面板
  $("#open-assistant").onclick = () => {
    if (window.innerWidth <= 1180 && document.body.classList.contains("ai-open")) {
      closeAssistant();
    } else {
      openAssistant();
      setTimeout(() => $("#ai-text").focus(), 80);
    }
  };
  $("#ai-close").onclick = closeAssistant;
  $("#ai-settings").onclick = openSettings;
  $("#cfg-save").onclick = () => {
    Assistant.setConfig({
      baseUrl: $("#cfg-base").value.trim(),
      model: $("#cfg-model").value.trim(),
      apiKey: $("#cfg-key").value.trim()
    });
    updateAiStatus();
    closeModal("#settings-modal");
    toast("已保存 AI 设置");
  };
  $("#cfg-clear").onclick = () => {
    Assistant.setConfig({});
    $("#cfg-base").value = "";
    $("#cfg-model").value = "";
    $("#cfg-key").value = "";
    updateAiStatus();
    closeModal("#settings-modal");
    toast("已清除在线模型设置，使用本地知识库");
  };

  $("#ai-suggest").addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]");
    if (b) submitQuestion(b.dataset.q);
  });

  $("#ai-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const ta = $("#ai-text");
    const q = ta.value.trim();
    if (!q) return;
    ta.value = "";
    autoGrow(ta);
    submitQuestion(q);
  });

  $("#ai-text").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      $("#ai-form").requestSubmit();
    }
  });
  $("#ai-text").addEventListener("input", (e) => autoGrow(e.target));

  $("#ai-clear").onclick = () => {
    if (Tutor.active) exitTutor(true);
    greet();
    setAiContext(null);
  };

  // 设置弹窗
  $("#settings-modal").addEventListener("click", (e) => {
    if (e.target.matches("[data-close]")) closeModal("#settings-modal");
  });

  // 模型详情关闭时保留当前 AI 上下文（方便继续问）；这里不额外处理
  // 设置里的 API Key 只保存在本机 localStorage
}

function autoGrow(ta) {
  ta.style.height = "auto";
  ta.style.height = Math.min(140, ta.scrollHeight) + "px";
}

/* ================= 启动 ================= */
function boot() {
  renderSidebar();
  renderLibrary();
  renderMethods();
  initPractice();
  bind();
  greet();
  updateAiStatus();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}

window.__modelApp = { state, Practice, Tutor, MODELS, METHODS, openModel, startTutor };
