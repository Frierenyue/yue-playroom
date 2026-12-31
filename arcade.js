import {gestures} from './galleries.js?v=booth10';
import {gameFrame} from './game-frame.js?v=booth10';

const wrap=(x,n)=>((x%n)+n)%n;
const clamp=(lo,x,hi)=>Math.max(lo,Math.min(hi,x));
const arrow='<svg viewBox="0 0 30 18" aria-hidden="true"><path fill="currentColor" d="M2 8h19l-4-6 11 7-11 7 4-6H2z"/></svg>';

// Enlarge the actual cabinet. Its screen stays part of the artwork throughout.
function enterScreen(scene,from){
  const entry=scene.querySelector('.crt-entry');
  const machine=entry.querySelector('.crt-machine');
  const {width:w,height:h}=scene.getBoundingClientRect();
  const mid=Math.min(h/565,w/390,1.5);
  const close=Math.max(w/218,h/230);
  const x=from?from.left+from.width*.49-w/2:0;
  const y=from?from.top+from.height*.445-h/2:0;
  const first=from?from.width/436:mid*.65;
  const fast='cubic-bezier(.18,.8,.28,1)';
  const time={duration:1220,fill:'both'};
  machine.animate([
    {transform:'translate('+x+'px,'+y+'px) rotate('+(from?16:0)+'deg) scale('+first+')',easing:fast},
    {transform:'scale('+mid+')',offset:.34,easing:'cubic-bezier(.55,.06,.38,1)'},
    {transform:'scale('+close+')',offset:1}
  ],time);
  // Blur the viewport layer to keep the scaled artwork lightweight.
  entry.animate([
    {opacity:1,filter:'blur(0px)'},{opacity:1,filter:'blur(0px)',offset:.41},
    {opacity:.94,filter:'blur(9px)',offset:.68},
    {opacity:0,filter:'blur(24px)'}
  ],time).onfinish=()=>entry.remove();
  scene.querySelector('.arcade-view').animate([
    {opacity:0},{opacity:1}
  ],{delay:740,duration:500,easing:'ease-out',fill:'backwards'});
}

