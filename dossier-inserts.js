// The black print is the front cover. Every sheet beneath it is a live destination.
const pages=[
  {key:'vibe',label:'Vibe Coding',available:o=>o.coding.length},
  {key:'social',label:'自媒体增长',available:o=>o.hasSocial},
  {key:'film',label:'AIGC 影视',available:()=>true},
  {key:'fun',label:'纯做着玩',available:o=>o.hasGames}
];
function composePrint(page,options,byline,index,total){
  const sheet=document.createElement('div');
  sheet.className='dossier-poster section-print print-'+page.key;
  sheet.setAttribute('aria-hidden','true');
  const scene={
    vibe:`<div class="dev-graph"></div><b class="dev-title">VIBE<br>CODING</b><i class="dev-sun">✳</i>
      <div class="dev-window rear"><img alt=""></div><div class="dev-window front"><img alt=""></div>
      <svg class="dev-cursor" viewBox="0 0 26 32"><path fill="#101111" d="M2 1h3v3h3v3h3v3h3v3h3v3h3v3h3v3h-9v3h2v3h2v3h-6v-3h-2v-3H8v-3H6v2H4v2H2Z"/><path fill="#fff" d="M4 5h1v2h3v3h3v3h3v3h3v1h-6v3H9v-3H7v1H6v1H4Z"/></svg>`,
    social:`<div class="social-head">Social<span>✴</span></div>
      <div class="social-rays"></div><span class="chick creator-chick paper-chick"></span>
      <svg class="heart-note" viewBox="0 0 64 52"><path fill="#ed302a" d="M0 0H64V40H33L20 52V40H0Z"/><path fill="#fff8de" d="M18 11h4V7h7v4h6V7h7v4h4v9h-4v4h-4v4h-4v4h-4v-4h-4v-4h-4v-4h-4Z"/></svg>
      <span class="social-spark">✦</span><span class="social-spark small">✦</span>`,
    film:`<div class="cinema-sky"></div><b class="cinema-title">Cinema</b>
      <div class="viewfinder"><i></i><i></i><i></i><i></i></div>
      <img class="film-cam" alt=""><span class="film-flare">✦</span>
      <div class="film-edge"><span>● REC</span><span>24 FPS</span></div>`,
    fun:`<div class="arcade-sunset"></div><div class="arcade-floor"></div>
      <b class="pixel-title">ARCADE</b><i class="star-a">✦</i><i class="star-b">✦</i>
      <img class="print-machine" src="./assets/arcade-glitch.webp" alt="">`
  };
  sheet.innerHTML=`<div class="print-face">
    <div class="print-byline"><span></span><b>0${index} / 0${total}</b></div>
    ${scene[page.key]}
    <div class="print-foot"><strong>${page.label}</strong><svg viewBox="0 0 30 30"><path d="M5 25 25 5M5 5h20v20" stroke="currentColor" fill="none" stroke-width="3"/></svg></div>
  </div>`;
  sheet.querySelector('.print-byline span').textContent=byline;
  if(page.key==='vibe')sheet.querySelectorAll('.dev-window img').forEach((image,i)=>{
    const project=options.coding[1-i]||options.coding[0];
    image.src=project.coverUrl||'./assets/'+project.id+'.webp';
  });
  if(page.key==='film')sheet.querySelector('.film-cam').src=options.cameraSrc;
  return sheet;
}

