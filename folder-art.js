/** Decorative, data-backed artwork. Navigation and animation live in archive.js. */
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

const globe = '<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><ellipse cx="22" cy="22" rx="9" ry="19"/><path d="M3 22h38M7 11c9 5 21 5 30 0M7 33c9-5 21-5 30 0"/></svg>';
const smile = '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="23"/><path d="M16 32q14 23 28 0"/><path d="M23 20v4m14-4v4"/></svg>';
const paperclip = '<svg viewBox="0 0 38 113" aria-hidden="true"><path d="M12 91V19C12 2 33 2 33 19v74c0 23-29 23-29 0V20C4-5 26-6 26 17v69c0 12-11 12-11 0V27"/></svg>';
const barcode = '<span class="folder-barcode" aria-hidden="true"></span>';

function snack(name) {
  return `<div class="folder-snack" aria-hidden="true"><b>${name}</b><span class="snack-bubble">Good<br>Things<br>Always<br>With You.</span><img class="ip-mini" src="./assets/frieren-bead-charm.webp" alt=""><span class="snack-spark">✷</span><span class="snack-crunch">GOOD<br>IDEAS!</span>${barcode}</div>`;
}

function shippingLabel(settings, back = false) {
  return `<div class="folder-shipping ${back ? 'shipping-back' : ''}"><div class="shipping-head"><strong>${settings.name}</strong><span>PERSONAL<br>ARCHIVE</span><b>2026</b><span class="shipping-globe">${globe}</span></div><div class="shipping-sub"><span>Portfolio<br>Ideas. Works.</span><span>THINK / MAKE / EXPLORE</span><em>FILE<br>001</em></div><div class="shipping-title"><h2>${settings.title}</h2>${barcode}</div><div class="shipping-caption"><span>PERSONAL INFORMATION</span><span>${settings.name} · 0 0 1</span></div><div class="shipping-footer"><small>HANDLE WITH CURIOSITY<br>A LITTLE IDEA, MADE REAL.</small><span>↑↑ ▱ ♧ ♻</span></div></div>`;
}

function ledger(settings) {
  return `<div class="folder-ledger"><div class="ledger-head"><span>编号</span><span>名　称</span><span>页数</span><span>备注</span></div>${Array.from({length:10}, (_, index) => `<div class="ledger-row"><span>${index + 1}</span><span class="ledger-writing">${[settings.education, settings.internship, settings.skills][index] || ''}</span><span class="ledger-mark">${index < 3 ? ['01','02','03'][index] : ''}</span><span></span></div>`).join('')}</div>`;
}

function dossier(settings, cards, id = '', editing = false) {
  cards=cards.filter(card=>card.style!=='dossier');
  const find = expression => cards.find(card => expression.test(`${card.id} ${card.title}`));
  const profile = cards.find(card => card.id === 'profile') || find(/个人介绍|个人简介/i) || find(/^portrait\b/i);
  const education = find(/education|教育|学历|院校/i);
  const internship = find(/intern|实习/i);
  const skills = find(/skills|toolkit|技能|能力/i);
  const tags = String(skills?.tags || '').split(/[,，\r\n]+/).map(tag => tag.trim()).filter(Boolean);
  // Keep a tool name and its parenthetical note on the same line when possible.
  const skillLine = tag => {
    const parts=tag.split(/(\s+·\s+|、)/);
    return parts.map((word,i)=>i%2 ? '' :
      '<span class="skill-unit">'+escape(word+(parts[i+1]||''))+'</span>').join('');
  };
  const value = card => escape(card?.body?.trim() || '待补充');
  return `<div class="dossier-art" ${id ? `id="${id}"` : ''}>
    <div class="dossier-paper-stack" aria-hidden="true"></div><div class="dossier-paper">
      <div class="dossier-copy"><div class="dossier-profile dossier-section" data-folder-origin="profile"><span class="dossier-play">IDEAS IN PLAY ↗</span><h2 class="dossier-name">${settings.name}</h2><div class="dossier-title"><strong>${settings.title}</strong><span>PERSONAL FILE</span></div><div class="dossier-motto">THINK · MAKE · EXPLORE</div><div class="dossier-row dossier-name-row"><span>姓名<small>NAME</small></span><b class="dossier-hand">${settings.personalName??settings.name}</b>${editing?'<button class="dossier-name-edit" data-folder-edit="personalName" aria-label="编辑姓名" title="只修改这一行姓名">✎</button>':''}</div></div>
      <div class="dossier-details">
        <div class="dossier-row dossier-section" data-folder-origin="education"><span>${settings.education}<small>EDUCATION</small></span><p>${value(education)}</p></div>
        <div class="dossier-row dossier-section" data-folder-origin="internship"><span>${settings.internship}<small>EXPERIENCE</small></span><p>${value(internship)}</p></div>
        <div class="dossier-row dossier-skill-row dossier-section" data-folder-origin="skills"><span>${settings.skills}<small>SKILLS</small></span><div class="dossier-skills">${tags.length ? tags.map(tag => `<span><i aria-hidden="true">✓</i><span>${skillLine(tag)}</span></span>`).join('') : '<span>待补充</span>'}</div></div>
        <div class="dossier-row dossier-about"><span>个人简介<small>ABOUT</small></span><p>${value(profile)}</p></div>
      </div><div class="dossier-footer"><span class="dossier-globe">${globe}</span><span><b>${settings.name}</b><small>A LITTLE IDEA,<br>MADE REAL.</small></span><strong class="dossier-signature">${settings.name}</strong></div></div>
      <div class="dossier-sticker">${snack(settings.name)}</div>
      <div class="dossier-poster-under" aria-hidden="true"></div><div class="dossier-poster">${settings.photo?`<img class="dossier-photo" src="${settings.photo}" alt="我的照片" draggable="false">`:`<div class="poster-inner"><div class="poster-heading"><strong>${settings.name}.</strong><span>THINK<br>MAKE<br>EXPLORE</span></div><p class="poster-subtitle">A little idea, made real.</p><img class="poster-computer" src="./assets/folder-computer.svg" alt="绿色屏幕的复古电脑"><div class="poster-footer"><b>PERSONAL<br>INFORMATION</b><p>EDUCATION / EXPERIENCE / SKILLS<br>AND MORE …</p><span class="poster-globe">${globe}</span></div></div>`}${editing?`<button class="dossier-photo-edit" data-folder-edit="photo">${settings.photo?'更换我的照片':'＋ 上传我的照片'}</button>`:''}</div>
      <span class="dossier-clip">${paperclip}</span><span class="dossier-smile">${smile}</span><span class="dossier-blue-stamp">20<br>26</span><span class="dossier-fineprint">${settings.name} · PERSONAL ARCHIVE<br>A LITTLE IDEA, MADE REAL.</span>
    </div><span class="dossier-cloth">${settings.name}</span>
  </div>`;
}

