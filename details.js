var I = (e) => String(e ?? "").replace(/[&<>"']/g, (t2) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t2]), he = (e) => String(e).padStart(2, "0");
function ke(e, t2, { onNeighbor: i, media: s }) {
  document.body.classList.add("wo-showcase-page", "creator-page");
  let c2 = t2.images.filter((d) => d.type !== "video"), u2 = c2.find((d) => d.url.endsWith("/million.jpg")), f2 = c2.filter((d) => d !== u2), n = (d) => [d.topic || "图文笔记", d.likes, d.saves, d.comments], h = t2.caseStudy || {}, L2 = (h.results || "").split(`
`).map((d) => d.split(" "));
  e.innerHTML = `<section class="press" aria-label="${I(t2.title)}自媒体作品">
    <aside class="press-profile">
      <div class="press-title"><span class="chick creator-chick" aria-hidden="true"></span><div>
        <p>${I(t2.subtitle)}</p><h1>${I(t2.title).replace(/（[^（）]+）$/, "<span>$&</span>")}</h1>
      </div></div>
      <div class="press-intro"><p>${I(t2.summary)}</p><small>${I(h.role)}</small></div>
      <div class="press-stats">${L2.map(([d, ...a]) => `<div><b>${I(d)}</b>${I(a.join(" "))}</div>`).join("")}</div>
      <div class="press-proof"><small>${I(h.status)}</small>${u2 ? `<button data-award>${I(t2.awardLabel)} ↗</button>` : ""}</div>
      ${t2.link ? `<a class="press-xhs" href="${I(t2.link)}" rel="noopener noreferrer" target="_blank">${I(t2.accountLabel)} <span>↗</span></a>` : ""}
      <div class="press-neighbors"><button data-neighbor="-1">← 上一个作品</button><button data-neighbor="1">下一个作品 →</button></div>
    </aside>
    <article class="press-feature" aria-label="精选笔记" ${f2.length ? "" : "hidden"}>
      <header><b>${I(t2.highlight)}</b><span data-counter></span><div class="press-arrows"><button aria-label="上一篇" data-shift="-1">←</button><button aria-label="下一篇" data-shift="1">→</button></div></header>
      <h2 aria-live="polite"></h2>
      <button class="press-image" aria-label="放大查看笔记截图" data-view>
        <img draggable="false" alt="">
      </button>
      <div class="press-metrics"><div data-metrics></div><div><button data-read>读正文</button><button data-view>放大截图 ⤢</button></div></div>
      <nav class="press-switch" aria-label="切换笔记">${f2.map((d, a) => `<button data-post="${a}"><span>${he(a + 1)}</span>${I(n(d)[0])}</button>`).join("")}</nav>
    </article>
    <dialog class="press-viewer" aria-label="查看截图">
      <div class="pv-toolbar"><strong></strong><button data-reading>读正文</button><button data-zoom>原始尺寸</button><a target="_blank" rel="noopener" data-original>原图 ↗</a><button data-close aria-label="关闭大图">✕</button></div>
      <div class="pv-media"><img draggable="false" alt=""></div>
      <div class="pv-bottom"><button data-shift="-1">← 上一篇</button><span></span><button data-shift="1">下一篇 →</button></div>
    </dialog>
  </section>`;
  let w = (d) => e.querySelector(d), p = w(".press"), m = w(".press-viewer"), b = w(".pv-media"), k = [...e.querySelectorAll("[data-post]")], o = 0, $ = false, r, v = false;
  function S(d) {
    b.classList.toggle("reading", d), w("[data-reading]").textContent = d ? "看全图" : "读正文", b.scrollTop = 0;
  }
  function B(d) {
    S(false), b.classList.toggle("zoomed", d), w("[data-zoom]").textContent = d ? "适应窗口" : "原始尺寸", b.scrollTop = b.scrollLeft = 0;
  }
  function K(d, a = false) {
    B(false), w("[data-reading]").hidden = $ || !n(d)[1], a && !w("[data-reading]").hidden && S(true), w(".pv-toolbar strong").textContent = d.caption, w(".pv-bottom").hidden = $, w(".pv-bottom span").textContent = w("[data-counter]").textContent;
    let y = w(".pv-media img");
    y.src = s(d.url), y.alt = d.caption, w("[data-original]").href = y.src, m.open || m.showModal();
  }
  function R(d) {
    if (!f2.length || $) return;
    o = (d + f2.length) % f2.length;
    let a = f2[o], [, y, x, D] = n(a);
    w(".press-feature h2").textContent = a.caption, w("[data-counter]").textContent = he(o + 1) + " / " + he(f2.length);
    let T = w(".press-image img");
    T.src = s(a.url), T.alt = a.caption, w("[data-metrics]").innerHTML = y ? `<span>点赞 <b>${I(y)}</b></span><span>收藏 <b>${I(x)}</b></span><span>评论 <b>${I(D)}</b></span><small>截图时数据</small>` : "", k.forEach((V, de) => V.setAttribute("aria-pressed", String(de === o)));
    let ee = k[o], te = ee.parentElement;
    te.scrollLeft = ee.offsetLeft - (te.clientWidth - ee.offsetWidth) / 2, w("[data-read]").hidden = !y, m.open && K(a, b.classList.contains("reading"));
  }
  m.addEventListener("close", () => {
    $ = false, B(false), w(".pv-media img").removeAttribute("src");
  }), p.addEventListener("click", (d) => {
    if (v) {
      v = false;
      return;
    }
    let a = d.target.closest("button");
    if (!a) {
      d.target === m && m.close();
      return;
    }
    let y = a.dataset;
    if ("post" in y && R(+y.post), "shift" in y && R(o + Number(y.shift)), "view" in y && K(f2[o]), "read" in y && K(f2[o], true), "reading" in y) {
      let x = !b.classList.contains("reading");
      B(false), S(x);
    }
    "award" in y && ($ = true, K(u2)), "zoom" in y && B(!b.classList.contains("zoomed")), "close" in y && m.close(), "neighbor" in y && i(+y.neighbor);
  });
  function ce(d) {
    d.altKey || d.ctrlKey || d.metaKey || b.classList.contains("zoomed") || (d.key === "ArrowLeft" || d.key === "ArrowRight") && (d.preventDefault(), R(o + (d.key === "ArrowRight" ? 1 : -1)));
  }
  window.addEventListener("keydown", ce), p.addEventListener("pointerdown", (d) => {
    if (v = false, !d.isPrimary || b.classList.contains("zoomed") || d.target.closest("a,nav,button:not(.press-image)")) return;
    let a = d.target.closest(".press-image,.pv-media,.press-feature,.press-title");
    a && (a.setPointerCapture(d.pointerId), r = [d.clientX, d.clientY, a.classList.contains("press-title")]);
  }), p.onpointercancel = () => r = null, p.addEventListener("pointerup", (d) => {
    if (!r) return;
    let [a, y, x] = r, D = d.clientX - a;
    if (r = null, Math.abs(D) > 40 && Math.abs(D) > Math.abs(y - d.clientY) * 1.3) {
      v = true, setTimeout(() => v = false, 200);
      let T = D < 0 ? 1 : -1;
      x ? i(T) : R(o + T);
    }
  });
  let Y = 0, W = 0, F = false;
  return p.addEventListener("wheel", (d) => {
    if (d.ctrlKey || b.classList.contains("zoomed") || Math.abs(d.deltaX) <= Math.abs(d.deltaY) || d.target.closest("nav")) return;
    d.preventDefault();
    let a = performance.now();
    a - W > 170 && (Y = 0, F = false), W = a, Y += d.deltaX, !F && Math.abs(Y) > 55 && (F = true, R(o + (Y > 0 ? 1 : -1)));
  }, { passive: false }), R(0), () => {
    window.removeEventListener("keydown", ce), document.body.classList.remove("wo-showcase-page", "creator-page");
  };
}
var M = (e) => String(e ?? "").replace(/[&<>"']/g, (t2) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t2]), ze = { proofeed: "#6240bf", "industrial-quote": "#185aaf", "permission-rag": "#087564", "meeting-correction": "#ad3259" };
function Se(e, t2, { onNeighbor: i }) {
  let s = t2.features?.map((f3) => [f3.anchor, f3.title, f3.sub, f3.question, f3.description]) || [["", t2.demoLabel, t2.kind, t2.title, t2.summary]], c2 = t2.caseStudy || {}, u2 = t2.id === "industrial-quote", f2 = s.map(([a], y) => {
    let x = new URL(u2 && y ? c2.sources?.[1]?.url || "https://frierenyue.github.io/quote-engine/" : t2.link);
    return a && (x.hash = a), x.href;
  });
  document.body.classList.add("wo-showcase-page", "live-demo-page"), document.body.style.setProperty("--wo-red", ze[t2.id] || "#385358");
  let n = t2.notice || "", h = t2.coverUrl || t2.wideCoverUrl;
  e.innerHTML = `<section class="wo-showcase live-showcase" aria-label="${M(t2.title)}互动演示">
 <header class="wo-heading" title="左右滑动标题栏切换作品"><div class="wo-heading-title">${h ? `<img class="live-logo" src="${M(h)}" alt="">` : ""}<div><h1>${M(t2.title)}</h1><p>${M(t2.subtitle)}</p></div></div>
 <div class="wo-heading-links"><button data-info aria-expanded="false">项目资料</button><a data-out href="${M(f2[0])}" target="_blank" rel="noopener noreferrer">独立打开 Demo</a></div></header>
 <div class="wo-workspace"><aside class="wo-features"><p class="wo-eyebrow">功能导览</p>
 <nav aria-label="功能导览">${s.map((a, y) => `<button class="wo-feature" data-feature="${y}"><span class="feature-bullet"></span><span><strong>${M(a[1])}</strong><small>${M(a[2])}</small></span></button>`).join("")}</nav>
 <footer class="wo-neighbors"><button data-neighbor="-1">上一个作品</button><button data-neighbor="1">下一个作品</button></footer></aside>
 <section class="wo-stage"><div class="wo-stage-heading"><b data-current></b><div><button data-wide aria-pressed="false">放大演示</button><button data-reset>重新演示</button></div></div>
 <div class="wo-device"></div>
 <div class="demo-swipe"><button data-step="-1">上一项</button><span data-count>左右滑动</span><button data-step="1">下一项</button></div></section>
 <aside class="wo-explanation"><div data-help aria-live="polite"></div><article id="wo-project-materials" hidden><h2>项目资料</h2><p>${M(t2.summary)}</p>${[["当前阶段", c2.status], ["我的工作", c2.role], ["项目概览", c2.overview ?? t2.intro], ["用户问题", c2.problem ?? t2.problem], ["方案取舍", c2.solution ?? t2.approach], ["评测与成果", c2.results], ["下一步", c2.next]].filter((a) => a[1]).map(([a, y]) => `<details><summary>${a}</summary><p>${M(y)}</p></details>`).join("")}${t2.images?.length ? `<details><summary>作品相册</summary>${t2.images.map((a) => `<a target="_blank" rel="noopener" href="${M(a.url.replace("/api/images/", "./media/"))}">${M(a.caption || "查看图片")}</a>`).join("")}</details>` : ""}${c2.sources?.length ? `<details><summary>来源</summary>${c2.sources.map((a) => `<a target="_blank" rel="noopener noreferrer" href="${M(a.url)}">${M(a.label)}</a>`).join("")}</details>` : ""}</article></aside></div></section>`;
  let L2 = (a) => e.querySelector(a), w = (a) => [...e.querySelectorAll(a)], p = 0, m, b, k = null, o = L2(".live-showcase"), $ = L2(".wo-device"), r = L2("#wo-project-materials");
  function v(a) {
    r.hidden = !a, L2("[data-help]").hidden = a, L2("[data-info]").setAttribute("aria-expanded", String(a)), L2(".wo-explanation").scrollTop = 0;
  }
  function S(a, y = false) {
    if (a < 0 || a >= s.length) {
      i(a < 0 ? -1 : 1);
      return;
    }
    p = a, v(false);
    let [, x, D, T, ee] = s[a];
    w("[data-feature]").forEach((Xe, Ke) => Xe.setAttribute("aria-pressed", String(Ke === a)));
    let te = w("[data-feature]")[p], V = te.parentElement;
    if (V.scrollWidth > V.clientWidth && (V.scrollLeft += te.getBoundingClientRect().left - V.getBoundingClientRect().left - 6), L2("[data-current]").textContent = x, L2("[data-out]").href = f2[a], L2("[data-count]").textContent = s.length > 1 ? `${a + 1} / ${s.length}　左右滑动` : "左右滑动切换作品", L2('[data-step="-1"]').textContent = a ? "上一项" : "上一作品", L2('[data-step="1"]').textContent = a + 1 < s.length ? "下一项" : "下一作品", L2("[data-help]").innerHTML = `<p class="wo-eyebrow">${M(D)}</p><h2>${M(T)}</h2><p class="wo-feature-description">${M(ee)}</p><p class="wo-boundary">${M(n)}</p>`, m && !y && m.src.split("#")[0] === f2[a].split("#")[0] && m.src !== f2[a]) {
      m.src = f2[a], m.title = t2.title + " · " + x;
      return;
    }
    clearTimeout(b), $.innerHTML = '<div class="wo-demo-loading" role="status">正在打开演示…</div>';
    let de = L2(".wo-demo-loading");
    m = document.createElement("iframe"), m.className = "wo-demo-frame", m.title = t2.title + " · " + x, m.allowFullscreen = true, m.onload = () => {
      de.hidden = true;
    }, m.src = f2[a], u2 && m.addEventListener("load", () => {
      try {
        let url = new URL(m.contentWindow.location.href);
        if (url.origin === location.origin && url.pathname.endsWith("/quote-engine/") && url.searchParams.has("rfq")) {
          L2("[data-out]").href = url.href;
          L2("[data-current]").textContent = "询价单试算";
          m.title = t2.title + " · 询价单试算";
        }
      } catch {
      }
    }), $.prepend(m), b = setTimeout(() => {
      de.hidden = true;
    }, 7e3);
  }
  function B(a) {
    o.classList.toggle("theater", a), L2("[data-wide]").textContent = a ? "恢复布局" : "放大演示", L2("[data-wide]").setAttribute("aria-pressed", String(a)), a && window.scrollTo(0, 0);
  }
  function K(a) {
    let y = a.target.closest("button");
    if (!y) return;
    let x = y.dataset;
    "feature" in x && S(+x.feature), "step" in x && S(p + Number(x.step)), "neighbor" in x && i(+x.neighbor), "reset" in x && S(p, true), "wide" in x && B(!o.classList.contains("theater")), "info" in x && (B(false), v(r.hidden), innerWidth <= 900 && (r.hidden ? L2(".wo-stage") : r).scrollIntoView({ block: "start" }));
  }
  function R(a) {
    a.target.closest("button,a,nav,details") || (k = [a.clientX, a.clientY, a.target.closest(".wo-heading")]);
  }
  function ce(a) {
    if (!k) return;
    let [y, x, D] = k;
    k = null;
    let T = a.clientX - y;
    Math.abs(T) > 48 && Math.abs(T) > 1.5 * Math.abs(a.clientY - x) && (D ? i(T < 0 ? 1 : -1) : S(p + (T < 0 ? 1 : -1)));
  }
  function Y(a) {
    a.ctrlKey || a.metaKey || a.altKey || (a.key === "ArrowLeft" || a.key === "ArrowRight") && (a.preventDefault(), S(p + (a.key === "ArrowLeft" ? -1 : 1)));
  }
  let W = 0, F = 0, d = 0;
  return o.addEventListener("wheel", (a) => {
    if (a.ctrlKey || Math.abs(a.deltaX) <= Math.abs(a.deltaY) || a.target.closest("nav")) return;
    a.preventDefault();
    let y = performance.now();
    if (y - F > 170 && (W = 0), F = y, !(d && y - d < 550) && (W += a.deltaX, Math.abs(W) > 62)) {
      d = y;
      let x = W > 0 ? 1 : -1;
      W = 0, a.target.closest(".wo-heading") ? i(x) : S(p + x);
    }
  }, { passive: false }), o.addEventListener("click", K), o.addEventListener("pointerdown", R), o.addEventListener("pointerup", ce), o.onpointercancel = () => k = null, window.addEventListener("keydown", Y), S(0), () => {
    clearTimeout(b), window.removeEventListener("keydown", Y), document.body.classList.remove("wo-showcase-page", "live-demo-page"), document.body.style.removeProperty("--wo-red");
  };
}
var Ee = (e) => String(e ?? "").replace(/[&<>"']/g, (t2) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t2]);
function Me(e, t2 = false) {
  return `<article class="guest-note" data-message="${e.id}"><header><b>${Ee(e.name)}</b><time datetime="${new Date(e.createdAt).toISOString()}">${new Date(e.createdAt).toLocaleDateString("zh-CN")}</time></header><p>${Ee(e.message)}</p>${t2 ? `<button type="button" class="delete-message" data-delete="${e.id}">删除留言</button>` : ""}</article>`;
}
async function Ce(e, t2 = {}) {
  let i = await fetch(e, { ...t2, cache: "no-store" }), s = await i.json().catch(() => ({ error: "连接暂时出了点问题，请稍后重试。" }));
  if (!i.ok) throw Object.assign(new Error(s.error || "暂时无法完成，请重试。"), { status: i.status });
  return s;
}
function Te() {
  window.open("https://hongkou-chick-playroom.zakablondin.chatgpt.site/guestbook.html", "_blank", "noopener,noreferrer");
  return;
  async function p(m = false) {
    u.disabled = true;
    try {
      let b = await Ce("/api/guestbook" + (m && f ? "?before=" + f : ""));
      if (!t.isConnected) return;
      f = b.nextCursor, L = false, m || (c.innerHTML = ""), c.insertAdjacentHTML("beforeend", b.messages.map((k) => Me(k)).join("")), c.children.length || (c.innerHTML = '<p class="guest-empty">这里还很安静。来写第一条留言吧。</p>'), u.hidden = !f, u.textContent = "查看更多留言 ↓";
    } catch {
      L = true, m || (c.innerHTML = "<p>暂时没能取到留言。</p>"), u.hidden = false, u.textContent = "重新加载";
    } finally {
      u.disabled = false;
    }
  }
}
function _e(e, t2) {
  return t2.split(".").reduce((i, s) => i?.[s], e) ?? "";
}
var O = (e) => String(e ?? "").replace(/[&<>"']/g, (t2) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t2]);
function qe(e, t2, { onNeighbor: i }) {
  const ge = t2.features;
  let s = "input", c2 = false, u2 = t2.caseStudy || {};
  document.body.classList.add("wo-showcase-page"), e.innerHTML = `<section class="wo-showcase" aria-label="沃商圈交互演示"><header class="wo-heading"><div class="wo-heading-title"><span class="wo-logo" aria-hidden="true">沃</span><div><h1>${O(t2.title)}</h1><p>${O(t2.subtitle)}</p></div></div><div class="wo-heading-links"><button data-wo-materials aria-expanded="false" aria-controls="wo-project-materials">项目资料</button>${t2.link ? `<a href="${O(t2.link)}" target="_blank" rel="noopener noreferrer">独立打开 Demo</a>` : ""}</div></header><div class="wo-workspace"><aside class="wo-features" aria-label="选择演示功能"><p class="wo-eyebrow">功能导览</p><p class="wo-guide">${O(t2.guideIntro)}</p><nav aria-label="沃商圈功能">${t2.groups.map((group, r) => `<div class="wo-feature-group"><h2>${O(group.title)}</h2>${ge.filter((v) => v.group === r).map((v) => `<button class="wo-feature" data-wo-feature="${v.id}" aria-pressed="${v.id === s}"><span class="wo-feature-icon" aria-hidden="true">${v.icon}</span><span><strong>${O(v.title)}</strong><small>${O(v.sub)}</small></span></button>`).join("")}</div>`).join("")}</nav><footer class="wo-neighbors"><button data-wo-neighbor="-1">上一个作品</button><button data-wo-neighbor="1">下一个作品</button></footer></aside><section class="wo-stage" aria-label="可操作的沃商圈 Demo"><div class="wo-stage-heading"><span><b data-wo-current></b><small>也可用演示内的导航切换页面</small></span><button data-wo-restart title="回到当前功能起点">重新演示</button></div><div class="wo-device"><iframe class="wo-demo-frame" src="./demos/woshangquan/index.html?showcase=1" title="沃商圈功能演示" loading="eager"></iframe><div class="wo-demo-loading" role="status">正在打开演示…</div></div><p class="wo-demo-note">${O(t2.demoNote)}</p></section><aside class="wo-explanation" aria-label="功能说明与项目资料"><div class="wo-current-explanation" aria-live="polite"></div><article id="wo-project-materials" hidden></article></aside></div></section>`;
  let f2 = e.querySelector(".wo-demo-frame"), n = e.querySelector(".wo-current-explanation"), h = e.querySelector("#wo-project-materials"), L2 = e.querySelector("[data-wo-materials]"), w = (r) => String(r || "").split(/\n\s*\n/).filter(Boolean).map((v) => `<p>${O(v)}</p>`).join(""), p = [["当前阶段", u2.status], ["项目概览", u2.overview ?? t2.intro], ["用户问题与目标", u2.problem ?? t2.problem], ["方案与取舍", u2.solution ?? t2.approach], ["阶段成果与验证", u2.results], ["复盘与下一步", u2.next]];
  h.innerHTML = `<h2>项目资料</h2>${w(t2.summary)}${u2.role ? `<p><b>我的工作</b><br>${O(u2.role)}</p>` : ""}${p.filter(([, r]) => r).map(([r, v]) => `<details><summary>${r}</summary>${w(v)}</details>`).join("")}${t2.images?.length ? `<details><summary>作品相册</summary>${t2.images.map((r) => `<a href="${O(r.url)}" target="_blank" rel="noopener noreferrer">${O(r.caption || "查看作品素材")}</a>`).join("")}</details>` : ""}${u2.sources?.length ? `<details><summary>来源</summary>${u2.sources.map((r) => `<a href="${O(r.url)}" target="_blank" rel="noopener noreferrer">${O(r.label)}</a>`).join("")}</details>` : ""}`;
  function m(r) {
    h.hidden = !r, n.hidden = r, L2.setAttribute("aria-expanded", String(r));
  }
  function b(r) {
    let v = ge.find((S) => S.id === r);
    v && (s = r, e.querySelectorAll(".wo-feature").forEach((S) => S.setAttribute("aria-pressed", String(S.dataset.woFeature === r))), e.querySelector("[data-wo-current]").textContent = v.title, n.innerHTML = `<p class="wo-eyebrow">正在体验 · ${O(v.title)}</p><h2>${O(v.question)}</h2><p class="wo-feature-description">${O(v.description)}</p><section><h3>为什么这样设计</h3><p>${O(v.design)}</p></section><section class="wo-try"><h3>现在试一试</h3><p>${O(v.try)}</p><button data-wo-focus>在中间 Demo 中操作</button></section><button class="wo-next-feature" data-wo-feature="${v.next}">${O(v.nextLabel)}</button><p class="wo-boundary">${O(t2.notice)}</p>`);
  }
  function k(r) {
    ge.some((v) => v.id === r) && (m(false), b(r), c2 && f2.contentWindow.postMessage({ channel: "wo-showcase", type: "select", feature: r }, location.origin));
  }
  function o(r) {
    r.origin !== location.origin || r.source !== f2.contentWindow || r.data?.channel !== "wo-showcase" || (r.data.type === "ready" && (c2 = true, e.querySelector(".wo-demo-loading").hidden = true, k(s)), r.data.type === "state" && r.data.feature !== s && b(r.data.feature));
  }
  function $(r) {
    let v = r.target.closest("[data-wo-feature]");
    if (v) {
      k(v.dataset.woFeature);
      return;
    }
    r.target.closest("[data-wo-restart]") && k(s), r.target.closest("[data-wo-focus]") && (f2.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth" }), f2.focus()), r.target.closest("[data-wo-materials]") && (m(h.hidden), !h.hidden && matchMedia("(max-width: 900px)").matches && h.scrollIntoView({ block: "start" }));
    let S = r.target.closest("[data-wo-neighbor]");
    S && i(Number(S.dataset.woNeighbor));
  }
  return e.addEventListener("click", $), window.addEventListener("message", o), b(s), () => {
    e.removeEventListener("click", $), window.removeEventListener("message", o), document.body.classList.remove("wo-showcase-page");
  };
}
var ne = () => {
}, P = document.querySelector("#main"), be = ["#b5ff44", "#4edaff", "#809b8d", "#ffee52", "#ff69da", "#c5ffc7", "#74edff", "#f3b7a0", "#466b52"], Ge = ["mosquito"], je = ["mosquito", "ai-assets", "pomodoro", "hongkou-chick", "loreal-hackathon", "zhicun", "ai-brain-fog", "story-without-you", "five-more-minutes"], Je = ["MOSQUITO", "AI ASSETS", "LUNA · VISUAL TIMER", "HONGKOU CHICK", "BEAUTY MATE", "KNOW YOUR MAC", "LESS FOG", "STORY WITHOUT YOU", "FIVE MORE MINUTES"], A = [], q = false, Q = false, ae = false, z, j = null, G = [], oe = -1, se = false, U = null, _ = null, N = null, fe = () => {
}, ve = [], X = 0, g = (e) => String(e ?? "").replace(/[&<>"']/g, (t2) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t2]), l = (e) => document.querySelector(e), C = false, Z = false, ye = (e) => {
  Z && window.parent.postMessage({ channel: "hongkou-portfolio-shell", type: e }, location.origin);
}, E = (e, t2) => `data-edit-project="${g(e.id)}" data-edit-field="${t2}"`;
function Qe(e) {
  l("#announcer").textContent = e;
}
function ie(e = "click") {
  if (ae) try {
    z ??= new (window.AudioContext || window.webkitAudioContext)(), z.resume(), (e === "open" ? [523, 659, 784, 1047] : e === "jump" ? [294, 440, 587] : [440, 660]).forEach((i, s) => {
      let c2 = z.createOscillator(), u2 = z.createGain(), f2 = z.currentTime + s * 0.07;
      c2.type = "square", c2.frequency.setValueAtTime(i, f2), u2.gain.setValueAtTime(0.035, f2), u2.gain.exponentialRampToValueAtTime(1e-3, f2 + 0.13), c2.connect(u2), u2.connect(z.destination), c2.start(f2), c2.stop(f2 + 0.14);
    });
  } catch {
  }
}
function $e(e) {
  return e.coverUrl ? H(e.coverUrl) : "./assets/" + (["mosquito", "ai-assets", "pomodoro", "hongkou-chick", "loreal-hackathon", "zhicun", "ai-brain-fog"].includes(e.id) ? e.id : "hongkou-chick") + ".webp";
}
function Ze(e, t2) {
  return `<button class="work-card ${Ge.includes(e.id) ? "pixel-cover" : ""}" style="--i:${t2};--card-color:${be[je.indexOf(e.id)] || be[t2 % be.length]}" data-project="${g(e.id)}" aria-label="进入${g(e.title)}"><img src="${g($e(e))}" alt="" loading="eager" draggable="false"><span class="card-top"><span>NO. ${String(t2 + 1).padStart(2, "0")}</span><span class="card-tag" ${E(e, "kind")}>${g(e.kind)}</span></span><span class="card-caption"><h2 ${E(e, "title")}>${g(e.title)}</h2><span class="card-english" ${E(e, "english")}>${g(e.english || Je[je.indexOf(e.id)] || "MY WORK")}</span></span><span class="card-arrow" aria-hidden="true">↗</span></button>`;
}
function et() {
  window.scrollTo(0, 0), ne(), ne = () => {
  }, C && (P.inert = false, l(".topbar").inert = false), re(), fe(), j = null, U = null, se = false, l("#project-nav")?.remove(), document.querySelectorAll("dialog").forEach((e) => e.remove()), _ = null, document.body.classList.remove("dark"), document.title = "虹口小鸡 · PLAYROOM", P.innerHTML = `<section class="home ${q ? "opened" : ""}" aria-label="Vibe Coding 作品集"><div class="ghost-type" aria-hidden="true"><img src="./assets/look-this-backdrop.webp" alt="" draggable="false"></div><p class="home-kicker">A LITTLE IDEA, MADE REAL.</p><h1 class="home-title">OPEN IT!</h1><div class="fan-area" ${q ? "" : "inert"}><div class="fan" aria-label="左右滑动，选择一个作品"><div class="fan-track">${A.map(Ze).join("")}</div></div><div class="fan-controls"><button class="fan-prev" aria-label="上一个作品">←</button><span class="fan-position"></span><button class="fan-next" aria-label="下一个作品">→</button><button class="fan-close">收起作品 ×</button></div></div><button class="cube-button" aria-label="展开作品" aria-expanded="${q}"><span class="cube-stack"><img class="cube-empty" src="./assets/mystery-cube.png" alt="" fetchpriority="high" draggable="false"><img class="cube-filled" src="./assets/cube-filled.webp" alt="" fetchpriority="high" draggable="false"></span></button><div class="game-caption">${q ? "Oh Portfolio<em>!</em>" : "Wow <em>?</em>"}</div><div class="player-base"><img class="ground" src="./assets/grass-platform.webp" alt="" draggable="false"><button class="player" aria-label="让小鸡跳起来"><i class="chick" aria-hidden="true"></i></button></div><footer class="home-footer"><p class="instructions"><span class="before-open"><strong>点一下方块，或者按空格</strong><br>看看小鸡藏了什么。</span><span class="after-open"><strong>滑动挑作品，点击进入。</strong><br>支持滚轮、拖动和左右滑动</span></p><button class="portfolio-stamp guestbook-entry" aria-label="打开留言站"><small>LEAVE A LITTLE HELLO</small><b>留言站 <span aria-hidden="true">↗</span></b></button></footer></section>`, l(".guestbook-entry").onclick = Te, l(".cube-button").onclick = xe, l(".player").onclick = Oe, l(".fan-close").onclick = () => me(false), l(".home").addEventListener("pointermove", (e) => {
    Q || e.pointerType !== "mouse" || e.target.closest(".fan-area") || (l(".player-base").style.left = Math.max(38, Math.min(innerWidth - 38, e.clientX)) + "px");
  }), tt(), Le();
}
function re() {
  ve.forEach(clearTimeout), ve = [], Q = false, l(".player")?.classList.remove("jump"), l(".cube-button")?.classList.remove("bump");
}
function Le() {
  let e = j ? Z ? "← 返回总作品集" : "← 返回作品集" : q ? "收起作品 ×" : "展开作品 ↗";
  l(".works-button").textContent = e, j ? l(".works-button").removeAttribute("aria-expanded") : l(".works-button").setAttribute("aria-expanded", String(q)), l(".cube-button")?.setAttribute("aria-label", q ? "收起作品" : "展开作品");
}
function me(e) {
  j || (e || re(), q = e, l(".home").classList.toggle("opened", e), l(".fan-area").toggleAttribute("inert", !e), l(".cube-button").setAttribute("aria-expanded", String(e)), l(".game-caption").innerHTML = e ? "Oh Portfolio<em>!</em>" : "Wow <em>?</em>", Le(), e || l(".cube-button").focus(), Qe(e ? `${A.length} 个作品已展开。左右滑动选择。` : "作品已收起。"));
}
function xe() {
  q || Q ? me(false) : Oe();
}
function Oe() {
  if (Q || j) return;
  Q = true, ie("jump");
  let e = l(".player"), t2 = e.getBoundingClientRect(), i = l(".cube-button").getBoundingClientRect();
  e.style.setProperty("--jump-rise", Math.max(70, Math.min(230, t2.top - i.bottom + t2.height * 0.24)) + "px"), e.classList.add("jump"), ve = [setTimeout(() => {
    let s = l(".cube-button");
    s && (s.classList.add("bump"), me(true), ie("open"));
  }, 180), setTimeout(re, 650)];
}
function tt() {
  let e = l(".fan"), t2 = [...document.querySelectorAll(".work-card")], i = 0, s = null, c2 = false;
  function u2() {
    if (i = 0, !e.isConnected) return;
    let p = e.scrollLeft + e.clientWidth / 2, m = t2[0]?.offsetWidth + 24 || 260, b = 0, k = 1 / 0;
    t2.forEach((o, $) => {
      let r = (o.offsetLeft + o.offsetWidth / 2 - p) / m, v = Math.max(-3, Math.min(3, r));
      o.style.setProperty("--fan-turn", `${v * 5}deg`), o.style.setProperty("--fan-drop", `${v * v * 13}px`), Math.abs(r) < k && (k = Math.abs(r), b = $);
    }), N = b, l(".fan-position").textContent = `${String(b + 1).padStart(2, "0")} / ${String(t2.length).padStart(2, "0")}`, l(".fan-prev").disabled = e.scrollLeft < 2, l(".fan-next").disabled = e.scrollLeft >= e.scrollWidth - e.clientWidth - 2;
  }
  function f2() {
    e.isConnected && !i && (i = requestAnimationFrame(u2));
  }
  function n(p, m = true) {
    let b = t2[Math.max(0, Math.min(t2.length - 1, p))];
    b && e.scrollTo({ top: 0, left: b.offsetLeft + b.offsetWidth / 2 - e.clientWidth / 2, behavior: m && !matchMedia("(prefers-reduced-motion:reduce)").matches ? "smooth" : "instant" });
  }
  e.addEventListener("scroll", f2, { passive: true }), e.addEventListener("wheel", (p) => {
    !q || p.ctrlKey || Math.abs(p.deltaX) >= Math.abs(p.deltaY) || (p.preventDefault(), e.scrollLeft += p.deltaY * (p.deltaMode === 1 ? 20 : 1));
  }, { passive: false }), e.addEventListener("pointerdown", (p) => {
    p.pointerType !== "mouse" || p.button !== 0 || (c2 = false, s = { x: p.clientX, left: e.scrollLeft, id: p.pointerId });
  }), e.addEventListener("pointermove", (p) => {
    if (!s) return;
    let m = p.clientX - s.x;
    Math.abs(m) > 6 && (c2 = true, e.classList.add("dragging"), e.hasPointerCapture(p.pointerId) || e.setPointerCapture(p.pointerId)), c2 && (p.preventDefault(), e.scrollLeft = s.left - m);
  });
  function h() {
    s = null, e.classList.remove("dragging");
  }
  e.addEventListener("pointerup", h), e.addEventListener("pointercancel", () => {
    h(), c2 = false;
  }), e.addEventListener("click", (p) => {
    c2 && (p.preventDefault(), p.stopPropagation(), c2 = false);
  }, { capture: true }), t2.forEach((p, m) => {
    p.onclick = () => {
      N = m, De(p.dataset.project);
    }, p.addEventListener("focus", () => {
      s || n(m);
    }), p.addEventListener("keydown", (b) => {
      if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(b.key)) {
        b.preventDefault();
        let k = b.key === "Home" ? 0 : b.key === "End" ? t2.length - 1 : m + (b.key === "ArrowRight" ? 1 : -1);
        t2[Math.max(0, Math.min(t2.length - 1, k))].focus({ preventScroll: true });
      }
    });
  }), l(".fan-prev").onclick = () => n(N - 1), l(".fan-next").onclick = () => n(N + 1);
  let L2 = N ?? (A[4]?.id === "hongkou-creator" && innerWidth >= 1120 ? 2 : A[0]?.id === "proofeed" ? 1 : Math.floor((t2.length - 1) / 2));
  n(L2, false), u2();
  let w = new ResizeObserver(() => {
    n(N, false), f2();
  });
  w.observe(e), fe = () => {
    w.disconnect(), e.removeEventListener("scroll", f2), cancelAnimationFrame(i);
  };
}
function De(e) {
  re(), fe(), ie();
  const origin = new URLSearchParams(location.hash.slice(1)).get("from");
  location.hash = "project=" + encodeURIComponent(e) + (origin === "fun" ? "&from=fun" : "");
}
function we(e) {
  return H(e.wideCoverUrl || $e(e));
}
function Ue(e) {
  return e.id === "work-sourcing-assistant" ? "查看阶段记录" : e.link === "https://github.com/Frierenyue/hongkou-chick-playroom/blob/main/cases/customer-service-probe/README.md" ? "查看实验记录" : e.id === "hongkou-chick" ? "查看小红书作品" : "体验互动 Demo";
}
function Pe(e) {
  return e.image ? `${e.mediaType === "video" ? `<video src="${g(e.image)}" preload="metadata" muted playsinline></video>` : `<img src="${g(e.image)}" alt="${g(e.title)}" loading="lazy">`}` : `<span class="chapter-preview"><small>${g(e.tag)}</small><b>${g(e.title)}</b><span ${e.field ? E(U, e.field) : ""}>${g(e.description.split(`
`)[0])}</span><i aria-hidden="true">↗</i></span>`;
}
function at(e) {
  if (ne(), ne = () => {
  }, ye("expand"), C && (P.inert = false, l(".topbar").inert = false), re(), fe(), j = e.id, U = e, se = false, oe = -1, document.querySelectorAll("dialog").forEach((n) => n.remove()), _ = null, document.body.classList.add("dark"), document.title = e.id === "hongkou-creator" ? e.title + " · 精选笔记" : e.title + " · 虹口小鸡", Le(), N ??= A.findIndex((n) => n.id === e.id), !C && (e.link || e.id === "woshangquan" || e.id === "hongkou-creator")) {
    G = [], l("#project-nav")?.remove(), window.scrollTo(0, 0), ne = (e.id === "hongkou-creator" ? ke : e.id === "woshangquan" ? qe : Se)(P, e, { onNeighbor: ue, media: H });
    return;
  }
  let t2 = e.caseStudy;
  G = [{ type: "story", title: e.title, tag: "PROJECT", image: we(e), description: e.summary || t2?.overview || "", field: "summary", section: "top" }, { type: "story", title: "项目概览", tag: "01 / OVERVIEW", description: t2?.overview || e.intro, field: "caseStudy.overview", section: "story" }, { type: "story", title: "用户问题与目标", tag: "02 / PROBLEM", description: t2?.problem || e.problem, field: "caseStudy.problem", section: "problem" }, { type: "story", title: "方案与取舍", tag: "03 / SOLUTION", description: t2?.solution || e.approach, field: "caseStudy.solution", section: "solution" }, { type: "story", title: "成果与下一步", tag: "04 / OUTCOME", description: t2?.results || "", field: "caseStudy.results", section: "results" }].filter((n, h) => h === 0 || n.description), e.images.forEach((n, h) => G.push({ type: "image", title: n.caption || "作品相册 " + (h + 1), tag: "GALLERY " + String(h + 1).padStart(2, "0"), image: H(n.url), mediaType: n.type, description: n.caption || e.title, field: "images." + h + ".caption", galleryIndex: h })), l("#project-nav")?.remove();
  let i = document.createElement("span");
  i.id = "project-nav", i.innerHTML = `<button data-section="ABOUT">项目介绍</button>${e.images.length ? '<button data-section="ALBUM">相册</button>' : ""}${e.link ? `<a href="${g(e.link)}" target="_blank" rel="noopener noreferrer">${Ue(e)} ↗</a>` : ""}`, l(".topbar nav").prepend(i), i.querySelectorAll("button").forEach((n) => n.onclick = () => st(n.dataset.section)), P.innerHTML = `<section class="room" aria-label="${g(e.title)}的作品房间"><div class="room-stage"><div class="room-picture"><img src="./assets/crt-room.png" alt="暗色房间里的复古电脑" fetchpriority="high"><div class="room-label">HONGKOU CHICK</div><button class="crt-screen" aria-label="展开${g(e.title)}"></button></div></div><aside class="contact-sheet" aria-label="选择预览内容"><div class="film-heading"><span>${g(e.title)}</span><button class="leave-room">展开阅读 ↗</button></div><div class="film-cards">${G.map((n, h) => `<button class="film-card" data-item="${h}" aria-label="查看：${g(n.title)}"><span class="film-image ${h === 0 ? "cover-art" : n.type === "image" ? "screenshot-art" : "chapter-art"}">${Pe(n)}${n.image ? `<span>${g(n.tag)}</span>` : ""}</span><span class="film-bottom"><b>${g(n.title)}</b><small>${String(h + 1).padStart(2, "0")}</small></span></button>`).join("")}</div><div class="film-footer"><button class="previous-project">← 上一个作品</button><button class="next-project">下一个作品 →</button></div></aside><div class="monitor-info" aria-live="polite"></div><button class="room-hint"><b>⌄</b><span>向下滑动，展开阅读</span></button></section>`;
  let s = () => Ae(Math.max(0, oe));
  l(".crt-screen").onclick = s, l(".room-hint").onclick = s, l(".leave-room").onclick = s, document.querySelectorAll("[data-item]").forEach((n) => {
    let h = Number(n.dataset.item);
    n.onpointerenter = (L2) => {
      L2.pointerType === "mouse" && !_ && pe(h);
    }, n.onfocus = () => {
      _ || pe(h);
    }, n.onclick = () => {
      pe(h), Ae(h);
    };
  }), l(".previous-project").onclick = () => ue(-1), l(".next-project").onclick = () => ue(1);
  let c2 = 0, u2 = 0;
  l(".room").addEventListener("wheel", (n) => {
    if (n.ctrlKey || _ || performance.now() < X || Math.abs(n.deltaX) > Math.abs(n.deltaY) || n.deltaY <= 0 || n.target.closest(".contact-sheet")) return;
    n.preventDefault();
    let h = performance.now();
    h - u2 > 200 && (c2 = 0), u2 = h, c2 += n.deltaY * (n.deltaMode === 1 ? 20 : 1), c2 > 35 && (c2 = 0, s());
  }, { passive: false });
  let f2 = null;
  l(".room").addEventListener("touchstart", (n) => {
    f2 = n.target.closest(".contact-sheet") ? null : { x: n.touches[0].clientX, y: n.touches[0].clientY };
  }, { passive: true }), l(".room").addEventListener("touchend", (n) => {
    if (!f2 || _ || performance.now() < X) return;
    let h = n.changedTouches[0].clientX - f2.x, L2 = n.changedTouches[0].clientY - f2.y;
    L2 < -65 && Math.abs(L2) > Math.abs(h) * 1.3 && s(), f2 = null;
  }, { passive: true }), nt();
}
function H(e) {
  return /^\.\/assets\/woshangquan\/(home|report|mobile)\.jpg$/.test(e) ? e + "?v=retina-20261021" : e?.startsWith("/api/images/") ? "./media/" + e.split("/").pop() : e?.startsWith("/") ? "." + e : e;
}
function ue(e) {
  if (A.length < 2) return;
  let t2 = A.findIndex((i) => i.id === j);
  De(A[(t2 + e + A.length) % A.length].id);
}
function nt(e = true) {
  se || (se = true, X = performance.now() + 500, l(".room").classList.add("browsing"), e && pe(oe < 0 ? 0 : oe));
}
function ot() {
  le();
}
function pe(e) {
  oe = e;
  let t2 = G[e];
  C && t2.field && (t2.description = String(_e(U, t2.field))), C && e === 0 && (t2.title = U.title), document.querySelectorAll("[data-item]").forEach((i, s) => {
    i.classList.toggle("selected", s === e), i.setAttribute("aria-pressed", String(s === e));
  }), l(".crt-screen").className = "crt-screen " + (e === 0 ? "cover-screen" : t2.type === "image" ? "image-screen" : "chapter-screen"), l(".crt-screen").innerHTML = Pe(t2) + '<span class="screen-expand">展开阅读 ↗</span>', l(".crt-screen").setAttribute("aria-label", "放大查看：" + t2.title), l(".monitor-info").innerHTML = `<p class="monitor-kicker">${g(t2.tag)} / ${String(e + 1).padStart(2, "0")}</p><h2 ${e === 0 ? E(U, "title") : ""}>${g(t2.title)}</h2><p ${t2.field ? E(U, t2.field) : ""}>${g(t2.description.split(`
`)[0])}</p>`;
}
function st(e) {
  Be(e === "ALBUM" ? "gallery" : "entry");
}
function Ae(e) {
  if (_) return;
  ie("open");
  let t2 = G[e];
  t2.type === "image" ? Ye(t2.galleryIndex) : Be(t2.section || "top");
}
function He(e) {
  let t2 = l(".crt-screen").getBoundingClientRect();
  e.style.setProperty("--monitor-inset", `${Math.max(0, t2.top)}px ${Math.max(0, innerWidth - t2.right)}px ${Math.max(0, innerHeight - t2.bottom)}px ${Math.max(0, t2.left)}px`), l(".room").classList.add("reading"), l(".contact-sheet").inert = true, X = performance.now() + 700, setTimeout(() => {
    e.isConnected && !e.classList.contains("closing") && e.classList.add("expanded");
  }, 550);
}
function J(e, t2) {
  !e.open || e.classList.contains("closing") || (e.classList.add("closing"), e.classList.contains("over-article") || (l(".room")?.classList.remove("reading"), l(".contact-sheet") && (l(".contact-sheet").inert = false), X = performance.now() + 900), setTimeout(() => {
    e.isConnected && (e.close(), t2?.());
  }, matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 460));
}
function Re(e) {
  if (!C) {
    e.showModal();
    return;
  }
  e.setAttribute("open", ""), P.inert = true, l(".topbar").inert = true, document.querySelectorAll("dialog[open]").forEach((t2) => {
    t2 !== e && (t2.inert = true);
  });
}
function We(e, t2, i = false) {
  let s = i ? _ : null, c2 = document.activeElement, u2 = s?.querySelector(".article-scroll"), f2 = u2?.scrollTop;
  i || document.querySelectorAll("dialog").forEach((h) => h.remove());
  let n = document.createElement("dialog");
  return _ = n, n.className = t2 + (i ? " over-article" : ""), n.setAttribute("aria-label", e), document.body.append(n), n.addEventListener("cancel", (h) => {
    h.preventDefault(), J(n);
  }), n.addEventListener("click", (h) => {
    h.target.closest(".view-home") && le();
  }), n.addEventListener("close", () => {
    n.remove(), C && (document.querySelectorAll("dialog[open]").forEach((h) => h.inert = false), P.inert = !!document.querySelector("dialog[open]"), l(".topbar").inert = P.inert), s || (l(".room")?.classList.remove("reading"), l(".contact-sheet") && (l(".contact-sheet").inert = false), X = performance.now() + 600), _ === n && (_ = s?.isConnected ? s : null), c2?.isConnected ? c2.focus({ preventScroll: true }) : document.querySelector("dialog[open]") || l(".crt-screen")?.focus(), u2?.isConnected && (u2.scrollTop = f2);
  }), n;
}
var Ie = (e) => String(e || "").split(/\n\s*\n/).filter(Boolean).map((t2) => `<p>${g(t2).replace(/\n/g, "<br>")}</p>`).join("");
function Be(e = "top") {
  let t2 = U, i = t2.caseStudy || { overview: t2.intro || t2.summary, problem: t2.problem, solution: t2.approach, results: "", next: "", sources: [] }, s = We(t2.title + " · 项目介绍", "project-view");
  He(s);
  let c2 = (o) => t2.caseStudy ? "caseStudy." + { story: "overview", problem: "problem", solution: "solution", results: "results", next: "next" }[o] : { story: "intro", problem: "problem", solution: "approach" }[o], u2 = [["story", "项目概览", i.overview], ["problem", "用户问题与目标", i.problem], ["solution", "方案与取舍", i.solution], ["results", "阶段成果与验证", i.results], ["next", "复盘与下一步", i.next]], n = ([o, $, r]) => r || C ? `<section class="case-section" id="article-${o}"><h2>${$}</h2><div class="section-body" ${c2(o) ? E(t2, c2(o)) : ""}>${Ie(r)}</div></section>` : "", h = [...u2.slice(0, 3).filter(([, , o]) => o || C).map(([o, $]) => [o, $]), ...i.results || C ? [["results", "成果验证"]] : [], ...t2.images.length ? [["gallery", "作品相册"]] : []], L2 = t2.images.map((o, $) => `<figure><button data-gallery="${$}" aria-label="放大查看：${g(o.caption || "作品截图 " + ($ + 1))}"><span class="gallery-landscape${o.url.includes("/woshangquan/mobile.jpg") ? " portrait" : ""}">${o.type === "video" ? `<video src="${g(H(o.url))}" preload="metadata" muted playsinline></video>` : `<img src="${g(H(o.url))}" alt="${g(o.caption || t2.title + "截图")}" loading="lazy">`}</span></button><figcaption ${E(t2, "images." + $ + ".caption")}>${g(o.caption || "作品截图 " + ($ + 1))}</figcaption></figure>`).join("");
  s.innerHTML = `
 <header class="reading-bar">
  <button class="view-close" aria-label="返回电脑预览">← 返回电脑</button>
  <span class="reading-title" ${E(t2, "title")}>${g(t2.title)}</span>
  ${t2.link ? `<a class="top-project-link" href="${g(t2.link)}" target="_blank" rel="noopener noreferrer">${Ue(t2)} <span aria-hidden="true">↗</span></a>` : '<span class="no-public-link">暂未开放公开试玩</span>'}
  
  <button class="view-home">${Z ? "返回总作品集" : "返回作品集"} ↗</button>
 </header>
 <div class="article-scroll" tabindex="0">
  <header class="project-hero" id="article-top" data-project="${g(t2.id)}">
   ${["pomodoro", "woshangquan"].includes(t2.id) ? `<picture><source media="(max-width:700px), (orientation:portrait)" srcset="${g($e(t2))}"><img src="${g(we(t2))}" alt="${g(t2.title)}的主题封面"></picture>` : `<img src="${g(we(t2))}" alt="${g(t2.title)}的横版主题封面">`}
   <div class="hero-content"><p><span ${E(t2, "kind")}>${g(t2.kind)}</span> / HONGKOU CHICK</p><h1 ${E(t2, "title")}>${g(t2.title)}</h1><span ${E(t2, "subtitle")}>${g(t2.subtitle)}</span></div>
   <button class="scroll-story" aria-label="阅读项目介绍">向下阅读 ↓</button>
  </header>
  <article class="project-copy">
   <div class="project-intro" id="article-entry">
    ${t2.summary || C ? `<div class="project-summary" id="article-summary"><p ${E(t2, "summary")}>${g(t2.summary)}</p></div>` : ""}
    <dl class="project-facts">
     ${i.status || C ? `<div><dt>当前阶段</dt><dd ${E(t2, "caseStudy.status")}>${g(i.status)}</dd></div>` : ""}
     ${i.role || C ? `<div><dt>我的工作</dt><dd ${E(t2, "caseStudy.role")}>${g(i.role)}</dd></div>` : ""}
    </dl>
    ${h.length ? `<nav class="case-jumps" aria-label="项目介绍目录">${h.map(([o, $]) => `<a href="#article-${o}">${$}</a>`).join("")}</nav>` : ""}
   </div>
   ${u2.map(n).join("")}
   <section class="case-section gallery-section" id="article-gallery"><h2>作品相册</h2><div class="article-gallery">${L2 || '<p class="empty-note">截图待补充。</p>'}</div></section>
   ${i.sources?.length ? `<details class="case-sources"><summary>来源与项目说明</summary>${i.sources.map((o) => `<a href="${g(o.url)}" target="_blank" rel="noopener noreferrer">${g(o.label)} ↗</a>`).join("")}</details>` : ""}
   <footer class="article-footer"><button class="article-next">下一个作品 →</button></footer>
  </article>
 </div>`, s.querySelector(".view-close").onclick = () => J(s), s.querySelector(".scroll-story").onclick = () => s.querySelector("#article-entry").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth" });
  let w = s.querySelector(".article-scroll"), p = 0, m = 0, b = null, k = () => _ === s && !s.classList.contains("closing") && performance.now() >= X && w.scrollTop <= 1;
  w.addEventListener("wheel", (o) => {
    if (o.ctrlKey || Math.abs(o.deltaX) > Math.abs(o.deltaY)) return;
    if (!k() || o.deltaY >= 0 || o.target.closest("[contenteditable],input,textarea,select")) {
      p = 0;
      return;
    }
    o.preventDefault();
    let $ = performance.now();
    $ - m > 200 && (p = 0), m = $, p -= o.deltaY * (o.deltaMode === 1 ? 20 : o.deltaMode === 2 ? w.clientHeight : 1), p >= 65 && (p = 0, J(s));
  }, { passive: false }), w.addEventListener("touchstart", (o) => {
    b = o.touches.length === 1 && k() && !o.target.closest("[contenteditable],input,textarea,select") ? { x: o.touches[0].clientX, y: o.touches[0].clientY } : null;
  }, { passive: true }), w.addEventListener("touchend", (o) => {
    let $ = b;
    if (b = null, !$ || !k()) return;
    let r = o.changedTouches[0].clientX - $.x, v = o.changedTouches[0].clientY - $.y;
    v > 65 && v > Math.abs(r) * 1.3 && J(s);
  }, { passive: true }), w.addEventListener("touchcancel", () => {
    b = null;
  }, { passive: true }), s.querySelectorAll(".case-jumps a").forEach((o) => o.onclick = ($) => {
    $.preventDefault(), s.querySelector(o.getAttribute("href"))?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth" });
  }), s.querySelectorAll("[data-gallery]").forEach((o) => o.onclick = () => Ye(Number(o.dataset.gallery), true)), s.querySelector(".article-next").onclick = () => J(s, () => ue(1)), Re(s), e !== "top" && s.querySelector("#article-" + e)?.scrollIntoView({ block: "start", behavior: "instant" });
}
function Ye(e, t2 = false) {
  let i = U, s = i.images, c2 = e, u2 = We(i.title + " · 作品相册", "lightbox", t2);
  t2 || He(u2);
  function f2() {
    let n = s[c2];
    u2.innerHTML = `<button class="view-close" aria-label="关闭相册">← ${t2 ? "返回作品介绍" : "返回电脑"}</button><button class="view-home">${Z ? "返回总作品集" : "返回作品集"} ↗</button><div class="lightbox-media">${n.type === "video" ? `<video src="${g(H(n.url))}" controls autoplay playsinline></video>` : `<img src="${g(H(n.url))}" alt="${g(n.caption || i.title)}">`}</div><footer class="lightbox-footer"><button class="gallery-prev" aria-label="上一张" ${s.length < 2 ? "disabled" : ""}>←</button><div><b>${g(n.caption || i.title)}</b><span>${c2 + 1} / ${s.length}</span>${n.type !== "video" ? `<a class="gallery-original" href="${g(H(n.url))}" target="_blank" rel="noopener noreferrer">查看原图 ↗</a>` : ""}</div><button class="gallery-next" aria-label="下一张" ${s.length < 2 ? "disabled" : ""}>→</button></footer>`, u2.querySelector(".view-close").onclick = () => J(u2), u2.querySelector(".gallery-prev").onclick = () => {
      c2 = (c2 - 1 + s.length) % s.length, f2();
    }, u2.querySelector(".gallery-next").onclick = () => {
      c2 = (c2 + 1) % s.length, f2();
    };
  }
  f2(), u2.addEventListener("keydown", (n) => {
    n.key === "ArrowRight" && (c2 = (c2 + 1) % s.length, f2()), n.key === "ArrowLeft" && (c2 = (c2 - 1 + s.length) % s.length, f2());
  }), Re(u2);
}
l(".sound").onclick = () => {
  ae = !ae, l(".sound").innerHTML = `SOUND ${ae ? "ON ◉" : "OFF ◌"}`, l(".sound").setAttribute("aria-pressed", String(ae)), ie();
};
let detailCollection = "vibe";
function le() {
  location.hash = j === "hongkou-creator" ? "works" : detailCollection;
}
export { ie as play, Te as guestbook };
export function mountDetail(project, projects, collection = "vibe") {
  detailCollection = collection;
  A = projects;
  at(project);
  if (projects.length < 2) P.querySelectorAll('.previous-project,.next-project,.press-neighbors,.wo-neighbors').forEach(el=>el.style.display='none');
  if (new URLSearchParams(location.search).has("materials")) P.querySelector("[data-info],[data-wo-materials]")?.click();
  return () => {
    ne();
    ne = () => {
    };
    re();
    fe();
    j = null;
    U = null;
    se = false;
    N = null;
    l("#project-nav")?.remove();
    document.querySelectorAll("dialog").forEach((el) => el.remove());
    _ = null;
    document.body.classList.remove("dark");
  };
}
