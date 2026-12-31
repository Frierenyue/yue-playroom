// The platform follows the pointer. During a jump it stays put so the chick
// can spring from either side of the room and land back on the grass.
export function connectChick(scene, state, trigger, isBusy) {
  const base=scene.querySelector('.player-base');
  const chick=base.querySelector('.player');
  const cube=scene.querySelector('.cube-stack');
  const caption=scene.querySelector('.game-caption');
  const events=new AbortController();
  const signal=events.signal;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const clamp=(lo,n,hi)=>Math.min(hi,Math.max(lo,n));
  let drag=null,ignoreTap=false,jumpAnimation=null;
  let pos=state.chickX??.5;
  let pending=null;
  function position(x){
    const width=scene.clientWidth;
    if(!width)return;
    x=clamp(34,x,width-34);
    pos=state.chickX=x/width;
    base.style.left=x+'px';
    caption.style.left=clamp(56,x,width-56)+'px';
  }
  function track(clientX){
    const x=clientX-scene.getBoundingClientRect().left;
    if(isBusy()){pending=x;return}
    position(x);
  }
  function resize(){position(pos*scene.clientWidth)}
  const observer=new ResizeObserver(resize);
  observer.observe(scene);resize();
  window.addEventListener('pointermove',e=>{
    if(drag){
      if(e.pointerId!==drag.id)return;
      if(!ignoreTap&&Math.abs(e.clientX-drag.x)<5)return;
      ignoreTap=true;track(e.clientX);
    }else if(e.pointerType==='mouse' || e.pointerType==='pen'){
      track(e.clientX);
    }
  },{signal,passive:true});
  chick.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    ignoreTap=false;
    if(e.pointerType==='mouse'||isBusy())return;
    drag={id:e.pointerId,x:e.clientX};
    chick.setPointerCapture(e.pointerId);
  },{signal});
  const end=e=>{if(e.pointerId===drag?.id)drag=null};
  for(const name of ['pointerup','pointercancel','lostpointercapture'])chick.addEventListener(name,end,{signal});
  chick.addEventListener('click',e=>{
    if(ignoreTap&&e.detail){ignoreTap=false;return}
    trigger();
  },{signal});
  window.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented)return;
    e.preventDefault();
    if(isBusy())return;
    const step=e.repeat?16:Math.max(30,Math.min(54,scene.clientWidth*.05));
    position(pos*scene.clientWidth+(e.key==='ArrowRight'?step:-step));
  },{signal});
  function leap(){
    pending=null;
    if(reduced.matches)return 0;
    const r=chick.getBoundingClientRect(),b=cube.getBoundingClientRect();
    const dx=(b.left+b.width/2)-(r.left+r.width/2);
    const height=Math.max(18,r.top-b.bottom+b.height*.146);
    const hit=Math.round(325+Math.min(164,Math.abs(dx)*.27));
    const duration=hit*2+42;
    const takeOff=66, landing=duration-77;
    const frames=[];
    const add=(t,x,y,sx,sy,angle=0)=>frames.push({
      offset:t/duration,
      transform:`translate3d(${x}px,${y}px,0) rotate(${angle}deg) scale(${sx},${sy})`
    });
    add(0,0,0,1,1);add(takeOff*.78,0,4,1.12,.79);
    // A parabolic rise, a small recoil on impact, then gravity to the landing.
    for(let i=0;i<=20;i++){
      const p=i/20;
      add(takeOff+(hit-takeOff)*p,dx*p,-height*p*(2-p),1-.06*(1-p),1.12-.07*p,Math.sign(dx)*8*Math.sin(p*Math.PI));
    }
    for(let i=1;i<=20;i++){
      const p=i/20;
      add(hit+(landing-hit)*p,dx*(1-p),-height*(1-.16*p-.84*p*p),1,1-.05*p,-Math.sign(dx)*6*Math.sin(p*Math.PI));
    }
    add(landing+23,0,5,1.14,.78);add(duration,0,0,1,1);
    jumpAnimation=chick.querySelector('.chick').animate(frames,{duration,easing:'linear'});
    return hit;
  }
  function land(){
    if(pending!==null){position(pending);pending=null}
    jumpAnimation?.cancel();jumpAnimation=null;
  }
  function cleanup(){events.abort();observer.disconnect();jumpAnimation?.cancel()}
  return {leap,land,cleanup};
}
