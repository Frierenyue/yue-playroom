// Keep one trackpad gesture from skipping multiple games across route changes.
let lastWheelSwitch=-Infinity;

// All arcade titles use the same single introduction and playable frame.
export function openFunDetail(root, project, games, play) {
  const position=games.findIndex(p=>p.id===project.id);
  const pad=n=>String(n).padStart(2,'0');
  const body=document.body;
  body.classList.add('dark','wo-showcase-page','fun-page');
  root.innerHTML=`<section class="fun-work">
    <aside class="fun-info" aria-label="作品介绍">
      <div class="fun-copy">
        <div class="fun-heading">
          <img class="fun-cover" alt="">
          <div class="fun-title">
            <p data-copy="kind"></p>
            <h1 data-copy="title"></h1>
            <p data-copy="subtitle"></p>
          </div>
        </div>
        <p data-copy="summary"></p>
        <p data-copy="notice"></p>
        <div class="fun-extras"></div>
      </div>
      <nav class="fun-neighbors" aria-label="切换作品">
        <button type="button" data-step="-1" aria-label="上一个作品"><span aria-hidden="true">←</span> 上一个</button>
        <span class="fun-position"><b></b> / ${pad(games.length)}</span>
        <button type="button" data-step="1" aria-label="下一个作品">下一个 <span aria-hidden="true">→</span></button>
      </nav>
    </aside>
    <section class="fun-demo" aria-label="互动演示">
      <div class="fun-tools">
        <b data-copy="demoLabel"></b>
        <button type="button" data-reset title="重新演示">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4v6h6M4 9a8.5 8.5 0 1 1 .4 7"/></svg><span>重新演示</span>
        </button>
        <button type="button" data-wide aria-pressed="false">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/></svg><span>放大演示</span>
        </button>
        <a class="fun-open" target="_blank" rel="noopener noreferrer">独立打开 Demo
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>
        </a>
      </div>
      <div class="fun-screen"></div>
    </section>
  </section>`;
  const $=s=>root.querySelector(s);
  const wrap=$('.fun-work'),screen=$('.fun-screen'),wide=$('[data-wide]');
  const media=url=>url.replace(/^\/api\/images\//,'./media/');
  for(const node of root.querySelectorAll('[data-copy]')){
    const value=project[node.dataset.copy];
    if(value)node.textContent=value;
    else node.remove();
  }
  const cover=project.wideCoverUrl||project.coverUrl;
  if(cover)$('.fun-cover').src=media(cover);
  else $('.fun-cover').remove();
  $('.fun-position b').textContent=pad(position+1);
  $('.fun-neighbors').hidden=games.length<2;
  $('.fun-open').href=project.link;
  const extras=$('.fun-extras');
  const extraLink=(href,label)=>{
    const a=document.createElement('a');
    a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;
    return a;
  };
  if(project.images?.length){
    const album=document.createElement('details');
    const summary=document.createElement('summary');
    summary.textContent='作品相册（'+project.images.length+'）';
    album.append(summary);
    for(const image of project.images){
      const link=extraLink(media(image.url),image.caption||'查看图片');
      const thumb=document.createElement('img');
      thumb.alt='';thumb.loading='lazy';thumb.src=link.href;
      link.prepend(thumb);album.append(link);
    }
    extras.append(album);
  }
  for(const source of project.caseStudy?.sources||[]){
    if(new URL(source.url,location.href).href===new URL(project.link,location.href).href)continue;
    extras.append(extraLink(source.url,source.label+' ↗'));
  }
  let timeout;
  function loadDemo(){
    clearTimeout(timeout);
    const frame=document.createElement('iframe');
    const loading=document.createElement('span');
    frame.title=project.title+' · '+(project.demoLabel||'Demo');
    frame.allowFullscreen=true;
    loading.setAttribute('role','status');loading.textContent='正在打开演示…';
    frame.onload=()=>loading.remove();
    frame.src=project.link;
    screen.replaceChildren(frame,loading);
    timeout=setTimeout(()=>loading.remove(),7000);
  }
  function enlarge(on){
    wrap.classList.toggle('is-wide',on);
    wide.setAttribute('aria-pressed',String(on));
    wide.querySelector('span').textContent=on?'恢复布局':'放大演示';
    window.scrollTo(0,0);
  }
  function move(by){
    const next=games[(position+by+games.length)%games.length];
    if(!next||next.id===project.id)return;
    play();
    location.hash='project='+encodeURIComponent(next.id)+'&from=fun';
  }
  $('.fun-neighbors').querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>move(Number(b.dataset.step)));
  $('[data-reset]').onclick=loadDemo;
  wide.onclick=()=>enlarge(!wrap.classList.contains('is-wide'));
  function keydown(e){
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    if(e.key==='Escape'&&wrap.classList.contains('is-wide')){
      e.preventDefault();enlarge(false);wide.focus();return;
    }
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();move(e.key==='ArrowLeft'?-1:1);
    }
  }
  let start,delta=0,last=0;
  wrap.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.target.closest('button,a,summary,iframe')||e.pointerType==='mouse')return;
    start=[e.clientX,e.clientY];
  });
  wrap.addEventListener('pointercancel',()=>start=null);
  wrap.addEventListener('pointerup',e=>{
    if(!start)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];
    start=null;
    if(Math.abs(dx)>56&&Math.abs(dx)>1.5*Math.abs(dy))move(dx<0?1:-1);
  });
  wrap.addEventListener('wheel',e=>{
    if(e.ctrlKey||Math.abs(e.deltaX)<=1.5*Math.abs(e.deltaY))return;
    e.preventDefault();
    const now=performance.now();
    if(now-lastWheelSwitch<550)return;
    if(now-last>170)delta=0;
    last=now;delta+=e.deltaX;
    if(Math.abs(delta)>80){
      lastWheelSwitch=now;
      move(delta>0?1:-1);
    }
  },{passive:false});
  window.addEventListener('keydown',keydown,true);
  loadDemo();
  return ()=>{
    clearTimeout(timeout);
    window.removeEventListener('keydown',keydown,true);
    body.classList.remove('dark','wo-showcase-page','fun-page');
  };
}
