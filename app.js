import {openFunDetail} from './fun-detail.js?v=fun1';
import {connectChick} from './chick.js';
import {handLabel} from './hand-label.js?v=notes-b3';
import {openArcade} from './arcade.js?v=booth10';
import {play,guestbook,mountDetail} from './details.js?v=case2';
import {configureArchive,archiveCover,openArchive} from './archive.js?v=paper9';
import {openPosters} from './galleries.js?v=booth10';
import {openFilms,cameraSrc,studioRoute} from './film-booth.js?v=jianxu12';
const creator='hongkou-creator';

const main=document.querySelector('#main');
const menu=document.querySelector('.works-button');
const editLink=document.querySelector('.edit-entry');
const editorURL='https://feixi-playroom-studio.zakablondin.chatgpt.site/edit.html';
const brand=document.querySelector('.brand');
const announce=document.querySelector('#announcer');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const state={lastItem:'',from:null};
let films,all=[],coding=[],fun=[],view='',unmount=()=>{},back=()=>{},jump=()=>{};
const go=id=>{location.hash=id};

function portals(){
  const available={about:true,vibe:coding.length,social:all.some(p=>p.id===creator),film:true,fun:fun.length};
  const entries=[
    ['about','个人信息',archiveCover()],
    ['vibe','Vibe Coding',`<div class="code-file">
      <div class="code-base"></div>
      <div class="sample-paper paper-a"><img alt=""></div>
      <div class="sample-paper paper-b"><img alt=""></div>
      <div class="code-face"><small>HKC &nbsp; / &nbsp; 02</small><b>VIBE<br>CODING</b><i>✳</i>
      <span class="code-bar"></span></div>
      <svg class="cursor-art" viewBox="0 0 26 32" aria-hidden="true"><path fill="#161519" d="M2 1h3v3h3v3h3v3h3v3h3v3h3v3h3v3h-9v3h2v3h2v3h-6v-3h-2v-3H8v-3H6v2H4v2H2Z"/><path fill="#fff" d="M4 5h1v2h3v3h3v3h3v3h3v3h-6v3H9v-3H7v1H6v1H4Z"/></svg>
    </div>`],
    ['social','自媒体增长',`<span class="chick creator-chick"></span>`],
    ['film','AIGC 影视',`<div class="instant-camera"><img src="${cameraSrc}" alt="" draggable="false"><span class="camera-glow"></span><span class="lens-sheen"></span></div>`],
    ['fun','纯做着玩',`<div class="pocket-arcade"><img src="./assets/arcade-glitch.webp" alt="" draggable="false"><i></i></div>`]
  ].filter(([id])=>available[id]);
  return entries.map(([id,label,content],i)=>{
    const offset=i-(entries.length-1)/2;
    const placement=entries.length===5?'':`;--x:${offset*91}%;--y:${4*offset**2-3}%;--r:${8*offset}deg`;
    return `<button class="portal portal-${id}" data-go="${id}" style="--n:${i}${placement}" aria-label="${label}">
    <div class="portal-body"><div class="portal-art" aria-hidden="true">${content}</div>
    <span class="portal-title" id="tag-${id}" aria-hidden="true">${handLabel(label)}</span></div></button>`;
  }).join('');
}

