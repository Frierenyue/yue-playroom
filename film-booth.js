export const cameraSrc='./assets/instant-camera-xp.webp';
export const studioRoute='#film/jianxu';

const glyphs={
  home:'M3 10 12 3l9 7v10h-6v-7H9v7H3Z',
  play:'M6 4L20 12 6 20Z',
  folder:'M3 6.5h7l2.5 3H21V20H3ZM3 8V4h7l2 2h7v3',
  reduce:'M9 4v5H4m11-5v5h5M4 15h5v5m11-5h-5v5',
  external:'M14 4h6v6m0-6L10 14m0-9H4v15h15v-6',
  zoom:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  close:'m5 5 14 14M19 5 5 19'
};
const icon=key=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyphs[key]+'"/></svg>';

// Keep the type live inside the glass, in both the editor and the portfolio.
export function boothArt(film,preview=false){
  const machine=document.createElement('div');
  machine.className='aero-machine';
  machine.innerHTML=`
    <div class="aero-art" aria-hidden="true"></div>
    <div class="aero-screen">
      <div class="aero-caption">
        <span class="aero-rubric"></span>
        <h1></h1>
        <span class="aero-status"></span>
        <div class="aero-actions">
          <a class="aero-launch" href="${studioRoute}">${icon('play')}打开剪序</a>
          <button type="button" class="aero-file" title="选择本机视频预览，文件不会上传" aria-label="预览本机视频">${icon('folder')}</button>
        </div>
      </div>
    </div>
    <button type="button" class="aero-key aero-home" aria-label="返回作品集" title="返回作品集">${icon('home')}</button>
    <button type="button" class="aero-key aero-open" aria-label="进入剪序工作台"><span>打开剪序</span></button>
    <button type="button" class="aero-key aero-enlarge" aria-label="放大画面" title="放大画面">${icon('zoom')}</button>`;
  const title=machine.querySelector('h1');
  const name=film.workTitle.trim();
  title.textContent=name;
  if(Array.from(name).length>8)title.classList.add('long');
  machine.querySelector('.aero-rubric').textContent=film.title;
  machine.querySelector('.aero-status').textContent=film.status;
  if(preview)machine.inert=true;
  return machine;
}