function buildBook(paper,options,byline,reduced){
  const cover=paper.querySelector('.dossier-poster');
  const deck=document.createElement('div');
  deck.className='print-book';
  deck.setAttribute('role','group');
  deck.setAttribute('aria-label','作品海报');
  cover.before(deck);
  cover.setAttribute('aria-hidden','true');
  const list=pages.filter(item=>item.available(options));
  const leaves=[cover,...list.map((p,i)=>composePrint(p,options,byline,i+1,list.length))];
  deck.append(paper.querySelector('.dossier-poster-under'),...leaves,paper.querySelector('.dossier-clip'),paper.querySelector('.dossier-smile'));
  const open=document.createElement('button');
  open.className='print-open';
  open.type='button';
  deck.append(open);
  const tabs=list.map(({key,label},i)=>{
    const tab=document.createElement('button');
    tab.type='button';
    tab.className='print-tab tab-'+key;
    tab.setAttribute('aria-label','翻到'+label);
    tab.textContent='0'+(i+1);
    tab.style.setProperty('--rank',i);
    deck.append(tab);
    return tab;
  });
  let current=0,clock,resetClock,transition,gesture,swiped=false;
  function stop(){
    clearTimeout(clock);clearTimeout(resetClock);
  }
  function draw(next,animate=true){
    stop();
    next=Math.max(0,Math.min(list.length,next));
    if(current===next&&animate)return;
    transition?.cancel();
    const prev=current;
    current=next;
    const front=leaves[next],old=leaves[prev];
    leaves.forEach(leaf=>{leaf.hidden=leaf!==front;leaf.style.zIndex='2'});
    tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i+1===current)));
    open.setAttribute('aria-label',current?'打开'+list[current-1].label:'翻开作品海报');
    deck.dataset.page=current?list[current-1].key:'cover';
    if(!animate||reduced.matches)return;
    const forward=next>prev;
    const turning=forward?old:front;
    old.hidden=false;
    turning.style.zIndex='3';
    transition=turning.animate([
      {transform:'perspective(1800px) rotateY(0deg)',filter:'brightness(1)'},
      {transform:'perspective(1800px) rotateY(-40deg) skewY(-1.6deg)',filter:'brightness(.8)',offset:.54},
      {transform:'perspective(1800px) rotateY(-91deg) skewY(-3deg)',filter:'brightness(.54)'}
    ],{duration:470,easing:'cubic-bezier(.32,.02,.27,1)',direction:forward?'normal':'reverse'});
    transition.onfinish=()=>{old.hidden=true;transition=null};
  }
  function nextPage(){
    draw(current+1);
    if(current<list.length&&!reduced.matches)clock=setTimeout(nextPage,2800);
  }
  const mouse=e=>e.pointerType==='mouse'||e.pointerType==='pen';
  deck.onpointerenter=e=>{
    if(!mouse(e))return;
    clearTimeout(resetClock);
    if(current===0)nextPage();
  };
  deck.onpointerleave=e=>{
    if(!mouse(e))return;
    stop();
    if(!deck.querySelector(':focus-visible'))resetClock=setTimeout(()=>draw(0),210);
  };
  deck.onfocusin=stop;
  deck.onfocusout=e=>{if(!deck.contains(e.relatedTarget)&&!deck.matches(':hover'))draw(0)};
  tabs.forEach((tab,i)=>{
    tab.onpointerenter=e=>{if(mouse(e))draw(i+1)};
    tab.onclick=()=>draw(i+1);
  });
  deck.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const turns={ArrowRight:current+1,ArrowLeft:current-1,Home:0,End:list.length,Escape:0};
    if(!(e.key in turns))return;
    e.preventDefault();draw(turns[e.key]);
    if(e.target!==open)open.focus({preventScroll:true});
  };
  open.onpointerdown=e=>{
    stop();swiped=false;
    if(e.isPrimary){gesture={x:e.clientX,y:e.clientY};open.setPointerCapture(e.pointerId)}
  };
  open.onpointerup=e=>{
    if(!gesture)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    gesture=null;
    if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)){
      swiped=true;draw(current+(dx<0?1:-1));
    }
  };
  open.onpointercancel=()=>{gesture=null};
  open.onclick=e=>{
    if(swiped&&e.detail){swiped=false;return}
    if(!current){draw(1);return}
    stop();location.hash=list[current-1].key;
  };
  deck.onclick=e=>e.stopPropagation();
  draw(0,false);
  return {reset:()=>draw(0),destroy(){stop();transition?.cancel()}};
}

export function attachInserts(sheet,options,byline,reduced){
  const paper=sheet.querySelector('.dossier-paper');
  const sticker=paper.querySelector('.dossier-sticker');
  const book=buildBook(paper,options,byline,reduced);
  sticker.insertAdjacentHTML('beforeend','<button class="charm-trigger" aria-expanded="false" aria-controls="ip-charm" aria-label="查看魔法师和小鸡拼豆挂件"></button>');
  paper.insertAdjacentHTML('beforeend',`
    <div id="ip-charm" class="charm-pack" aria-hidden="true">
      <div class="charm-wrap"><div class="charm-header"><b></b><small>HONGKOU CHICK<br>PLAYROOM &nbsp; 001</small></div>
      <img class="bead-wizard" src="./assets/frieren-bead-charm.webp" alt="白帽魔法师托着戴紫帽的小鸡，拼豆钥匙挂件" draggable="false">
      <div class="charm-end">A LITTLE IDEA, MADE REAL. &nbsp; ✷</div></div>
    </div>`);
  const charm=sticker.querySelector('button'),pack=paper.querySelector('.charm-pack');
  pack.querySelector('b').textContent=byline+'.';
  pack.onclick=e=>{e.stopPropagation();toggle(false)};
  pack.append(sticker.querySelector('.folder-snack').cloneNode(true));
  function toggle(on){
    if(on)book.reset();
    paper.classList.toggle('pinned',on);
    charm.setAttribute('aria-expanded',String(on));
    pack.setAttribute('aria-hidden',String(!on));
  }
  const isOpen=()=>paper.classList.contains('pinned');
  charm.onpointerenter=e=>{if(e.pointerType==='mouse')toggle(true)};
  charm.onpointerleave=e=>{if(e.pointerType==='mouse')toggle(false)};
  charm.onfocus=()=>{if(charm.matches(':focus-visible'))toggle(true)};
  charm.onblur=()=>toggle(false);
  charm.onclick=e=>{e.stopPropagation();toggle(e.pointerType==='mouse'||!isOpen())};
  charm.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();toggle(false)}};
  return {close(){const wasOpen=isOpen();toggle(false);return wasOpen},destroy:book.destroy};
}
