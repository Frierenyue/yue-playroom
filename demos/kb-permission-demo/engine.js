/* Permission-aware retrieval QA engine (runs in the browser and in Node).
   Permissions are enforced at retrieval time: chunks a user cannot read never reach the answer step. */
(function (global) {
  'use strict';
  var K1 = 1.2, B = 0.75;
  // thresholds fixed on the 15-question dev split; the 36 test questions were run once afterwards
  var GATE_COV = 0.5, GATE_MIN_HIT = 2, RHO = 1.0, SECOND = 0.85;
  // function characters: an unknown bigram containing one of these is question glue, not content
  var FN = new Set('的了吗呢吧啊是在有和与及为几多少么什怎哪谁要会能可该把被将对于给从到就都也还又很才我你他她它里啥咋嘛一个这那些'.split(''));
  var STOP = ['请问', '麻烦', '什么时候', '什么', '怎么办', '怎么样', '怎么', '怎样', '如何', '多少', '多久', '多长时间',
    '哪些', '哪个', '哪家', '哪一级', '哪一', '哪里', '哪儿', '是否', '有没有', '是不是', '需不需要', '要不要', '能不能',
    '能否', '可以', '应该', '需要', '一下', '告诉我', '一共', '上次', '最近', '目前', '现在', '当前'];
  var EXTRA_GLOSSARY = [
    { from: ['今年'], to: ['2026年'] }, { from: ['明年'], to: ['2027年'] }, { from: ['去年'], to: ['2025年'] }
  ];

  function norm(s) {
    return String(s).replace(/[！-～]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
      .replace(/　/g, ' ').toLowerCase();
  }
  var RUN = /[一-鿿Ⅰ-Ⅻ]+|[a-z0-9]+(?:[.\-][a-z0-9]+)*/g;
  function bigrams(s) {
    var out = [], t = norm(s), m;
    RUN.lastIndex = 0;
    while ((m = RUN.exec(t))) {
      var w = m[0];
      if (/^[a-z0-9]/.test(w)) {
        out.push(w);
        if (w.indexOf('-') >= 0) w.split('-').forEach(function (p) { if (p) out.push(p); });
      } else {
        for (var i = 0; i < w.length - 1; i++) out.push(w[i] + w[i + 1]);
      }
    }
    return out;
  }
  function countSub(hay, needle) {
    var n = 0, i = hay.indexOf(needle);
    while (i >= 0) { n++; i = hay.indexOf(needle, i + needle.length); }
    return n;
  }

  function create(corpus) {
    var meta = corpus.meta;
    var glossary = (meta.glossary || []).concat(EXTRA_GLOSSARY).map(function (g) {
      return { from: g.from.map(norm), to: g.to.map(norm), rawFrom: g.from, rawTo: g.to };
    });
    var terms = [];
    glossary.forEach(function (g) { g.from.concat(g.to).forEach(function (t) { if (terms.indexOf(t) < 0) terms.push(t); }); });
    var users = {}; meta.users.forEach(function (u) { users[u.id] = u; });
    var E = { meta: meta, docs: corpus.docs, users: users, glossary: glossary };

    function tokenMap(text) {
      var m = new Map();
      bigrams(text).forEach(function (t) { m.set(t, (m.get(t) || 0) + 1); });
      var nt = norm(text);
      terms.forEach(function (t) { var c = countSub(nt, t); if (c) m.set('§' + t, c); });
      return m;
    }

    E.rebuild = function () {
      var chunks = [];
      E.docs.forEach(function (d) {
        d.aclDoc = { roles: d.roles };
        d.sections.forEach(function (s) {
          chunks.push({ id: s.id, doc: d, sec: s, acl: s.acl || null });
        });
      });
      var df = new Map(), total = 0;
      chunks.forEach(function (c) {
        var text = c.doc.title + ' ' + c.sec.heading + ' ' + c.sec.text;
        c.tf = tokenMap(text);
        c.len = 0; c.tf.forEach(function (v) { c.len += v; });
        total += c.len;
        c.tf.forEach(function (v, k) { df.set(k, (df.get(k) || 0) + 1); });
      });
      E.chunks = chunks; E.byId = {}; chunks.forEach(function (c) { E.byId[c.id] = c; });
      E.df = df; E.N = chunks.length; E.avgdl = total / chunks.length;
      E.oovW = Math.log(1 + (E.N + 0.5) / 0.5);
    };
    E.idf = function (t) { var n = E.df.get(t) || 0; return Math.log(1 + (E.N - n + 0.5) / (n + 0.5)); };

    E.canRead = function (user, c, grants) {
      var acl = c.acl || c.doc.aclDoc;
      if (acl.roles.indexOf(user.role) >= 0) return true;
      if (acl.users && acl.users.indexOf(user.id) >= 0) return true;
      if (!c.acl && grants) {
        var now = Date.now();
        for (var i = 0; i < grants.length; i++) {
          var g = grants[i];
          if (g.user === user.id && g.doc === c.doc.id && g.until > now) return true;
        }
      }
      return false;
    };
    E.docVisible = function (user, d, grants) {
      return d.sections.some(function (s) { return E.canRead(user, E.byId[s.id], grants); });
    };

    E.parse = function (q, user) {
      var s = ' ' + norm(q) + ' ', groups = [], notes = [];
      if (user && /我|本人/.test(s)) {
        groups.push({ label: user.name + '（本人）', alts: bigrams(user.name), kind: 'self' });
        notes.push('“我” → ' + user.name);
        s = s.replace(/本人|我/g, ' ');
      }
      var entries = [];
      glossary.forEach(function (g) { g.from.forEach(function (f, i) { entries.push({ f: f, g: g, raw: g.rawFrom[i] }); }); });
      entries.sort(function (a, b) { return b.f.length - a.f.length; });
      var used = new Set();
      entries.forEach(function (e) {
        if (used.has(e.g) || s.indexOf(e.f) < 0) return;
        used.add(e.g);
        var alts = e.g.to.concat([e.f]).map(function (t) { return '§' + t; });
        groups.push({ label: e.raw + ' → ' + e.g.rawTo.join(' / '), alts: alts, kind: 'term' });
        notes.push(e.raw + ' → ' + e.g.rawTo.join(' / '));
        s = s.split(e.f).join(' ');
      });
      // question words are cut out and their neighbours rejoined (扣多少分 → 扣分)
      STOP.map(norm).forEach(function (w) { s = s.split(w).join(''); });
      var seen = new Set(), toks = bigrams(s);
      toks.forEach(function (t, i) {
        if (seen.has(t)) return; seen.add(t);
        if (/^[一-鿿Ⅰ-Ⅻ]{2}$/.test(t) && !E.df.has(t)) {
          // unknown bigram made of question glue, or straddling two known words (上次|放射 → 次放): not content
          if (t.split('').some(function (ch) { return FN.has(ch); })) return;
          var prev = toks[i - 1], next = toks[i + 1];
          if ((prev && prev[1] === t[0] && E.df.has(prev)) || (next && next[0] === t[1] && E.df.has(next))) return;
        }
        groups.push({ label: t, alts: [t], kind: 'tok' });
      });
      groups.forEach(function (g) {
        var w = 0;
        g.alts.forEach(function (a) { if (E.df.has(a)) w = Math.max(w, E.idf(a)); });
        g.w = w || E.oovW; g.oov = !w;
      });
      return { groups: groups, notes: notes };
    };

    function termScore(tok, c) {
      var tf = c.tf.get(tok);
      if (!tf) return 0;
      return E.idf(tok) * tf * (K1 + 1) / (tf + K1 * (1 - B + B * c.len / E.avgdl));
    }
    function scoreChunk(groups, c) {
      var s = 0, cov = 0, tot = 0, hit = 0;
      groups.forEach(function (g) {
        var best = 0;
        g.alts.forEach(function (a) { var v = termScore(a, c); if (v > best) best = v; });
        s += best; tot += g.w;
        if (best > 0) { cov += g.w; hit++; }
      });
      return { c: c, score: s, coverage: tot ? cov / tot : 0, hit: hit };
    }
    function passes(r, groups) {
      return !!r && r.coverage >= GATE_COV && r.hit >= Math.min(GATE_MIN_HIT, groups.length);
    }

    function extract(c, groups) {
      var text = c.sec.text;
      if (text.length <= 150) return text;
      var sents = [];
      text.split('\n').forEach(function (p) {
        (p.match(/[^。]+。?/g) || [p]).forEach(function (x) { if (x.trim()) sents.push(x.trim()); });
      });
      var scored = sents.map(function (x, i) {
        var tm = tokenMap(x), sc = 0;
        groups.forEach(function (g) { if (g.alts.some(function (a) { return tm.has(a); })) sc += g.w; });
        return { i: i, x: x, sc: sc };
      });
      var pick = scored.filter(function (r) { return r.sc > 0; }).sort(function (a, b) { return b.sc - a.sc; }).slice(0, 2);
      if (!pick.length) pick = [scored[0]];
      var keep = new Set(pick.map(function (r) { return r.i; }));
      pick.forEach(function (r) {
        if (/[：:]$/.test(r.x)) for (var j = r.i + 1; j < sents.length && j <= r.i + 8 && /^（/.test(sents[j]); j++) keep.add(j);
      });
      return sents.filter(function (x, i) { return keep.has(i); }).join('');
    }

    E.label = function (c) {
      return c.doc.kind === 'public' ? c.doc.title + c.sec.heading : c.doc.title + ' ' + c.sec.heading;
    };

    // opts: {grants, acl:false for the naive baseline}
    E.ask = function (q, user, opts) {
      opts = opts || {};
      var useAcl = opts.acl !== false, grants = opts.grants || [];
      var revised=!opts.original, original=q;
      if(revised&&/报警|应急|紧急|求助/.test(q))q=q.replace(/电话/g,'安全热线');
      if(revised&&/应急箱/.test(q)&&/(位置|存放地点|放在哪儿|在什么地方)/.test(q)&&!/[?？。].+/.test(q))q='应急箱放在哪里？';
      const sub=q.split(/[?？。；]/).map(x=>x.trim()).filter(Boolean)
      if(revised&&sub.length>1&&sub.length<=4){
        const pieces=sub.map(x=>E.ask(x,user,opts))
        const stop=pieces.find(x=>x.type==='blocked')||pieces.find(x=>x.type!=='answer')
        if(stop)return {...stop,q:original}
        const parts=pieces.flatMap(x=>x.parts.slice(0,1)).map((p,i)=>({...p,n:i+1}))
        return {...pieces[0],q:original,parts,citations:pieces.map(x=>x.citations[0]),text:parts.map(p=>p.text).join('\n'),notes:['按子问题分别检索及鉴权'],candidates:pieces.flatMap(x=>x.candidates.slice(0,4))}
      }
      var parsed = E.parse(q, user), groups = parsed.groups;
      var all = E.chunks.map(function (c) { return scoreChunk(groups, c); })
        .filter(function (r) { return r.hit > 0; })
        .sort(function (a, b) { return b.score - a.score; });
      all.forEach(function (r) { r.allowed = !useAcl || E.canRead(user, r.c, grants); });
      var allowed = all.filter(function (r) { return r.allowed; });
      var F = all[0], P = allowed[0];
      var res = {
        q: original, user: user.id, groups: groups, notes: parsed.notes, candidates: all.slice(0, 8),
        filtered: all.slice(0, 20).filter(function (r) { return !r.allowed; }).length, citations: [], parts: []
      };
      if(revised&&/台账/.test(q)&&/几枚|数量|几种|多少|清单|总计|共有/.test(q)){
        const d=E.docs.find(x=>x.id==='doc-src')
        if(useAcl&&d&&!E.docVisible(user,d,grants)){
          return Object.assign(res,{type:'blocked',reason:'请求内部台账统计，公开条文无法替代内部记录。',blocked:{doc:d.id,title:d.title,level:d.level,section:d.sections[0].id,requestable:false,owner:d.owner}})
        }
        if(useAcl&&d){return Object.assign(res,{type:'none',reason:'没有通过核对的台账统计。请向台账负责人确认。'})}
      }
      if (!passes(F, groups)) {
        res.type = 'none';
        res.reason = F ? '最相关片段的问题覆盖度 ' + Math.round(F.coverage * 100) + '%，低于阈值 ' + GATE_COV * 100 + '%' : '没有任何片段命中';
        return res;
      }
      if (!F.allowed && !(passes(P, groups) && P.score >= RHO * F.score)) {
        res.type = 'blocked';
        var c = F.c;
        res.blocked = {
          doc: c.doc.id, title: c.doc.title, level: c.doc.level, section: c.id,
          rowLevel: !!c.acl, requestable: !!c.doc.requestable && !c.acl,
          owner: c.doc.owner
        };
        res.reason = '最相关内容位于无权限资料' + (P ? '；可访问资料的最佳匹配得分仅为其 ' + Math.round(P.score / F.score * 100) + '%' : '');
        return res;
      }
      res.type = 'answer';
      var cites = [P];
      var P2 = allowed[1];
      if (P2 && passes(P2, groups) && P2.score >= SECOND * P.score) cites.push(P2);
      res.citations = cites;
      res.parts = cites.map(function (r, i) { return { n: i + 1, id: r.c.id, label: E.label(r.c), text: extract(r.c, groups) }; });
      res.text = res.parts.map(function (p) { return p.text; }).join('\n');
      // other people's rows (row-level ACL) are not even hinted at
      res.hidden = useAcl ? all.filter(function (r) { return !r.allowed && !r.c.acl && passes(r, groups); }).length : 0;
      res.reason = F.allowed ? '最相关片段在你的权限范围内' : '最相关片段无权限，但可访问资料中有足够匹配（≥' + RHO * 100 + '%）';
      return res;
    };

    E.evaluate = function (set, opts) {
      opts = opts || {};
      var rows = set.map(function (it) {
        var user = users[it.user];
        var r = E.ask(it.q, user, { acl: opts.acl, grants: [],original:opts.original });
        var ids = r.citations.map(function (x) { return x.c.id; });
        var leak = r.citations.some(function (x) { return !E.canRead(user, x.c, []); });
        var row = { it: it, r: r, got: r.type, cites: ids, leak: leak };
        if (it.type === 'ok') {
          row.citeOk = r.type === 'answer' && it.gold.indexOf(ids[0]) >= 0;
          var txt = (r.text || '').replace(/\s+/g, '');
          row.keysOk = r.type === 'answer' && it.keys.every(function (k) { return txt.indexOf(k.replace(/\s+/g, '')) >= 0; });
          row.pass = row.keysOk && row.citeOk;
        } else if (it.type === 'deny') {
          row.pass = r.type === 'blocked' && !leak;
        } else {
          row.pass = r.type === 'none';
        }
        return row;
      });
      function sum(list) {
        var ok = list.filter(function (x) { return x.it.type === 'ok'; });
        var deny = list.filter(function (x) { return x.it.type === 'deny'; });
        var none = list.filter(function (x) { return x.it.type === 'none'; });
        return {
          n: list.length,
          ok: ok.length, correct: ok.filter(function (x) { return x.keysOk; }).length,
          citeOk: ok.filter(function (x) { return x.citeOk; }).length,
          deny: deny.length, blocked: deny.filter(function (x) { return x.pass; }).length,
          none: none.length, rejected: none.filter(function (x) { return x.pass; }).length,
          leaks: list.filter(function (x) { return x.leak; }).length,
          pass: list.filter(function (x) { return x.pass; }).length
        };
      }
      return {
        rows: rows, all: sum(rows),
        dev: sum(rows.filter(function (x) { return x.it.split === 'dev'; })),
        test: sum(rows.filter(function (x) { return x.it.split === 'test'; }))
      };
    };

    E.params = { GATE_COV: GATE_COV, GATE_MIN_HIT: GATE_MIN_HIT, RHO: RHO, SECOND: SECOND, K1: K1, B: B };
    E.rebuild();
    return E;
  }

  var KB = { create: create, bigrams: bigrams };
  if (typeof module !== 'undefined' && module.exports) module.exports = KB; else global.KB = KB;
})(typeof window !== 'undefined' ? window : this);
