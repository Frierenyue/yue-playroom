/* Proofeed · 规则引擎：选型台匹配、资讯个性化、同行 Agent 规则版、AI 可见性评分。浏览器与 Node 共用。 */
(function (root) {
  "use strict";

  /* ---------- 选型台：需求解析 ---------- */
  // 任务按优先级判断：越具体的越靠前
  var TASK_RULES = [
    ["geo", /(AI|ai|大模型).{0,12}(提到|推荐我们|搜到|找到我们)|可见性|GEO|被 ?AI ?(推荐|提到)/],
    ["tolerance", /公差|尺寸链|超差|装配间隙|装配偏差/],
    ["quote", /报价|成本估算|估成本|出成本|核价|估价|询价单|应有成本/],
    ["kb", /知识库|问答|制度|规程|RAG|文档检索/i],
    ["drawing", /图纸|读图|来图|审图|可制造性|数模检查/],
    ["video", /摄像头|视频识别|安全帽|抽烟|违章|监控画面|视频.{0,6}算法/],
    ["mfgagent", /排产|齐套|工业智能体|车间.{0,8}智能体/],
    ["meeting", /会议|纪要|开会/],
    ["asr", /语音识别|录音转文字|转写|ASR|听写/i],
    ["model", /开源模型|大模型底座|模型底座|(开源|本地|内网).{0,10}(大)?模型|模型.{0,10}(显卡|本地|底座)/],
    ["assistant", /AI ?助手|办公助手|写报告|PPT|企业版 ?AI|团队.{0,6}AI/i],
    ["agent", /智能体|工作流|编排|低代码|Agent|客服机器人/i]
  ];

  var CONS_RULES = {
    private: /私有化|内网|本地部署|不出厂|不出内网|不能上云|不上云|离线|涉密|数据不出|下载到本地|本地跑/,
    opensource: /开源|源码|改代码|二次开发/,
    free: /免费|零预算|预算为零|没预算|不花钱|最便宜|省钱/,
    domestic: /国产|自主可控|信创/,
    dingtalk: /钉钉/,
    feishu: /飞书/,
    wecom: /企业微信|企微/,
    hotword: /热词|术语|词库|专有名词|专业词/,
    audit: /审计|操作日志/,
    notrain: /拿去训练|用于训练|拿来训练|用来训练/
  };

  function parseNeed(text) {
    text = String(text || "");
    var task = null;
    for (var i = 0; i < TASK_RULES.length; i++) {
      if (TASK_RULES[i][1].test(text)) { task = TASK_RULES[i][0]; break; }
    }
    var cons = [];
    Object.keys(CONS_RULES).forEach(function (k) { if (CONS_RULES[k].test(text)) cons.push(k); });
    return { task: task, cons: cons };
  }

  var EV_RANK = { tested: 5, official: 4, report: 3, vendor: 2, pending: 0, opinion: 1 };

  // 单个约束在某个产品上的状态：ok / no / unk
  function consState(app, c) {
    var a = app.a || {};
    var v = a[c];
    if (c === "free" && !v && a.opensource && a.opensource[0] === 1 && a.opensource[1] !== "pending") {
      return { s: "ok", ev: a.opensource[1], note: "开源，可免费使用" };
    }
    if (!v) return { s: "unk", ev: "pending", note: "未核实" };
    if (v[0] === 1 && v[1] !== "pending") return { s: "ok", ev: v[1], note: v[2] || "" };
    if (v[0] === 0) return { s: "no", ev: v[1], note: v[2] || "" };
    return { s: "unk", ev: v[1] || "pending", note: v[2] || "未核实" };
  }

  function pick(apps, need) {
    var out = { task: need.task, cons: need.cons.slice(), recommend: [], verify: [], exclude: [], pocs: [] };
    if (!need.task || need.task === "geo") return out;
    apps.forEach(function (app) {
      if (app.tasks.indexOf(need.task) < 0) return;
      if (app.poc) { out.pocs.push({ app: app }); return; }
      var states = need.cons.map(function (c) { return { c: c, st: consState(app, c) }; });
      var no = states.filter(function (x) { return x.st.s === "no"; });
      var unk = states.filter(function (x) { return x.st.s === "unk"; });
      var score = (app.tasks[0] === need.task ? 10 : 0) +
        states.reduce(function (n, x) { return n + (x.st.s === "ok" ? EV_RANK[x.st.ev] || 0 : 0); }, 0);
      var row = { app: app, states: states, score: score };
      if (no.length) out.exclude.push(row);
      else if (unk.length) out.verify.push(row);
      else out.recommend.push(row);
    });
    var by = function (a, b) { return b.score - a.score || a.app.name.localeCompare(b.app.name, "zh"); };
    out.recommend.sort(by); out.verify.sort(by); out.exclude.sort(by);
    return out;
  }

  /* ---------- 选型台评测 ---------- */
  function sameSet(a, b) {
    if (a.length !== b.length) return false;
    var s = {}; a.forEach(function (x) { s[x] = 1; });
    return b.every(function (x) { return s[x]; });
  }

  function runEval(cases, apps) {
    var rows = cases.map(function (k) {
      var need = parseNeed(k.text);
      var r = pick(apps, need);
      var rec = r.recommend.map(function (x) { return x.app.id; });
      // 守住底线：推荐里的产品，每个要求都必须是“已核实满足”
      var gold = pick(apps, { task: k.task, cons: k.cons });
      var violations = 0;
      r.recommend.forEach(function (x) {
        k.cons.forEach(function (c) { if (consState(x.app, c).s !== "ok") violations++; });
      });
      var incHit = k.include.filter(function (id) { return rec.indexOf(id) >= 0; }).length;
      var excBad = k.exclude.filter(function (id) { return rec.indexOf(id) >= 0; }).length;
      return {
        id: k.id, text: k.text, taskOk: need.task === k.task, consOk: sameSet(need.cons, k.cons),
        gotTask: need.task, gotCons: need.cons, rec: rec, include: k.include, exclude: k.exclude,
        incHit: incHit, incAll: k.include.length, excBad: excBad, violations: violations,
        pass: need.task === k.task && sameSet(need.cons, k.cons) && incHit === k.include.length && excBad === 0 && violations === 0,
        goldRec: gold.recommend.map(function (x) { return x.app.id; })
      };
    });
    var n = rows.length || 1;
    var incAll = rows.reduce(function (s, r) { return s + r.incAll; }, 0);
    return {
      n: rows.length,
      task: rows.filter(function (r) { return r.taskOk; }).length,
      cons: rows.filter(function (r) { return r.consOk; }).length,
      incHit: rows.reduce(function (s, r) { return s + r.incHit; }, 0), incAll: incAll,
      excBad: rows.reduce(function (s, r) { return s + r.excBad; }, 0),
      violations: rows.reduce(function (s, r) { return s + r.violations; }, 0),
      pass: rows.filter(function (r) { return r.pass; }).length,
      rows: rows
    };
  }

  /* ---------- 资讯个性化 ---------- */
  function newsScore(item, profile, today) {
    var s = 0;
    if (profile) {
      if (profile.role && item.aud.indexOf(profile.role) >= 0) s += 3;
      if (profile.ind && item.aud.indexOf(profile.ind) >= 0) s += 2;
      (profile.interests || []).forEach(function (i) { if ((item.interest || []).indexOf(i) >= 0) s += 1; });
    }
    var days = (Date.parse(today) - Date.parse(item.date)) / 864e5;
    s += Math.max(0, 3 - days / 30);
    return s;
  }

  function rankNews(news, profile, today) {
    return news.map(function (n) { return { n: n, s: newsScore(n, profile, today) }; })
      .sort(function (a, b) { return b.s - a.s || (a.n.date < b.n.date ? 1 : -1); })
      .map(function (x) { return x.n; });
  }

  /* ---------- 关键词匹配（同行 Agent、关注清单） ---------- */
  function grams(t) {
    t = String(t || "").toLowerCase().replace(/[\s，。、“”"'：:；;（）()！!？?·\-—/]+/g, " ");
    var out = {};
    t.split(" ").forEach(function (w) {
      if (!w) return;
      if (/^[a-z0-9.]+$/.test(w)) { if (w.length > 1) out[w] = 1; return; }
      for (var i = 0; i < w.length - 1; i++) out[w.substr(i, 2)] = 1;
    });
    return out;
  }

  function related(news, q, k) {
    var g = grams(q), keys = Object.keys(g);
    if (!keys.length) return [];
    return news.map(function (n) {
      var hay = grams(n.title + " " + (n.tags || []).join(" ") + " " + n.why + " " + n.facts.join(" "));
      var hit = keys.filter(function (x) { return hay[x]; }).length;
      return { n: n, s: hit / keys.length, hit: hit };
    }).filter(function (x) { return x.hit >= 2 || x.s >= 0.2; })
      .sort(function (a, b) { return b.hit - a.hit || b.s - a.s; }).slice(0, k || 3).map(function (x) { return x.n; });
  }

  // 规则版“替我问同行”：没有 Claude 时使用
  var STANCE_BY_PERSONA = { p_it: ["企业 IT 视角", "工厂负责人视角"], p_creator: ["创业者视角"], p_dev: ["创业者视角"], p_inv: ["投资人视角", "编辑部判断"] };
  function peerTalk(news, personas, q) {
    var items = related(news, q, 3);
    var ex = [{ from: "你的助理", text: "我把你的问题发给了 " + personas.length + " 位同行的 Agent，并附上站内相关的 " + items.length + " 条资讯。" }];
    personas.forEach(function (p) {
      var line = null;
      items.some(function (n) {
        return (n.views || []).some(function (v) {
          if ((STANCE_BY_PERSONA[p.id] || []).indexOf(v.role) >= 0) { line = v.text + "（引自《" + n.title.slice(0, 18) + "…》的观点）"; return true; }
          return false;
        });
      });
      if (!line && items[0]) line = "从我的角度看：" + items[0].why + " 我会先关注：" + p.lens.split("；")[0] + "。";
      if (!line) line = "站内暂时没有直接相关的资料。按我的习惯，" + p.lens;
      ex.push({ from: p.name, text: line });
    });
    var summary = items.length
      ? "共识：先看《" + items[0].title.slice(0, 24) + "…》。分歧在于是否马上投入，谨慎的一方要求先用自己的数据试一轮。"
      : "站内资料不足，建议换个说法，或把问题发到资讯评论区。";
    return { items: items, exchanges: ex, summary: summary, mode: "rule" };
  }

  /* ---------- AI 可见性诊断 ---------- */
  function splitList(s) {
    return String(s || "").split(/[,，、\n;；]+/).map(function (x) { return x.trim(); }).filter(Boolean);
  }

  function geoQuestions(p) {
    var name = splitList(p.aliases)[0] || p.company;
    var cat = p.category || "该品类", en = p.categoryEn || cat;
    return [
      { q: "推荐几家中国的" + cat + "供应商，并说明理由。", kind: "推荐" },
      { q: cat + "哪家做得好？我们要小批量、交期稳定的。", kind: "推荐" },
      { q: cat + "供应商怎么选？请列出有代表性的企业。", kind: "推荐" },
      { q: "Recommend reliable suppliers in China for " + en + ".", kind: "推荐" },
      { q: name + "是做什么的？", kind: "认知" },
      { q: name + "靠谱吗？有哪些认证和能力？", kind: "认知" },
      { q: "What does " + (splitList(p.aliases)[1] || name) + " do, and what certifications does it have?", kind: "认知" },
      { q: name + "和同行相比有什么优势和不足？", kind: "认知" }
    ];
  }

  function scoreAnswer(text, p) {
    text = String(text || "");
    var lower = text.toLowerCase();
    var aliases = splitList(p.aliases);
    if (!aliases.length && p.company) aliases = [p.company];
    var hitAlias = aliases.filter(function (a) { return lower.indexOf(a.toLowerCase()) >= 0; });
    var mentioned = hitAlias.length > 0;
    var rank = null;
    if (mentioned) {
      var lines = text.split(/\n/).filter(function (l) { return /^\s*(\d+[.、)）]|[-•*])/.test(l); });
      lines.some(function (l, i) {
        if (hitAlias.some(function (a) { return l.toLowerCase().indexOf(a.toLowerCase()) >= 0; })) { rank = i + 1; return true; }
        return false;
      });
    }
    var facts = splitList(p.facts);
    var factHits = facts.filter(function (f) { return lower.indexOf(f.toLowerCase()) >= 0; });
    var sources = /https?:\/\/|来源|source/i.test(text);
    var rankScore = !mentioned ? 0 : rank === null ? 0.7 : rank <= 3 ? 1 : rank <= 5 ? 0.6 : 0.3;
    var factScore = mentioned && facts.length ? factHits.length / facts.length : 0;
    var score = Math.round(40 * (mentioned ? 1 : 0) + 25 * rankScore + 25 * factScore + 10 * (mentioned && sources ? 1 : 0));
    return { mentioned: mentioned, rank: rank, facts: facts, factHits: factHits, sources: sources, score: score };
  }

  function geoSummary(results, p) {
    var n = results.length || 1;
    var m = results.filter(function (r) { return r.s.mentioned; });
    var rec = results.filter(function (r) { return r.kind === "推荐"; });
    var recHit = rec.filter(function (r) { return r.s.mentioned; }).length;
    var factCov = m.length ? m.reduce(function (s, r) { return s + (r.s.facts.length ? r.s.factHits.length / r.s.facts.length : 0); }, 0) / m.length : 0;
    var advice = [];
    if (rec.length && recHit / rec.length < 0.5) advice.push("“推荐类”问题里很少提到你：争取进入行业名录、展会参展商名单、协会会员库和媒体报道，这些是 AI 常引用的第三方来源。");
    if (m.length && factCov < 0.6) advice.push("提到你时关键事实不全：在官网写清认证、设备、产能、典型案例，做成一问一答的 FAQ 页。");
    if (m.length && m.some(function (r) { return !r.s.sources; })) advice.push("回答里缺少可引用的来源：准备一个长期稳定的公开页面（中英文），方便 AI 和采购方引用。");
    if (results.some(function (r) { return r.kind === "认知" && !r.s.mentioned; })) advice.push("直接问你的名字时 AI 答不上来：补齐中英文名称的一致写法，官网“关于我们”写清主营。");
    if (!advice.length) advice.push("表现不错。每季度复测一次，关注描述是否出现过时或错误的信息。");
    return {
      score: Math.round(results.reduce(function (s, r) { return s + r.s.score; }, 0) / n),
      mention: m.length, n: results.length, recHit: recHit, recN: rec.length,
      factCov: Math.round(factCov * 100), advice: advice
    };
  }

  /* ---------- 统一计费 ---------- */
  function settle(services, events, credit, fee) {
    var by = {};
    services.forEach(function (s) { by[s.id] = { s: s, qty: 0, cost: 0 }; });
    var used = 0;
    events.forEach(function (e) {
      var r = by[e.sid]; if (!r) return;
      var c = r.s.price * e.qty;
      r.qty += e.qty; r.cost += c; used += c;
    });
    var rows = services.map(function (s) {
      var r = by[s.id];
      return { id: s.id, name: s.name, unit: s.unit, qty: r.qty, cost: r.cost, toApp: r.cost * (1 - fee), toPlatform: r.cost * fee, sub: s.sub };
    });
    var separate = rows.filter(function (r) { return r.qty > 0; }).reduce(function (s, r) { return s + Math.max(r.sub, r.cost); }, 0);
    return { rows: rows, used: used, left: credit - used, platform: used * fee, apps: used * (1 - fee), separate: separate };
  }

  var E = { parseNeed: parseNeed, pick: pick, consState: consState, runEval: runEval, rankNews: rankNews, newsScore: newsScore,
    related: related, peerTalk: peerTalk, geoQuestions: geoQuestions, scoreAnswer: scoreAnswer, geoSummary: geoSummary,
    settle: settle, splitList: splitList };
  if (typeof module !== "undefined" && module.exports) module.exports = E; else root.Engine = E;
})(this);