function cameraEntrance(scene,machine,from){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  if(!from){
    machine.animate([{opacity:0,transform:'scale(1.035)'},{opacity:1,transform:'none'}],{duration:440,easing:'ease-out'});
    return;
  }
  const camera=document.createElement('div');
  camera.className='camera-zoom';
  camera.innerHTML='<img alt="" src="'+cameraSrc+'"><span class="camera-glow"></span>';
  scene.append(camera);
  const rect=scene.getBoundingClientRect();
  const start='translate('+(from.left+from.width/2-rect.width/2)+'px,'+(from.top+from.height/2-rect.height/2)+'px) scale('+from.width/330+') rotate(7deg)';
  const mid=Math.min(.94,rect.height/620,rect.width/456);
  const zoom=camera.animate([
    {transform:start},{transform:'scale('+mid+')',offset:.42,opacity:1},
    {transform:'scale('+Math.max(rect.width/140,rect.height/93)+')',opacity:0}
  ],{duration:1030,easing:'cubic-bezier(.5,.02,.35,.98)',fill:'both'});
  camera.lastElementChild.animate([{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(2.6)'},{opacity:0,transform:'scale(8)'}],
    {duration:380,delay:405,easing:'ease-out',fill:'both'});
  zoom.onfinish=()=>camera.remove();
  machine.animate([{opacity:0,transform:'scale(1.045)'},{opacity:1,transform:'scale(1)'}],
    {duration:640,delay:645,easing:'cubic-bezier(.13,.82,.2,1)',fill:'backwards'});
}

// Keep the live frame mounted when zooming so the current batch stays open.
function showStudio(scene,film,play){
  const find=sel=>scene.querySelector(sel);
  const screen=find('.aero-screen');
  const home=find('.aero-home'),open=find('.aero-open'),enlarge=find('.aero-enlarge');
  screen.classList.add('aero-desk');
  screen.innerHTML=`
    <nav class="aero-tools" aria-label="剪序工作台操作">
      <a href="#film" class="aero-back">${icon('home')}返回封面</a>
      <a target="_blank" rel="noopener noreferrer" class="aero-link">${icon('external')}独立打开</a>
      <button type="button" class="aero-toggle"></button>
    </nav>
    <div class="aero-window">
      <iframe title="剪序 · AI 剪辑工作台" referrerpolicy="no-referrer" allowfullscreen></iframe>
      <span class="aero-loading" role="status">正在打开剪序…</span>
    </div>`;
  const frame=find('iframe'),link=find('.aero-link'),toggle=find('.aero-toggle');
  const waiting=find('.aero-loading');
  const timeout=setTimeout(()=>waiting.remove(),8500);
  frame.onload=()=>{clearTimeout(timeout);waiting.remove()};
  frame.title='剪序 · '+film.workTitle;
  link.href=film.link;
  frame.src=film.link;
  home.title='返回作品封面';
  home.setAttribute('aria-label',home.title);
  home.onclick=()=>{play();location.hash='film'};
  open.setAttribute('aria-label','在新窗口打开剪序');
  open.querySelector('span').textContent='独立打开';
  open.onclick=()=>link.click();
  const setWide=wide=>{
    scene.classList.toggle('is-wide',wide);
    toggle.innerHTML=wide?icon('reduce')+'还原':icon('zoom')+'放大';
    toggle.setAttribute('aria-pressed',String(wide));
    for(const key of [home,open,enlarge])key.hidden=wide;
  };
  setWide(false);
  toggle.onclick=enlarge.onclick=()=>{
    play();
    setWide(!scene.classList.contains('is-wide'));
    toggle.focus({preventScroll:true});
  };
  const escape=event=>{
    if(event.key!=='Escape'||event.defaultPrevented)return;
    event.preventDefault();
    if(scene.classList.contains('is-wide'))setWide(false);
    else location.hash='film';
  };
  window.addEventListener('keydown',escape,true);
  return ()=>{clearTimeout(timeout);frame.onload=null;window.removeEventListener('keydown',escape,true)};
}

export function openFilms(root,from,play,film,inStudio=false){
  root.innerHTML=`<section class="aero-stage" aria-label="AIGC 影视">
    <input type="file" accept="video/*" hidden>
    <p class="aero-message" role="status"></p>
    <dialog class="aero-zoom" aria-label="放大预览"><button type="button" class="aero-dismiss" aria-label="关闭预览">${icon('close')}</button></dialog>
  </section>`;
  const scene=root.firstElementChild;
  const machine=boothArt(film);
  scene.prepend(machine);
  if(inStudio)return showStudio(scene,film,play);
  const find=sel=>scene.querySelector(sel);
  const home=find('.aero-home'),open=find('.aero-open'),screen=find('.aero-screen');
  const input=find('input'),dialog=find('dialog'),message=find('.aero-message');
  let video=null,clipURL='';
  cameraEntrance(scene,machine,from);

  // Local previews are temporary. The single portfolio work remains unchanged.
  function clearVideo(){
    if(video){
      video.onerror=null;
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
      video=null;
      URL.revokeObjectURL(clipURL);
    }
    screen.querySelector('.aero-caption').hidden=false;
    home.title='返回作品集';
    home.setAttribute('aria-label',home.title);
    open.querySelector('span').textContent='打开剪序';
    open.setAttribute('aria-label','进入剪序工作台');
    message.textContent='';
  }
  home.onclick=()=>{
    play();
    if(video||message.textContent)clearVideo();
    else location.hash='works';
  };
  open.onclick=()=>{
    if(video)input.click();
    else location.hash=studioRoute;
  };
  find('.aero-file').onclick=()=>input.click();
  input.onchange=()=>{
    const file=input.files[0];
    if(!file)return;
    input.value='';
    clearVideo();
    video=document.createElement('video');
    video.controls=true;
    video.playsInline=true;
    video.setAttribute('aria-label','本机预览 · '+file.name);
    video.onerror=()=>{
      if(dialog.open)dialog.close();
      clearVideo();
      message.textContent='浏览器无法播放这段视频，请换用 MP4 文件。';
    };
    clipURL=URL.createObjectURL(file);
    video.src=clipURL;
    screen.querySelector('.aero-caption').hidden=true;
    screen.append(video);
    home.title='返回作品封面';
    home.setAttribute('aria-label',home.title);
    open.querySelector('span').textContent='更换视频';
    open.setAttribute('aria-label','更换本机视频');
    video.play().catch(()=>{ /* Native controls remain available. */ });
  };
  find('.aero-enlarge').onclick=()=>{
    play();
    dialog.append(screen);
    dialog.showModal();
  };
  find('.aero-dismiss').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  dialog.onclose=()=>machine.querySelector('.aero-art').after(screen);
  return ()=>{
    dialog.onclose=null;
    if(dialog.open)dialog.close();
    clearVideo();
  };
}