function home(opened){
  main.innerHTML=`<section class="home ${opened?'opened restored':''}" aria-label="虹口小鸡的互动作品集">
    <div class="ghost-type" aria-hidden="true"><img src="./assets/look-this-backdrop.webp" alt="" draggable="false"></div>
    <p class="home-kicker">A LITTLE IDEA, MADE REAL.</p><h1 class="home-title">OPEN IT!</h1>
    <div class="portals" role="group" aria-label="作品分类" ${opened?'':'inert'}>${portals()}</div>
    <button class="cube-button" aria-label="展开作品"><span class="cube-stack"><img class="cube-empty" src="./assets/mystery-cube.png" alt="" fetchpriority="high" draggable="false"><img class="cube-filled" src="./assets/cube-filled.webp" alt="" fetchpriority="high" draggable="false"></span></button>
    <div class="game-caption">Wow <em>?</em></div>
    <div class="player-base"><img class="ground" src="./assets/grass-platform.webp" alt="" draggable="false"><button class="player" aria-label="让小鸡跳起来"><i class="chick" aria-hidden="true"></i></button></div>
    <footer class="home-footer">
      <button class="portfolio-stamp guestbook-entry" aria-label="打开留言站"><small>LEAVE A LITTLE HELLO</small><b>留言站 <span aria-hidden="true">↗</span></b></button></footer>
    </section>`;
  const scene=main.firstElementChild,player=scene.querySelector('.player'),box=scene.querySelector('.cube-button');
  const rack=scene.querySelector('.portals');
  rack.querySelectorAll('.sample-paper img').forEach((img,i)=>{
    const poster=coding[1-i]||coding[0];
    img.src=poster.coverUrl||'./assets/'+poster.id+'.webp';
  });
  const timers=[];
  let locked=false;
  function controls(){
    const text=opened?'收起作品':'展开作品';
    menu.textContent=text+(opened?' ×':' ↗');
    menu.setAttribute('aria-expanded',opened);
    box.setAttribute('aria-expanded',opened);
    box.setAttribute('aria-label',text);
    player.setAttribute('aria-label','让小鸡跳起来，'+text);
    scene.querySelector('.home-title').setAttribute('aria-hidden',String(opened));
    scene.querySelector('.home-kicker').setAttribute('aria-hidden',String(opened));
    rack.inert=!opened;
  }
  const size=()=>{
    const icon=scene.querySelector('.mini-archive');
    icon.style.setProperty('--mini',icon.parentElement.offsetWidth/340);
  };
  const observer=new ResizeObserver(size);
  observer.observe(scene.querySelector('.portal-about .portal-art'));size();controls();
  const motion=connectChick(scene,state,toggle,()=>locked);
  function toggle(){
    if(locked)return;
    locked=true;
    scene.classList.remove('restored');
    const hit=motion.leap();
    player.classList.add('jump');
    play('jump');
    timers.push(setTimeout(()=>{
      opened=!opened;
      box.classList.add('bump');
      scene.classList.toggle('opened',opened);
      scene.classList.toggle('folding',!opened);
      if(opened)play('open');
      view=opened?'works':'';
      history.replaceState(null,'',location.pathname+location.search+(opened?'#works':''));
      controls();
      announce.textContent=opened?'作品已展开。'+[...rack.children].map(b=>b.getAttribute('aria-label')).join('、'):'已收起作品';
    },hit));
    timers.push(setTimeout(()=>{
      player.classList.remove('jump');box.classList.remove('bump');
      scene.classList.remove('folding');locked=false;motion.land();
    },reduced.matches?50:Math.max(hit*2+58,hit+510)));
  }
  back=()=>{if(opened)toggle()};
  menu.onclick=box.onclick=jump=toggle;
  scene.querySelector('.guestbook-entry').onclick=guestbook;
  rack.querySelectorAll('button').forEach(el=>{
    el.onclick=()=>{
      if(!opened)return;
      state.lastItem=el.dataset.go;
      state.from=el.querySelector('.portal-art').getBoundingClientRect();
      play();go(state.lastItem);
    };
  });
  if(opened && state.lastItem && matchMedia('(hover:none)').matches===false && document.body.matches(':focus-within')){
    rack.querySelector('[data-go="'+state.lastItem+'"]')?.focus({preventScroll:true});
  }
  return ()=>{observer.disconnect();motion.cleanup();timers.forEach(clearTimeout)};
}

