import {folderArtwork} from './folder-art.js?v=paper9';
import {attachInserts} from './dossier-inserts.js?v=paper9';

const escapeText=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let settings,cards,artwork;
export function configureArchive(profile){
  ({settings,cards}=profile);
  artwork=folderArtwork(settings,cards);
}
export function archiveCover(){
  const template=document.createElement('template');
  template.innerHTML=artwork;
  return '<div class="mini-archive">'+template.content.querySelector('.folder-front').outerHTML+'</div>';
}

export function openArchive(root,from,options){
  root.innerHTML=`<section class="file-scene" aria-label="个人信息">
    <div id="personal-folder-stage"></div>
    <div class="file-controls">
      <button class="file-skip">跳过动画 &nbsp;→</button>
      <button class="file-read" hidden>阅读资料 ↗</button>
      <button class="file-again" hidden>↺ &nbsp;重播</button>
    </div>
    <dialog class="file-text"><button aria-label="关闭">×</button>
      <h2>${escapeText(settings.name)}</h2><p>${escapeText(settings.personalName)} · ${escapeText(settings.title)}</p>
      <dl>${cards.map((c,i)=>`<dt>${escapeText(['个人简介',settings.education,settings.internship,settings.skills][i])}</dt><dd>${escapeText(c.body??c.tags?.replace(/[,，]/g,' · '))}</dd>`).join('')}</dl>
    </dialog>
  </section>`;
  const host=root.querySelector('#personal-folder-stage');
  const skip=root.querySelector('.file-skip'),again=root.querySelector('.file-again');
  const read=root.querySelector('.file-read'),dialog=root.querySelector('.file-text');
  let inserts,active=true,run=0,yaw=-23,pitch=-5,roll=-2,phase='closed',timer;
  const animations=new Set(),reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const find=sel=>host.querySelector(sel);
  const findAll=sel=>[...host.querySelectorAll(sel)];
  const closedScale=()=>Math.min(1.05,(host.clientWidth-65)/405,(host.clientHeight-132)/540);
  const narrow=()=>matchMedia('(max-width:760px)').matches;
  const desktopScale=()=>Math.min(1.12,(host.clientWidth-52)/840,Math.max(.88,(root.querySelector('.file-scene').clientHeight-190)/560));
  const sheetScale=()=>narrow()?Math.min((host.clientWidth-30)/840,(host.clientHeight-125)/560):desktopScale();
  const transform=({x=0,y=0,s=closedScale(),rx=pitch,ry=yaw,rz=roll}={})=>`translate3d(${x}px,${y}px,0) scale(${s}) rotateZ(${rz}deg) rotateY(${ry}deg) rotateX(${rx}deg)`;
  const sheetTransform=(x,y,s,z=0)=>`translate3d(${x}px,${y}px,${z}px) scale(${s})`;
  function setPhase(value,message) {
    phase=value;host.dataset.phase=value;
    if(message)find('#folder-status').textContent=message;
  }
  function animate(element,frames,duration,delay=0) {
    const animation=element.animate(frames,{duration:reduced.matches?1:duration,delay:reduced.matches?0:delay,easing:'cubic-bezier(.22,.75,.2,1)',fill:'both'});
    animations.add(animation);return animation;
  }
  async function finish(animation,token) {
    try{await animation.finished;}catch{return false;}
    return token===run;
  }

  function cancel(){
    run++;
    clearTimeout(timer);
    for (const anim of animations)anim.cancel();
    animations.clear();
  }
  let drag=null, ignoreClick=false;
  function show(origin){
    inserts?.destroy();inserts=null;host.scrollTop=0;
    drag=null;ignoreClick=false;yaw=-23;pitch=-5;roll=-2;
    cancel();
    host.innerHTML='<div class="folder-backdrop"></div>'+artwork;
    host.style.setProperty('--folder-scale',closedScale());
    skip.hidden=false;read.hidden=again.hidden=true;
    setPhase('closed','个人信息档案袋');
    const item=find('#folder-object');
    item.style.transform=transform();
    const area=host.getBoundingClientRect();
    const source=origin?{x:origin.left+origin.width/2-area.left-area.width/2,y:origin.top+origin.height/2-area.top-area.height/2,s:origin.width/420,ry:0,rz:-13,rx:0}:{s:closedScale()*.75,ry:-55};
    if(reduced.matches){present();return}
    animate(item,[{transform:transform(source)},{transform:transform()}],540);
    find('#folder-hint').textContent='';
    timer=setTimeout(open,origin?940:780);
  }
  function layoutPaper(){
    const zoom=narrow()?Math.min(1.12,(host.clientWidth-20)/405):desktopScale();
    host.style.setProperty('--reading-scale',zoom);
  }
  function present(){
    if(phase==='dossier')return;
    drag=null;ignoreClick=false;
    cancel();
    host.removeAttribute('aria-busy');
    host.setAttribute('aria-label','个人信息');
    for(const e of findAll('.folder-decoration,.folder-ground-shadow,#folder-object')) e.hidden=true;
    const sheet=find('#folder-reveal');
    sheet.style.opacity=1;
    sheet.style.removeProperty('transform');
    sheet.setAttribute('aria-hidden','false');
    inserts=attachInserts(sheet,options,settings.name,reduced);
    setPhase('dossier','个人资料已展开');
    layoutPaper();
    find('#folder-hint').textContent='';
    skip.hidden=true;read.hidden=again.hidden=false;
  }
  async function open() {
    if(!active||phase!=='closed')return;
    ignoreClick=false;
    const token=++run,object=find('#folder-object'),pull=find('#folder-pull'),reveal=find('#folder-reveal');
    host.setAttribute('aria-busy','true');host.setAttribute('aria-label','正在打开个人信息档案袋');
    const hint=find('#folder-hint');hint.textContent='';
    if(reduced.matches){
      object.style.opacity='0';reveal.style.opacity='1';reveal.style.transform=sheetTransform(0,0,sheetScale());
      present();return;
    }
    const back=Math.round((yaw-180)/360)*360+180,s=closedScale();
    setPhase('turning','档案袋转向背面');
    findAll('.folder-decoration').forEach(element=>animate(element,[{opacity:1},{opacity:0}],400));
    if(!await finish(animate(object,[{transform:transform()},{transform:transform({s,rx:0,ry:back,rz:0})}],660),token))return;
    setPhase('untying','解开封口绳');
    if(!await finish(animate(find('#folder-string'),[{opacity:1,strokeDashoffset:0},{opacity:0,strokeDashoffset:600}],420),token))return;
    setPhase('opening','翻开封口');
    if(!await finish(animate(find('#folder-flap'),[{transform:'rotateX(0deg)'},{transform:'rotateX(170deg)'}],500),token))return;
    setPhase('pulling','抽出个人资料');pull.style.opacity='1';
    animate(object,[{transform:transform({s,rx:0,ry:back,rz:0})},{transform:transform({y:108*s,s:s*.71,rx:0,ry:back,rz:0})}],900);
    if(!await finish(animate(pull,[{transform:'translateY(0px)'},{transform:'translateY(-335px)'}],950),token))return;
    setPhase('spreading','铺开个人档案');
    animate(pull,[{transform:'translateY(-335px)'},{transform:'translateY(-510px)'}],820);
    if(!await finish(animate(object,[{transform:transform({y:108*s,s:s*.71,rx:0,ry:back,rz:0})},{transform:transform({x:155*s,s:s*.83,rx:0,ry:back,rz:-90})}],820),token))return;
    // Match the extracted paper's screen position before bringing it to the front.
    const paper=pull.querySelector('.dossier-art').getBoundingClientRect(),stage=host.getBoundingClientRect();
    const start=sheetTransform(paper.x+paper.width/2-stage.x-stage.width/2,paper.y+paper.height/2-stage.y-stage.height/2,paper.width/840);
    const end=sheetTransform(0,0,sheetScale());
    reveal.style.opacity='1';reveal.style.transform=end;pull.style.opacity='0';
    animate(object,[{opacity:1},{opacity:0}],750);
    animate(find('.folder-ground-shadow'),[{opacity:1},{opacity:0}],750);
    if(!await finish(animate(reveal,[{transform:start},{transform:end}],805),token))return;

    present();
  }
  // A drag takes over the turntable. Release to continue opening automatically.
  host.onpointerdown=e=>{
    if(!['closed','turning'].includes(phase)||e.button!==0||!e.isPrimary||reduced.matches)return;
    const obj=find('#folder-object');
    const matrix=new DOMMatrix(getComputedStyle(obj).transform);
    yaw=Math.atan2(-matrix.m13,matrix.m11)*180/Math.PI;
    cancel();
    setPhase('closed','拖动旋转档案袋');
    obj.style.transform=transform();
    for(const deco of findAll('.folder-decoration'))deco.style.opacity='';
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
    host.setPointerCapture(e.pointerId);
    ignoreClick=false;
  };
  host.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.abs(dx)+Math.abs(dy)<5&&!ignoreClick)return;
    ignoreClick=true;
    yaw=drag.yaw+dx*.61;pitch=Math.min(28,Math.max(-28,drag.pitch-dy*.23));
    find('#folder-object').style.transform=transform();
  };
  host.onpointerup=host.onpointercancel=host.onlostpointercapture=e=>{
    if(drag?.id!==e.pointerId)return;
    drag=null;
    timer=setTimeout(open,ignoreClick?520:60);
  };
  host.onclick=e=>{
    if(ignoreClick){ignoreClick=false;return}
    if(phase==='dossier'){
      if(!inserts.close()&&e.target.closest('#folder-reveal')&&!window.getSelection()?.toString())dialog.showModal();
    }
    else if(phase==='closed'){clearTimeout(timer);open()}
    else present();
  };
  again.onclick=()=>show(null);
  read.onclick=()=>dialog.showModal();
  skip.onclick=present;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  const resize=()=>{
    if(phase==='dossier')layoutPaper();
    else if(phase==='closed')find('#folder-object').style.transform=transform();
  };
  window.addEventListener('resize',resize);
  show(from);
  return ()=>{active=false;inserts?.destroy();cancel();window.removeEventListener('resize',resize)};
}