export function dossierArtwork(settings,cards=[],editing=false) {
  return dossier(Object.fromEntries(Object.entries(settings).map(([key,value])=>[key,escape(value)])),cards,'',editing);
}

/** @param {{name:string,title:string,education:string,internship:string,skills:string}} settings
 * @param {Array<{id:string,title:string,body?:string,tags?:string}>} cards */
export function folderArtwork(settings, cards = []) {
  const safe = Object.fromEntries(Object.entries(settings).map(([key, value]) => [key, escape(value)]));
  return `<div class="folder-decoration decoration-left" aria-hidden="true"><span>GOOD<br>IDEAS<br>ROLL.</span><i>↗</i><span class="decoration-chick"><img src="./assets/frieren-bead-charm.webp" alt=""></span></div>
  <div class="folder-decoration decoration-right" aria-hidden="true"><span>Good<br>Things<br>Always<br>With You.</span></div><div class="folder-ground-shadow" aria-hidden="true"></div>
  <div id="folder-object" aria-hidden="true">
    <div class="folder-front folder-kraft"><span class="folder-corner-label">No.<b>0003.S</b><small>Ideas<br>Worth keeping.</small></span>${shippingLabel(safe)}${ledger(safe)}<div class="folder-ledger-foot"><span>档案号 <b>${safe.name}</b></span><span>年　月　日</span></div>${snack(safe.name)}<span class="folder-front-mark">✽</span><span class="folder-tiny-label"><strong>${safe.name}</strong>${barcode}</span><span class="folder-cloth front-cloth">${safe.name}</span></div>
    <div class="folder-back"><div id="folder-pull">${dossier(safe, cards)}</div><div class="folder-pocket folder-kraft"><span class="folder-button pocket-button"></span>${shippingLabel(safe, true)}<span class="folder-stamp">个人档案<br>请勿折阅</span><span class="folder-seam"></span><span class="folder-cloth back-cloth">${safe.name}</span></div><div id="folder-flap" class="folder-kraft"><span class="folder-button flap-button"></span></div><svg id="folder-string" viewBox="0 0 340 200" aria-hidden="true"><path d="M170 51c-18 5-18 18 0 20 19 0 17-18 0-20-6 24 7 49 0 81-15-1-18 18 0 20 17 0 18-16 0-20 4-34-4-60 0-81"/><path d="M169 70c3 17-3 39 1 65"/></svg></div>
    <div class="folder-edge edge-left"></div><div class="folder-edge edge-right"></div><div class="folder-edge edge-bottom"></div><div class="folder-edge edge-top"></div>
  </div>
  <div id="folder-reveal" aria-hidden="true">${dossier(safe, cards, 'folder-sheet')}</div><p id="folder-hint">拖动旋转 <span>·</span> 点击任意处打开</p><span id="folder-status" role="status" aria-live="polite" class="folder-sr-only"></span>`;
}