function linkEditor(section){
  const direct=typeof section==='string';
  editLink.href=editorURL+(direct?'#'+encodeURIComponent(section)+'/main':'');
}
function route(){
  const inStudio=location.hash===studioRoute;
  const hash=inStudio?'film':location.hash.slice(1),previous=view;
  if(hash==='main'){main.tabIndex=-1;main.focus();return}
  const id=new URLSearchParams(hash).get('project');
  const project=all.find(p=>p.id===(hash==='social'?creator:id));
  if((!project&&(id||hash==='social'))||(hash==='vibe'&&!coding.length)||(hash==='fun'&&!fun.length)){
    history.replaceState(null,'','#works');
    return route();
  }
  const section=project?.id || ({about:'about',film:'film',fun:state.lastGame,vibe:state.lastProject})[hash];
  linkEditor(section);
  unmount();
  view=hash;
  menu.removeAttribute('aria-expanded');
  main.innerHTML='';
  document.title='虹口小鸡 · PLAYROOM';
  window.scrollTo(0,0);
  document.body.dataset.scene=project?'detail':hash;
  const origin=state.from;
  state.from=null;
  if(!project && !['about','vibe','film','fun'].includes(hash)){
    view=hash==='works'?'works':'';
    unmount=home(view==='works');
    return;
  }
  const isProject=project && project.id!==creator;
  const inArcade=Boolean(isProject&&fun.includes(project));
  const name=project?(isProject?project.title:'自媒体增长'):({about:'个人信息',vibe:'Vibe Coding',film:inStudio?'剪序 · '+films.workTitle:'AIGC 影视',fun:'纯做着玩'})[hash];
  if(project){
    if(inArcade)state.lastGame=project.id;
    else if(isProject)state.lastProject=project.id;
    unmount=inArcade?openFunDetail(main,project,fun,play):mountDetail(project,isProject?coding:all,'vibe');
  }else if(hash==='about')unmount=openArchive(main,origin,{coding,hasSocial:all.some(p=>p.id===creator),cameraSrc,hasGames:fun.length>0});
  else if(hash==='vibe')unmount=openPosters(main,coding,state,play,previous.startsWith('project='));
  else if(hash==='fun')unmount=openArcade(main,origin,fun,state,play,previous.startsWith('project='),guestbook);
  else unmount=openFilms(main,origin,play,films,inStudio);
  menu.textContent=inArcade?'← 返回纯做着玩':isProject?'← 返回 Vibe Coding':'← 返回作品集';
  back=menu.onclick=()=>go(inArcade?'fun':isProject?'vibe':'works');
  announce.textContent=name;
  document.title=project?.id===creator ? project.title+' · 自媒体增长' : name+' · 虹口小鸡';
}

async function init(){
  const response=await fetch('./portfolio.json?v='+Date.now(),{cache:'no-store'});
  if(!response.ok)throw Error('无法读取作品清单');
  const content=await response.json();
  all=content.projects;
  const lists={fun:content.arcade,vibe:all.map(p=>p.id).filter(id=>id!==creator&&!content.arcade.includes(id))};
  films=content.films;
  configureArchive(content.profile);
  const localDirs=['drawing-review-assistant','quote-engine','five-more-minutes','kb-permission-demo','meeting-term-fixer','qingsuan-demo','story-without-you-demo','woshangquan-radar'];
  const localURL=str=>{
    if(!str)return str;
    const url=new URL(str,location.href);
    if(url.hostname.toLowerCase()!=='frierenyue.github.io')return str;
    const folder=url.pathname.split('/')[1];
    if(url.pathname==='/yue-playroom/proofeed/')return new URL('./proofeed/',location.href).href;
    return localDirs.includes(folder)?new URL('./demos'+url.pathname+url.search+url.hash,location.href).href:str;
  };
  for(const p of all){
    p.link=localURL(p.link);
    for(const item of p.caseStudy?.sources||[])if(item.url)item.url=localURL(item.url);
  }
  const byId=new Map(all.map(p=>[p.id,p]));
  fun=lists.fun.map(id=>byId.get(id));
  coding=lists.vibe.map(id=>byId.get(id));
  state.lastGame=fun[0]?.id;
  state.lastProject=coding[0]?.id;
  const focus=new URLSearchParams(location.search).get('focus');
  if(coding.some(p=>p.id===focus))state.lastProject=focus;
  if(fun.some(p=>p.id===focus))state.lastGame=focus;
  // The carousel can change its highlighted project without changing the URL.
  for(const event of ['focus','click','contextmenu','auxclick']){
    editLink.addEventListener(event,()=>{if(view==='vibe')linkEditor(state.lastProject);if(view==='fun')linkEditor(state.lastGame)});
  }
  window.addEventListener('hashchange',route);
  window.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Escape'){e.preventDefault();back()}
    if((view===''||view==='works')&&e.code==='Space'&&!e.repeat&&!e.target.closest('.portal, .guestbook-entry, .sound, a')){
      e.preventDefault();jump();
    }
  });
  brand.onclick=e=>{e.preventDefault();go('')};
  document.querySelector('.skip').onclick=e=>{
    e.preventDefault();
    main.tabIndex=-1;main.focus({preventScroll:true});
  };
  route();
}
init().catch(err=>{
  console.error(err);
  main.innerHTML='<p class="initial-loading" role="alert">暂时无法打开作品集。<button onclick="location.reload()">重新加载</button></p>';
});

// A previous tab may have saved new copy while this page was suspended.
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
