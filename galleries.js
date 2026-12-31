import {printCover} from './vibe-cover.js?v=play7';

// The paper stack and the arcade share the same drag / swipe controls.
// Layout is calculated in card units so resizing never loses the current item.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const mod=(value,n)=>((value%n)+n)%n;
const clamp=(min,n,max)=>Math.max(min,Math.min(max,n));
const pad=n=>String(n).padStart(2,'0');
const arrow=`<svg width="25" height="18" viewBox="0 0 25 18" aria-hidden="true"><path d="M2 9h20m-7-7 7 7-7 7" stroke="currentColor" stroke-width="1.55" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const arrows=(field,contents)=>`<div class="gallery-controls">
  <button data-step="-1" aria-label="上一个${field}">${arrow}</button>
  ${contents}
  <button data-step="1" aria-label="下一个${field}">${arrow}</button>
</div>`;
export function gestures(scene,options){
  const ac=new AbortController(), signal=ac.signal;
  const stage=scene.querySelector('.gallery-stage');
  let contact=null,suppress=false,wheelEnd;
  const blocked=()=>!!scene.querySelector('dialog[open]');
  const touches=new Map();
  let pinch=0;
  function distance(){
    const [a,b]=touches.values();
    return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
  }
  stage.addEventListener('pointerdown',e=>{
    if(options.pinch&&e.pointerType==='touch'&&!blocked()){
      touches.set(e.pointerId,e);
      if(touches.size===2){
        pinch=distance();
        if(!suppress)options.start();
        suppress=true;contact=null;
        for(const id of touches.keys())stage.setPointerCapture(id);
      }
    }
    if(e.button!==0||contact||!e.isPrimary||blocked())return;
    suppress=false;
    contact={x:e.clientX,t:e.timeStamp,v:0,id:e.pointerId,begin:e.clientX};
  },{signal});
  stage.addEventListener('pointermove',e=>{
    if(touches.has(e.pointerId))touches.set(e.pointerId,e);
    if(pinch){
      const next=distance();
      options.zoom(Math.log(next/pinch));pinch=next;return;
    }
    if(!contact||contact.id!==e.pointerId)return;
    if(!suppress&&Math.abs(e.clientX-contact.begin)<5)return;
    if(!suppress){
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('dragging');
      options.start();suppress=true;
    }
    const dx=(contact.x-e.clientX)/options.unit();
    contact.v=dx/Math.max(7,e.timeStamp-contact.t);
    contact.x=e.clientX;contact.t=e.timeStamp;
    options.move(dx);
  },{signal});
  function up(e){
    if(e.type==='lostpointercapture'&&e.target!==stage)return;
    touches.delete(e.pointerId);
    if(pinch&&touches.size<2){
      pinch=0;stage.classList.remove('dragging');options.end(0);return;
    }
    if(contact?.id!==e.pointerId)return;
    if(suppress){
      stage.classList.remove('dragging');
      options.end(e.timeStamp-contact.t<90?clamp(-1.4,contact.v*160,1.4):0);
    }
    contact=null;
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,up,{signal});
  stage.addEventListener('click',e=>{
    if(suppress&&e.detail){e.stopPropagation();e.preventDefault();suppress=false}
  },{signal,capture:true});
  stage.addEventListener('dragstart',e=>e.preventDefault(),{signal});
  stage.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||blocked())return;
    const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY);
    let delta=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode===1?18:1);
    if(Math.abs(delta)<.2)return;
    e.preventDefault();
    if(options.zoom&&!horizontal){options.zoom(-delta*.0012);return}
    if(!wheelEnd)options.start();
    options.move(clamp(-.82,delta/(options.unit()*.67),.82));
    clearTimeout(wheelEnd);
    wheelEnd=setTimeout(()=>{wheelEnd=0;options.end(0)},145);
  },{passive:false,signal});
  scene.querySelectorAll('[data-step]').forEach(btn=>btn.onclick=()=>options.step(+btn.dataset.step));
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented||blocked())return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();options.step(e.key==='ArrowLeft'?-1:1);
    }else if(e.key==='Enter'&&[document.body,stage].includes(e.target)){
      e.preventDefault();options.enter();
    }
  },{signal});
  return ()=>{ac.abort();clearTimeout(wheelEnd)};
}

export function openPosters(root,items,state,play,restoring=false){
  const count=items.length;
  const start=Math.max(0,items.findIndex(p=>p.id===state.lastProject));
  root.innerHTML=`<section class="poster-scene" aria-label="Vibe Coding">
    <div class="poster-mast"><span class="edition"><b>${pad(start+1)}</b> / ${pad(count)}</span>
      <h1>VIBE CODING</h1></div>
    <div class="gallery-stage poster-stage" role="group" aria-label="横向拖动或用方向键选择作品">
      ${items.map((p,i)=>`<button type="button" class="poster-card" data-index="${i}" tabindex="-1">
         <span class="poster-print"></span></button>`).join('')}
    </div>
    <footer class="paper-controls">${arrows('作品','<button class="poster-topic" aria-live="polite"><strong></strong><small></small></button>')}
      <p>左右拖动选作品 &nbsp; · &nbsp; 点击海报体验</p></footer>
  </section>`;
  const scene=root.firstElementChild;
  const cards=[...scene.querySelectorAll('.poster-card')];
  if(count===1){
    scene.querySelectorAll('[data-step]').forEach(el=>el.style.visibility='hidden');
    scene.querySelector('.paper-controls p').textContent='点击海报体验';
  }
  const heading=scene.querySelector('.poster-topic');
  const counter=scene.querySelector('.edition b');
  let width,raf,focus=-1,goal=start,pos=start,held=false;
  let opening=!reduced.matches&&!restoring;
  let spread=opening?0:1,spin=opening?1.46:0;
  let at=performance.now(),last=at;
  const link=i=>{
    state.lastProject=items[mod(i,count)].id;
    play();location.hash='project='+encodeURIComponent(state.lastProject);
  };
  cards.forEach((card,i)=>{
    const p=items[i];
    printCover(card.querySelector('.poster-print'),p);
    card.setAttribute('aria-label','打开'+p.title);
    const labels=Array.from(card.querySelectorAll('.cover-company,.cover-meta > span'),el=>el.textContent);
    if(labels.length)card.setAttribute('aria-description',labels.join('，'));
    card.title=p.title;
    card.onclick=()=>link(i);
  });
  function caption(i){
    if(i===focus)return;
    focus=i;
    const item=items[focus];
    counter.textContent=pad(i+1);
    heading.querySelector('strong').textContent=item.title+' ↗';
    heading.querySelector('small').textContent=item.kind;
    state.lastProject=item.id;
    cards.forEach((b,k)=>{b.tabIndex=k===i?0:-1;b.setAttribute('aria-current',String(k===i))});
  }
  function draw(){
    const current=pos+spin;
    caption(mod(Math.round(pos),count));
    const angle=scene.clientWidth<680?.255:.314;
    const radius=width*(scene.clientWidth<680?1.19:1.33)/Math.sin(angle);
    for(let i=0;i<count;i++){
      const d=mod(i-current+count/2,count)-count/2;
      const dist=Math.abs(d);
      const card=cards[i];
      if(dist>3.75){card.hidden=true;continue}
      card.hidden=false;
      const theta=d*angle;
      const fanX=radius*Math.sin(theta),fanY=radius*(1-Math.cos(theta));
      const x=fanX*spread;
      const y=fanY*spread;
      const scale=.46+.54*spread;
      const deg=theta*57.296*spread+(1-spread)*((i%3-1)*17+Math.sin(i*3)*5);
      const opacity=clamp(0,3.75-dist,1);
      card.style.zIndex=String(100-Math.round(dist*12));
      card.style.opacity=opacity;
      card.style.transform=`translate3d(${x}px,${y}px,0) rotate(${deg}deg) scale(${scale})`;
    }
  }
  function size(){width=cards[focus<0?start:focus].offsetWidth||240;draw()}
  function tick(t){
    raf=0;
    const dt=Math.min(60,t-last);
    last=t;
    if(opening){
      const elapsed=t-at;
      // A short scatter, a hand-sized stack, then the full paper fan.
      if(elapsed<530){
        const u=clamp(0,elapsed/530,1);
        spread=.87*(1-u)**2;spin=1.46-.46*u;
      }else{
        const u=clamp(0,(elapsed-665)/1020,1);
        spread=1-(1-u)**3;
        spin=(1-u)**3;
        if(u>=1)opening=false;
      }
    }else if(!held){
      pos+=(goal-pos)*(reduced.matches?1:1-Math.exp(-dt/107));
      if(Math.abs(goal-pos)<.0006)pos=goal;
    }
    draw();
    if(opening||(!held&&pos!==goal))request();
  }
  function request(){if(!raf)raf=requestAnimationFrame(tick)}
  function skip(){opening=false;spin=0;spread=1}
  function step(delta){
    if(count===1)return;
    skip();held=false;goal=Math.round(goal)+delta;play();request();
  }
  heading.onclick=()=>link(focus);
  const release=gestures(scene,{
    unit:()=>width*1.26,step,enter:()=>link(focus),
    start(){skip();held=true},move(d){pos+=d;goal=pos;draw()},
    end(v){goal=Math.round(pos+v);held=false;request()}
  });
  const ro=new ResizeObserver(size);ro.observe(scene);
  size();request();
  return ()=>{cancelAnimationFrame(raf);ro.disconnect();release()};
}
