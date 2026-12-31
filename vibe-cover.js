// The gallery, editor and type specimens render the same live cover text.
export const coverFaces = {
  system: ['苹方', 'SF Pro', '中粗'],
  light: ['苹方', 'Helvetica Neue', '中等'],
  gothic: ['冬青黑体简体', 'Avenir Next', '粗体'],
  heiti: ['黑体-简', 'Space Grotesk', '中等']
};
const face=new URLSearchParams(location.search).get('font');
const currentFace=Object.hasOwn(coverFaces,face) ? face : 'system';

// Size a title down if it gets longer, without stretching individual glyphs.
function titleSize(title,max){
  const em=Array.from(title).reduce((n,c)=>n+(/[ilI., ']/.test(c) ? .32 : /[A-Za-z0-9]/.test(c) ? .61 : 1),0);
  return Math.min(max,90/Math.max(1,em))+'cqw';
}
const settings={
  proofeed:['split',14.7],
  'industrial-quote':['bottom',12.4],
  'permission-rag':['top',11.45],
  'meeting-correction':['bottom',12.7],
  woshangquan:['split',14.85],
  zhicun:['center',16.5]
};

export function printCover(frame,project,font=currentFace){
  const img=document.createElement('img');
  img.alt='';img.draggable=false;img.decoding='async';
  img.src=project.coverUrl||'./assets/'+project.id+'.webp';
  frame.append(img);
  if(!Object.hasOwn(settings,project.id))return;

  const [position,size]=settings[project.id];
  const copy=document.createElement('span');
  copy.className='cover-copy';
  copy.setAttribute('aria-hidden','true');
  copy.dataset.font=font;
  copy.dataset.position=position;
  copy.dataset.project=project.id;

  const head=document.createElement('span');
  head.className='cover-head';
  const meta=document.createElement('span');
  meta.className='cover-meta';
  function line(parent,label,text){
    if(!text?.trim())return;
    const item=document.createElement('span');
    item.className=label;
    item.textContent=text.trim();
    parent.append(item);
    return item;
  }
  const title=line(head,'cover-title',project.title);
  if(title){
    title.style.fontSize=titleSize(title.textContent,size);
    if(!/[\u3400-\u9fff]/.test(title.textContent))title.lang='en';
  }
  line(head,'cover-company',project.coverCompany);

  // A Mac utility has no separate English name. Keep the editable platform
  // name and descriptor together, with distinct type treatment for each.
  let english=project.english,kind=project.kind;
  if(project.id==='zhicun'&&!english?.trim()&&/^macOS\s/.test(kind)){
    english='macOS';
    kind=kind.slice(5).trimStart();
  }
  const latin=line(meta,'cover-english',english);
  if(latin)latin.lang='en';
  const review=project.id==='industrial-quote'&&project.features?.find(f=>f.anchor==='C01');
  line(meta,'cover-kind',[review?.title,kind].filter(Boolean).join(' · '));
  copy.append(head,meta);
  frame.append(copy);
}