export function openArcade(root,from,games,state,play,restore,guestbook){
  const count=games.length;
  const start=Math.max(0,games.findIndex(g=>g.id===state.lastGame));
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const bar=document.querySelector('.topbar');
  document.body.classList.add('dark');
  const nav=document.createElement('div');
  nav.className='arcade-links';
  nav.innerHTML='<a href="#">Home</a><a class="select-games" href="#works" title="返回作品集">Select Work</a><a href="#about">About Me</a>';
  const contact=document.createElement('button');
  contact.className='arcade-contact';
  contact.textContent='Contact Me';
  contact.onclick=guestbook;
  bar.append(nav);
  bar.querySelector('nav').prepend(contact);
  root.innerHTML=`<section class="game-shelf" aria-label="纯做着玩">
    <div class="arcade-view">
      <header class="game-heading"><h1>INTERACTION DESIGN</h1><p>Website &amp; Ux</p></header>
      <div class="gallery-stage game-stage" role="group" aria-label="拖动或用方向键切换作品，滚轮缩放，点击试玩">
        <div class="game-reel"></div>
      </div>
      <footer class="game-controls">
        <button data-step="-1" aria-label="上一个作品">${arrow}</button>
        <button class="game-motion"><i aria-hidden="true"></i><span></span></button>
        <button data-step="1" aria-label="下一个作品">${arrow}</button>
      </footer>
      <div class="game-stickers" aria-hidden="true">
        <span class="yellow-ticket"><small>DESIGN PORTFOLIO</small><b>⚠ JUST FOR FUN</b></span>
        <span class="white-ticket"><i>△</i><span><small>INTERACTIVE / HKC</small><b>PLAYROOM</b></span></span>
      </div>
    </div>
    <div class="crt-entry" aria-hidden="true"><div class="crt-machine">
      <img src="./assets/arcade-glitch.webp" alt="">
    </div></div>
  </section>`;
  const scene=root.firstElementChild;
  const find=s=>scene.querySelector(s);
  const stage=find('.game-stage'),reel=find('.game-reel'),motion=find('.game-motion');
  const opening=!restore&&!reduced.matches;
  if(opening)enterScreen(scene,from);
  else find('.crt-entry').remove();

  let position=start,target=start,scale=restore?(state.gameScale||1):1,zoom=scale;
  let paused=reduced.matches||count<2||(restore&&state.gamePaused===true),held=false,hover=false,keyFocus=false;
  let raf=0,last=performance.now(),resumeAt=last+(opening?1950:1300);
  let active=-1,unit=0;
  const go=index=>{
    state.lastGame=games[index].id;
    state.gameScale=scale;
    state.gamePaused=paused;
    play('open');
    location.hash='project='+encodeURIComponent(state.lastGame)+'&from=fun';
  };
  // Six evenly spaced positions wrap around the viewer. Only the rear, shaded
  // prints may repeat; there is exactly one interactive button for each game.
  const slots=[];
  const step=count<3?Math.PI:Math.PI/3;
  for(const [i,game] of games.entries()){
    const card=document.createElement('button');
    card.className='reel-game';
    card.setAttribute('aria-label','打开 '+game.title);
    card.setAttribute('aria-description',[game.kind,game.subtitle].filter(Boolean).join(' '));
    card.append(gameFrame(game));
    card.onclick=()=>go(i);
    card.onpointerenter=e=>{if(e.pointerType==='mouse')hover=true};
    card.onpointerleave=()=>{hover=false;request()};
    card.onfocus=()=>{
      if(!card.matches(':focus-visible'))return;
      keyFocus=true;
      target=position+wrap(i-position+count/2,count)-count/2;
      request();
    };
    card.onblur=()=>{keyFocus=false;request()};
    reel.append(card);
    slots.push({node:card,i,back:false});
    if(count>=3&&count<6){
      const back=document.createElement('span');
      back.className='reel-game back-print';
      back.setAttribute('aria-hidden','true');
      back.append(gameFrame(game));
      reel.append(back);
      slots.push({node:back,i,back:true});
    }
  }
  function draw(){
    const selected=wrap(Math.round(position),count);
    if(active!==selected){
      active=selected;
      state.lastGame=games[selected].id;
      for(const {node,i,back} of slots){
        if(back)continue;
        node.tabIndex=i===selected?0:-1;
        node.setAttribute('aria-current',String(i===selected));
      }
      if(keyFocus)reel.querySelector('[aria-current=true]').focus({preventScroll:true});
    }
    scene.classList.toggle('close-view',scale>1.12);
    const radius=unit*(count<3?.62:1.045);
    const depth=unit*3.65;
    for(const {node,i,back} of slots){
      let d=wrap(i-position+count/2,count)-count/2;
      if(back)d+=d<0?count:-count;
      const a=d*step,front=Math.cos(a),away=1-front;
      const visible=Math.abs(a)<Math.PI+.0001;
      node.hidden=!visible;
      if(!visible)continue;
      // Pitch the axis slightly so the two dark prints at the back sit higher.
      const x=radius*Math.sin(a),y=-radius*.125*away,z=-radius*away;
      const angle=a-.074;
      node.style.transform='translate(-50%,-50%) scale('+scale+') perspective('+depth+'px) translate3d('+x+'px,'+y+'px,'+z+'px) rotateX(-7deg) rotateY('+angle+'rad)';
      node.style.zIndex=String(Math.round(500+front*400));
      node.style.pointerEvents=front>.23&&!back?'auto':'none';
      node.style.setProperty('--exposure',clamp(.19,.44+.62*front,1));
      node.style.setProperty('--softness',Math.max(0,-front*3.1)+'px');
      node.style.opacity=back?String(clamp(0,(Math.PI-Math.abs(a))/.42,1)):'1';
    }
  }
  function resize(){
    const w=scene.clientWidth,h=scene.clientHeight;
    unit=Math.min(Math.max(w*(w/h<1?.59:.286),Math.min(w*.78,356)),h*.52,620);
    reel.style.setProperty('--frame-width',unit+'px');
    draw();
  }
  function request(){if(!raf)raf=requestAnimationFrame(tick)}
  function tick(now){
    raf=0;
    const dt=clamp(0,now-last,50);
    last=now;
    const spinning=!paused&&!held&&!hover&&!keyFocus;
    if(spinning&&now>resumeAt)target+=dt*.000245;
    const move=reduced.matches?1:1-Math.exp(-dt/121);
    if(!held)position+=(target-position)*move;
    scale+=(zoom-scale)*move;
    if(Math.abs(target-position)<.0003)position=target;
    if(Math.abs(zoom-scale)<.0003)scale=zoom;
    draw();
    if(spinning||position!==target||scale!==zoom)request();
  }
  function stepBy(dir){
    if(count===1)return;
    target=Math.round(target)+dir;
    resumeAt=performance.now()+3200;
    play();request();
  }
  function zoomBy(delta){
    zoom=clamp(.78,zoom+delta,1.32);
    resumeAt=performance.now()+1500;
    request();
  }
  function setMotion(){
    motion.setAttribute('aria-label',paused?'开始自动旋转':'暂停自动旋转');
    motion.title=(paused?'开始':'暂停')+'旋转 · 滚轮缩放';
    motion.classList.toggle('is-paused',paused);
    motion.querySelector('span').textContent=paused?'Play carousel':matchMedia('(pointer:coarse)').matches?'Pinch to Zoom':'Scroll to Zoom';
  }
  motion.onclick=()=>{paused=!paused;resumeAt=0;setMotion();request()};
  setMotion();
  if(count===1){
    find('.game-controls').hidden=true;
  }
  const detach=gestures(scene,{
    unit:()=>unit*scale,
    start(){held=true;target=position},
    move(delta){if(count>1)position+=delta;target=position;draw()},
    end(momentum){
      held=false;
      target=count===1?0:Math.round(position+momentum*.45);
      resumeAt=performance.now()+3500;request();
    },
    step:stepBy,zoom:zoomBy,pinch:true,
    enter(){go(active)}
  });
  const keyZoom=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented)return;
    if(['+','=','-','0'].includes(e.key)){
      e.preventDefault();zoomBy(e.key==='0'?1-zoom:e.key==='-'?-.12:.12);
    }
  };
  window.addEventListener('keydown',keyZoom);
  const observer=new ResizeObserver(resize);
  observer.observe(scene);resize();request();
  if(restore)reel.querySelector('[aria-current=true]')?.focus({preventScroll:true});
  return ()=>{
    detach();observer.disconnect();cancelAnimationFrame(raf);
    window.removeEventListener('keydown',keyZoom);
    nav.remove();contact.remove();
    document.body.classList.remove('dark');
  };
}
