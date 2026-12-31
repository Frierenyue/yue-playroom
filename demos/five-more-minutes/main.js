import {GameAudio} from './audio.js';
import {CloudConnection} from './cloud-connection.js';
import {GameScene,BedPreview} from './scene.js';
import {LEVELS,COLORS,NAMES,FABRICS,cleanSkin,createWorld,stepWorld,objectiveFor,interactionFor,interactionHint,taskDone,inside} from './world.js';

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const show=(s,on=true)=>$(s).classList.toggle('hidden',!on);
const staticDemo=!!document.querySelector('meta[name="game-static-demo"]');
const colorNames=['晴空蓝','蜜桃粉','青苹果','薰衣草','薄荷绿','奶油黄'];
const patternNames={plain:'纯色',stripe:'条纹',cloud:'云朵',stars:'星星'};
let saved={};try{saved=JSON.parse(localStorage.getItem('five-more-minutes-v1'))||{};}catch{}
const prefs={skins:[cleanSkin(saved.skins?.[0]),cleanSkin(saved.skins?.[1]||{color:FABRICS[1],pattern:'stripe'})],sound:saved.sound!==false,low:saved.low===true,completed:Array.isArray(saved.completed)?saved.completed.filter(i=>Number.isInteger(i)&&i>=0&&i<3):[],name:typeof saved.name==='string'?saved.name.slice(0,12):''};
function save(){try{localStorage.setItem('five-more-minutes-v1',JSON.stringify(prefs));}catch{}}
let mode='solo',selectedLevel=0,state=null,menuState,scene,preview,skinPlayer=0;
let socket=null,myId=null,room=null,pending=false,networkUrls=[],publicOnline=false,cloudTransport=false,lastPing=0,latency=0,networkTick=0;
const networkReady=staticDemo?Promise.resolve():fetch('/api/network').then(r=>r.json()).then(data=>{networkUrls=data.addresses||[];cloudTransport=data.transport==='cloud';publicOnline=cloudTransport||data.public===true;if(publicOnline){$('#join-network-note').textContent='打开同一个试玩链接，输入朋友的房间码即可加入。';if(mode==='network')$('#mode-note').textContent='2–4 人，分享链接，在线一起赖床。';}}).catch(()=>{});
let previousPhase='',overlayKind='',accumulator=0,lastFrame=0,lastHud=0,lastNotice=0,endingSound=false;
let mouseGrab=false;
const keys=new Set(),touch={x:0,z:0,grab:false,roll:false,brake:false,rescue:false,jump:false,inflate:false};
const pulses=[{jump:0,grab:0},{jump:0,grab:0}];
function pulse(action,player=0){if(action==='jump'||action==='grab')pulses[player][action]=performance.now()+140;}
const labels=new Map();let toastTimer;
function toast(message){$('#toast').textContent=message;show('#toast');clearTimeout(toastTimer);toastTimer=setTimeout(()=>show('#toast',false),4500);}

const audio=new GameAudio();audio.setEnabled(prefs.sound);
function tone(...args){audio.tone(...args);}
function chime(win=true){(win?[523,659,784,1047]:[330,294,220]).forEach((n,i)=>tone(n,.25,'sine',.06,i*.13));}
function resetInput(){pulses.forEach(p=>{p.jump=p.grab=0;});keys.clear();mouseGrab=false;Object.assign(touch,{x:0,z:0,grab:false,roll:false,brake:false,rescue:false,jump:false,inflate:false});$('#stick').style.transform='';$$('.touch-actions button').forEach(b=>b.classList.remove('pressed'));}
function input(player=0){
  if(state?.cinematic||overlayKind||$$('dialog').some(d=>d.open))return {};
  const second=player===1,x=second?Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')):Number(keys.has('KeyD'))-Number(keys.has('KeyA'))+touch.x,z=second?Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp')):Number(keys.has('KeyS'))-Number(keys.has('KeyW'))+touch.z;
  return {...scene.movement(x,z,player),grab:performance.now()<pulses[player].grab||(second?keys.has('KeyK'):keys.has('KeyE')||touch.grab||mouseGrab),jump:performance.now()<pulses[player].jump||(second?keys.has('KeyL'):keys.has('Space')||touch.jump),inflate:second?keys.has('KeyJ'):keys.has('ShiftLeft')||keys.has('ShiftRight')||touch.inflate,roll:second?keys.has('KeyN'):keys.has('KeyC')||touch.roll,brake:second?keys.has('KeyN'):keys.has('KeyC')||touch.roll,rescue:second?keys.has('KeyH'):keys.has('KeyF')||touch.rescue};
}
function localPlayers(){return [{id:'p1',name:'玩家 1',color:0,skin:prefs.skins[0]},...(mode==='duo'?[{id:'p2',name:'玩家 2',color:1,skin:prefs.skins[1]}]:[])];}
function makeMenu(){
  const people=room?.players||localPlayers();menuState=createWorld(selectedLevel,people);
  menuState.players.forEach((p,i)=>{p.x=-5.8+i*2.2;p.z=1.2;p.angle=-.7+i*.25;});
}
function chooseLevel(level){if(room&&room.host!==myId){toast('由房主选择这一趟路线。');return;}selectedLevel=level;$$('[data-level]').forEach(b=>b.classList.toggle('active',Number(b.dataset.level)===level));makeMenu();updateCaption();}
function updateCaption(){$('#scene-caption b').textContent='被窝已就位，困意也到齐。';$('#scene-caption>span:last-child').textContent=`这一趟去：${LEVELS[selectedLevel].place}`;}
function chooseMode(next){mode=next;$$('[data-mode]').forEach(b=>{const active=b.dataset.mode===mode;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);});$('#mode-note').textContent={solo:'先熟悉床垫的脾气，随时再叫上朋友。',duo:'一张键盘，两床被窝。找个人一起赖床。',network:publicOnline?'2–4 人，分享链接，在线一起赖床。':'2–4 人，同一 Wi-Fi，一起赶上早班车。'}[mode];$('#start').innerHTML=mode==='network'?'创建被窝房间 <span>＋</span>':'再睡一会儿，出发 <span>→</span>';show('#join-open',mode==='network');makeMenu();updateSkinSummary();}
function updateSkinSummary(){const s=prefs.skins[0];$('#skin-summary').textContent=mode==='duo'?'两位玩家可分别装扮':`${colorNames[FABRICS.indexOf(s.color)]} · ${patternNames[s.pattern]}`;$('.fabric-chip').style.background=s.color;}
function refreshProgress(){$$('[data-level]').forEach(b=>{b.querySelector('.chapter-check').textContent=prefs.completed.includes(Number(b.dataset.level))?'✓':'';b.classList.toggle('active',Number(b.dataset.level)===selectedLevel);});}
function setPlaying(on){document.body.classList.toggle('playing',on);show('#home',!on);show('#scene-caption',!on);show('#hud',on);show('#status-strip',on);show('#controls',on);show('#touch',on&&matchMedia('(pointer:coarse)').matches);show('#p2-help',mode==='duo'&&!room);show('#hint',on);if(on){$('#hint').classList.remove('fade');}else{labels.forEach(e=>e.remove());labels.clear();}}
function begin(world){lastNotice=0;endingSound=false;state=world;selectedLevel=world.level;previousPhase='';overlayKind='';accumulator=0;resetInput();show('#overlay',false);$$('dialog[open]').forEach(d=>d.close());setPlaying(true);scene.followId=room?myId:'p1';scene.split=mode==='duo'&&!room;scene.resetCamera();document.body.classList.toggle('split-screen',scene.split);$('#level-kicker').textContent=`0${world.level+1} / ${LEVELS[world.level].place}`;$('#level-title').textContent=LEVELS[world.level].title;$('#objective').textContent=LEVELS[world.level].task;$('#hint').textContent=LEVELS[world.level].hint;chime();}
function startLocal(){begin(createWorld(selectedLevel,localPlayers()));}
function home(){document.body.classList.remove('split-screen','cinematic');show('#cinema',false);show('#boss-alert',false);show('#timing-dial',false);state=null;previousPhase='';overlayKind='';resetInput();show('#overlay',false);setPlaying(false);makeMenu();refreshProgress();updateCaption();}
function backToLobby(){if(room){if(room.host===myId)send({type:'lobby'});else leaveRoom();}else home();}
function pause(){if(!state||!['playing','paused'].includes(state.phase))return;if(room){if(room.host!==myId){toast('房主可以暂停；你也可以直接退出房间。');return;}send({type:'pause'});}else{state.phase=state.phase==='playing'?'paused':'playing';}resetInput();}
function phaseUI(){
  if(!state||previousPhase===state.phase)return;previousPhase=state.phase;
  if(state.phase==='outro'){overlayKind='cinematic';resetInput();show('#overlay',false);return;}
  if(state.phase==='playing'){overlayKind='';show('#overlay',false);return;}
  overlayKind=state.phase;resetInput();show('#overlay');const host=!room||room.host===myId;
  const won=state.phase==='won',paused=state.phase==='paused';
  $('#result-icon').textContent=paused?'☾':won?'☀':'◷';
  $('#result-kicker').textContent=paused?'DREAM ON':won?'GOOD MORNING':'ONE MORE TRY';
  $('#result-title').textContent=paused?'睡意暂停中':won?(state.level===2?'梦里全勤，现实迟到。':`第 ${state.level+1} 关完成！`):'闹钟比你先到了。';
  $('#result-description').textContent=paused?(host?'被窝先停一下，准备好了就继续。':'房主暂停了这一局。继续躺好，等大家回来。'):won?['起床流程完成。下一站：被窝过马路，挤进早高峰。','早高峰通过。下一站：抢公司电梯，假装没有迟到。','你掀开被子才发现，自己一直躺在卧室。刚才上班的一整趟，竟然只是一个梦。啊啊啊，要迟到了！'][state.level]:'提前转弯、遇到窄处侧身。再试一次，醒来之前还来得及。';
  $('#stats').replaceChildren();
  if(!paused){for(const [value,label] of [[Math.round(state.elapsed)+'s','本趟用时'],[state.bumps,'碰撞次数'],[state.rescues,'捞回被窝']]){const d=document.createElement('div'),b=document.createElement('b'),s=document.createElement('small');b.textContent=value;s.textContent=label;d.append(b,s);$('#stats').append(d);}chime(won);if(won&&!prefs.completed.includes(state.level)){prefs.completed.push(state.level);save();refreshProgress();}}
  $('#result-primary').disabled=!host;$('#result-primary').textContent=host?(paused?'继续睡，继续滑 →':won&&state.level<2?'坠入下一站 →':won?'这次真的起床 →':'再来一趟 →'):'等房主开启下一趟';
  $('#result-secondary').textContent=host?'重新开始本关':'离开房间';show('#result-secondary',paused||won);
  $('#result-home').textContent=room&&room.host!==myId?'退出房间，回到大厅':'回到通勤大厅';$('#result-primary').focus();
}
function advance(retry=false){if(room&&room.host!==myId)return;if(state.phase==='paused'&&!retry){pause();return;}const level=!retry&&state.phase==='won'?(state.level+1)%3:state.level;if(room)send({type:'start',level});else begin(createWorld(level,localPlayers()));}
function hud(){
 if(!state)return;const p=state.players.find(p=>p.id===(myId||'p1'))||state.players[0],o=objectiveFor(state,p),t=Math.ceil(state.time),mobile=matchMedia('(pointer:coarse)').matches,l=LEVELS[state.level];
 $('#timer').textContent=`${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`;$('.alarm').classList.toggle('urgent',t<=60);$('#sleep-bar i').style.width=`${state.time/l.time*100}%`;
 $('#level-kicker').textContent=`第 ${state.level+1} 关 · ${l.place}`;$('#level-title').textContent=`${String(o.index+1).padStart(2,'0')}  ${o.title}`;
 $('#objective').textContent=state.level===1&&o.index===0&&o.complete?(state.elapsed<state.trafficUntil?`行人绿灯还剩 ${Math.ceil(state.trafficUntil-state.elapsed)} 秒，走斑马线。`:'红灯了。再按一次过街按钮，等车流停下。'):o.index===2&&state.mechanisms.bridge.open&&!state.bridge.latched?'桥头按住充气，让队友到对岸按住拉杆接应。单人可用黄色箱子压垫。':o.complete?'准备好了，去下一个全队存档点。':o.hint;
 const tasks=l.stations.filter(t=>!['coffee','pump'].includes(t.kind)&&inside(t,l.zones[o.index]));
 $('#routine-status').textContent=tasks.map(t=>`${taskDone(state,t,p)?'✓':'○'} ${t.title}${t.personal?` ${state.players.filter(q=>taskDone(state,t,q)).length}/${state.players.length}`:''}`).join(' · ');
 $$('#route-progress span').forEach((el,i)=>{el.classList.toggle('done',i<state.teamCheckpoint);el.classList.toggle('current',i===state.teamCheckpoint);});
 $('#ready-count').textContent=`全队存档 ${state.teamCheckpoint+1} / 6 · ${state.players.filter(p=>p.ready).length} / ${state.players.length} 已到终点`;
 $('#net-status').textContent=room?`${publicOnline?'公网试玩':'同 Wi-Fi'} · ${latency} ms`:mode==='duo'?'双人分屏 · 一起赖床':'近距离跟随';
 if(state.notice&&state.notice.id!==lastNotice){lastNotice=state.notice.id;if(!['warning','active','covered'].includes(state.boss.phase)&&!state.cinematic)toast(state.notice.text);tone(700,.1);}
 const key=mobile?'“互动”':'E / 鼠标左键',progress=p.workProgress||p.rescueHold/1.2;
 const contextual=interactionHint(state,p,key,mobile?'“跳跃”':'空格',mobile?'“充气”':'Shift');
 $('#hint').textContent=p.rescueHold>.1?'正在赶到全队最远存档点…':contextual|| (p.grab?'松开互动放手 · 跳跃或侧身可以挣脱':mobile?'摇杆移动 · 跳跃 · 充气 · 互动抓取':mode==='duo'?'WASD / 方向键移动 · E / K 互动 · 空格 / L 跳 · Shift / J 充气':'WASD 移动 · 空格跳 · E / 左键抓 · Shift 充气 · C 侧身');
 const target=interactionFor(state,p),dialVisible=!!target&&['map','clock'].includes(target.station.kind)&&state.phase==='playing'&&!state.cinematic;
 show('#timing-dial',dialVisible);if(dialVisible)$('#timing-dial i').style.left=((state.elapsed*.48)%1)*100+'%';
 $('#hint').classList.remove('fade');$('#action-progress i').style.width=`${Math.min(1,progress)*100}%`;show('#action-progress',progress>.01);
 const boss=state.boss,visible=state.level===2&&['warning','active','covered'].includes(boss.phase);show('#boss-alert',visible&&!state.cinematic);
 if(visible){const count=state.players.filter(q=>q.coffeeRound===boss.round).length;$('#boss-alert').classList.toggle('covered',boss.phase==='covered');$('#boss-alert b').textContent=boss.phase==='covered'?'老板信了。大家举杯！':boss.phase==='warning'?'电梯响了……老板来了！':`老板：「怎么现在才来？」 ${Math.max(0,Math.ceil(boss.until-state.elapsed))} 秒`;$('#boss-alert span').textContent=boss.phase==='covered'?'「我们只是下楼买咖啡。」':`每人去咖啡窗口买一杯 · ${count}/${state.players.length} 杯已拿好${p.coffeeRound===boss.round?' · 你的借口已备好':''}`;}
}
function cinemaUI(){
 const c=state?.cinematic,visible=!!c&&state.phase!=='paused'&&state.phase!=='won';show('#cinema',visible);document.body.classList.toggle('cinematic',visible);if(!visible)return;
 let kicker,title,description;const t=c.time;
 if(c.kind==='arrival'){kicker=`第 ${state.level+1} 站 · ${LEVELS[state.level].place}`;title=LEVELS[state.level].title;description='被窝已着陆。人还没醒，出发吧。';}
 else if(c.kind==='depart'){kicker=`第 ${state.level+1} 关完成`;title=state.level===0?'下一站：早高峰':'下一站：假装准时';description='抓好被角，准备失重换乘。';}
 else if(t<2.7){kicker='09:00 · 全勤工位';title='终于，可以掀被子上班了。';description='这一路，也没那么难嘛。';}
 else if(t<5.2){kicker='通勤系统正在重启…';title='等等，这个天花板怎么…';description='工位、地铁、公司，都在往后退。';}
 else if(t<8.5){kicker='07:55 · 你的卧室';title='原来，刚才只是在梦里上班。';description='你连被窝都没有离开过。';}
 else{kicker='08:59 · 闹钟大作';title='啊啊啊，根本没起床！';description='要迟到了——！';if(!endingSound){endingSound=true;[0,.23,.46,.75,1,1.25].forEach(d=>tone(920,.18,'square',.025,d));}}
 $('#cinema-kicker').textContent=kicker;$('#cinema-title').textContent=title;$('#cinema-description').textContent=description;$('#cinema').className=`cinema ${c.kind}${c.kind==='ending'&&t>=2.7&&t<5.2?' warp':''}${c.kind==='ending'&&t>=8.5?' panic':''}`;
 $('#dream-flash').style.opacity=c.kind==='ending'?String(Math.max(0,1-Math.abs(t-5.2)/.6)):c.kind==='depart'?String(Math.max(0,(t-2.5)/1)):String(Math.max(0,1-t*2));
}
function renderLabels(){
 if(!state)return;if(state.cinematic){labels.forEach(e=>e.remove());labels.clear();return;}const rect=$('#stage').getBoundingClientRect(),active=new Set();
 scene.views.forEach((v,i)=>{for(const p of state.players){const pos=scene.project(p,i),key=`${i}-${p.id}`;if(!pos?.visible||p.id===v.player)continue;active.add(key);let el=labels.get(key);if(!el){el=document.createElement('div');el.className='player-label';el.style.setProperty('--player',COLORS[p.color]);$('#player-labels').append(el);labels.set(key,el);}el.textContent=p.ready?'✓ 已到位':`${p.color+1}P ${p.name}`;el.style.left=`${rect.left+pos.x}px`;el.style.top=`${rect.top+pos.y}px`;}});
 for(const [key,el]of labels)if(!active.has(key)){el.remove();labels.delete(key);}
}

function renderSkins(){const s=prefs.skins[skinPlayer];$$('[data-skin-player]').forEach(b=>{b.classList.toggle('active',Number(b.dataset.skinPlayer)===skinPlayer);b.setAttribute('aria-pressed',Number(b.dataset.skinPlayer)===skinPlayer);});$$('[data-color]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.color===s.color));$$('[data-pattern]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pattern===s.pattern));$('#color-name').textContent=colorNames[FABRICS.indexOf(s.color)];$('#pattern-name').textContent=patternNames[s.pattern];updateSkinSummary();}
function openSkins(){resetInput();skinPlayer=0;show('#skin-players',mode==='duo'&&!room);$('#skin-dialog').showModal();preview||=new BedPreview($('#skin-preview'));renderSkins();}
function changeSkin(part){prefs.skins[skinPlayer]=cleanSkin({...prefs.skins[skinPlayer],...part});save();renderSkins();makeMenu();if(room)send({type:'skin',skin:prefs.skins[0]});tone(500,.065,'sine',.025);}
FABRICS.forEach((color,i)=>{const b=document.createElement('button');b.dataset.color=color;b.style.setProperty('--swatch',color);b.setAttribute('aria-label',colorNames[i]);b.onclick=()=>changeSkin({color});$('#swatches').append(b);});
$$('[data-pattern]').forEach(b=>b.onclick=()=>changeSkin({pattern:b.dataset.pattern}));
$$('[data-skin-player]').forEach(b=>b.onclick=()=>{skinPlayer=Number(b.dataset.skinPlayer);renderSkins();});
$('#skin-open').onclick=$('#lobby-skin').onclick=openSkins;$('#skin-done').onclick=()=>$('#skin-dialog').close();

function send(data){if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify(data));}
function busy(on){pending=on;$('#start').disabled=on;$('#join-form button[type=submit]').disabled=on;}
function renderRoom(){
  show('#setup',!room);show('#lobby',!!room);if(!room)return;
  $('#copy-code').textContent=room.code;$('#roster').replaceChildren();
  for(let i=0;i<4;i++){const p=room.players[i],slot=document.createElement('div');slot.className='roster-slot'+(p?'':' empty');const dot=document.createElement('i'),name=document.createElement('b');dot.style.background=p?COLORS[p.color]:'#c7dce5';name.textContent=p?`${p.id===room.host?'♔ ':''}${p.name}`:'等一床被窝';slot.append(dot,name);$('#roster').append(slot);}
  const isHost=room.host===myId;$('#room-start').disabled=!isHost||room.players.length<2;$('#room-start').textContent=isHost?(room.players.length<2?'等朋友加入，一起出发':'一起出发 →'):'等房主带大家出发';
  $('#room-note').textContent=isHost?(publicOnline?'分享邀请链接，朋友打开后即可加入。':'朋友连接同一 Wi-Fi 后，打开邀请链接即可加入。'):'已加入房间，可以先选好自己的被窝。';
  if(state&&overlayKind){previousPhase='';phaseUI();}
  if(!state)makeMenu();
}
async function connect(action,code=''){
  if(staticDemo){toast('展示版支持单人和同屏双人，暂不支持跨设备联机。');return;}
  if(pending)return;busy(true);$('#join-error').textContent='';
  await networkReady;
  if(socket){socket.onclose=null;socket.close();}
  const ws=cloudTransport?new CloudConnection():new WebSocket(`${location.protocol==='https:'?'wss:':'ws:'}//${location.host}/play`);socket=ws;
  const timeout=setTimeout(()=>{if(pending){ws.close();busy(false);toast(publicOnline?'连接超时，请检查网络后重试。':'连接超时，请确认游戏已启动，设备处于同一 Wi-Fi。');}},8000);
  ws.onopen=()=>send({type:action,code,name:prefs.name,skin:prefs.skins[0]});
  ws.onmessage=event=>{
    let m;try{m=JSON.parse(event.data);}catch{return;}
    if(m.type==='hello'){myId=m.id;return;}
    if(m.type==='roster'){clearTimeout(timeout);busy(false);room=m;mode='network';$('#join-dialog').close();renderRoom();return;}
    if(m.type==='started'){begin(m.state);return;}
    if(m.type==='state'){if(state)state=m.state;return;}
    if(m.type==='lobby'){home();return;}
    if(m.type==='pong'){latency=Math.max(0,Math.round(performance.now()-m.at));return;}
    if(m.type==='error'){clearTimeout(timeout);busy(false);$('#join-error').textContent=m.message;toast(m.message);}
  };
  ws.onclose=()=>{clearTimeout(timeout);busy(false);if(socket!==ws)return;socket=null;myId=null;if(room){room=null;home();renderRoom();chooseMode('network');toast('连接已断开。请重新加入房间。');}};
  ws.onerror=()=>{clearTimeout(timeout);busy(false);$('#join-error').textContent=publicOnline?'暂时连不上云端房间，请检查网络后重试。':'连不上游戏房间，请检查游戏地址与 Wi-Fi。';toast(publicOnline?'联机暂时中断，请重新加入房间。':'连接失败，请确认房主的游戏仍在运行。');};
}
function leaveRoom(){send({type:'leave'});if(socket){socket.onclose=null;socket.close();socket=null;}room=null;myId=null;busy(false);home();renderRoom();chooseMode('network');}
async function copy(textValue){try{if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(textValue);else{const field=document.createElement('textarea');field.value=textValue;field.style.position='fixed';field.style.opacity='0';document.body.append(field);field.select();const ok=document.execCommand('copy');field.remove();if(!ok)throw Error();}toast(publicOnline?'已复制，发给朋友就能一起玩。':'已复制，发给同一 Wi-Fi 下的朋友。');}catch{toast(textValue);$('#toast').classList.add('copy-fallback');}}

$$('[data-mode]').forEach(b=>b.onclick=()=>{if(!pending)chooseMode(b.dataset.mode);});
$$('[data-level]').forEach(b=>b.onclick=()=>chooseLevel(Number(b.dataset.level)));
$('#start').onclick=()=>{tone(620,.12);if(mode==='network')connect('create');else startLocal();};
$('#room-start').onclick=()=>send({type:'start',level:selectedLevel});$('#leave-room').onclick=leaveRoom;
$('#copy-code').onclick=()=>copy(room.code);$('#copy-invite').onclick=()=>{const base=['localhost','127.0.0.1','::1'].includes(location.hostname)?networkUrls[0]:location.origin;if(!base){toast('没有找到 Wi-Fi 地址，请先连接局域网再邀请。');return;}copy(`${base}/?room=${room.code}`);};
$('#join-open').onclick=()=>{$('#nickname').value=prefs.name;$('#join-error').textContent='';$('#join-dialog').showModal();};
$('#join-form').onsubmit=e=>{e.preventDefault();prefs.name=$('#nickname').value.trim().slice(0,12);save();connect('join',$('#room-input').value.trim().toUpperCase());};
$('#help-open').onclick=()=>$('#help-dialog').showModal();$('.close-help').onclick=()=>$('#help-dialog').close();
$$('.close-dialog').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$$('dialog').forEach(d=>{d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});d.addEventListener('close',resetInput);});
$('#pause').onclick=pause;$('#result-primary').onclick=()=>advance();$('#result-secondary').onclick=()=>room&&room.host!==myId?leaveRoom():advance(true);$('#result-home').onclick=backToLobby;
$('.brand').onclick=e=>{e.preventDefault();if(state)pause();else if(room)leaveRoom();};
$('#sound').onclick=()=>{prefs.sound=!prefs.sound;save();audio.setEnabled(prefs.sound);updateSettings();tone(660);};$('#quality').onclick=()=>{prefs.low=!prefs.low;save();scene.quality(prefs.low);updateSettings();};
$('#fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('这个浏览器暂不支持全屏，可放大窗口游玩。');}};
function updateSettings(){$('#sound').textContent=prefs.sound?'♪ 声音开':'♪ 声音关';$('#sound').setAttribute('aria-pressed',prefs.sound);$('#sound').setAttribute('aria-label',prefs.sound?'关闭声音':'开启声音');$('#quality').textContent=prefs.low?'画质 · 流畅':'画质 · 细腻';}
window.addEventListener('keydown',e=>{if(!state||$$('dialog').some(d=>d.open))return;if(e.code==='Escape'){e.preventDefault();if(!e.repeat)pause();return;}if(['KeyW','KeyA','KeyS','KeyD','KeyE','Space','ShiftLeft','ShiftRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyK','KeyL','KeyJ','KeyQ','KeyR','KeyU','KeyO','KeyF','KeyH','KeyV','KeyC','KeyN'].includes(e.code)){e.preventDefault();keys.add(e.code);if(!e.repeat){if(['Space','KeyL'].includes(e.code))pulse('jump',e.code==='KeyL'?1:0);if(['KeyE','KeyK'].includes(e.code))pulse('grab',e.code==='KeyK'?1:0);}if(e.code==='KeyV')scene.resetCamera();}});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{resetInput();if(state?.phase==='playing'&&!room)pause();});
document.addEventListener('visibilitychange',()=>{resetInput();if(document.hidden&&state?.phase==='playing'&&!room)pause();});
const joystick=$('#joystick');let pointer=null;
function moveStick(e){if(pointer!==e.pointerId)return;const r=joystick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,len=Math.hypot(x,z),k=len>34?34/len:1;touch.x=x*k/34;touch.z=z*k/34;$('#stick').style.transform=`translate(${x*k}px,${z*k}px)`;}
joystick.onpointerdown=e=>{pointer=e.pointerId;joystick.setPointerCapture(pointer);moveStick(e);};joystick.onpointermove=moveStick;
joystick.onpointerup=joystick.onpointercancel=joystick.onlostpointercapture=()=>{pointer=null;touch.x=touch.z=0;$('#stick').style.transform='';};
$$('[data-action]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);touch[b.dataset.action]=true;pulse(b.dataset.action);b.classList.add('pressed');};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{touch[b.dataset.action]=false;b.classList.remove('pressed');};});


let cameraDrag=null;
$('#stage').addEventListener('contextmenu',e=>e.preventDefault());
$('#stage').addEventListener('pointerdown',e=>{if(!state){cameraDrag={id:e.pointerId,x:e.clientX,menu:true};$('#stage').setPointerCapture(e.pointerId);return;}if(overlayKind||state.cinematic)return;const rect=$('#stage').getBoundingClientRect(),index=scene.split?(rect.width>=rect.height?Number(e.clientX>rect.left+rect.width/2):Number(e.clientY>rect.top+rect.height/2)):0;
 if(e.pointerType==='touch'||e.button===2)cameraDrag={id:e.pointerId,x:e.clientX,index};else if(e.button===0){mouseGrab=true;pulse('grab');e.preventDefault();}
 $('#stage').setPointerCapture(e.pointerId);
});
$('#stage').addEventListener('pointermove',e=>{if(cameraDrag?.id!==e.pointerId)return;const delta=-(e.clientX-cameraDrag.x)*.007;if(cameraDrag.menu)scene.turnMenu(delta);else scene.rotate(cameraDrag.index,delta);cameraDrag.x=e.clientX;});
for(const event of ['pointerup','pointercancel','lostpointercapture'])$('#stage').addEventListener(event,()=>{cameraDrag=null;mouseGrab=false;});
$('#stage').addEventListener('wheel',e=>{if(!state)return;e.preventDefault();const rect=$('#stage').getBoundingClientRect(),index=scene.split?(rect.width>=rect.height?Number(e.clientX>rect.left+rect.width/2):Number(e.clientY>rect.top+rect.height/2)):0;scene.rotate(index,-e.deltaX*.006);scene.zoom(e.deltaY*.004,index);},{passive:false});
$('#camera-reset').onclick=()=>scene.resetCamera();

window.addEventListener('pointerdown',()=>audio.unlock());
window.addEventListener('keydown',()=>audio.unlock());
function frame(now){
  const dt=Math.min(.05,(now-(lastFrame||now))/1000);lastFrame=now;
  if(state){
    if(!overlayKind){scene.rotate(0,(Number(keys.has('KeyR'))-Number(keys.has('KeyQ')))*dt*1.5);if(scene.split)scene.rotate(1,(Number(keys.has('KeyO'))-Number(keys.has('KeyU')))*dt*1.5);}
    if(!room){accumulator+=dt;while(accumulator>=1/60){stepWorld(state,{p1:input(),p2:input(1)},1/60);accumulator-=1/60;}}
    else if(now-networkTick>33){networkTick=now;send({type:'input',input:input()});}
    if(state.phase==='playing'&&state.players.some(p=>p.hit>.26)&&now-lastHud>90)tone(140,.08,'triangle',.025);
    phaseUI();
  }
  if(room&&now-lastPing>2000){lastPing=now;send({type:'ping',at:now});}
  if(now-lastHud>100){hud();lastHud=now;}
  audio.update(state,myId||'p1',scene.split);cinemaUI();scene.draw(state||menuState,dt,!state);renderLabels();
  if(preview&&$('#skin-dialog').open)preview.draw(prefs.skins[skinPlayer],now/1000);
  requestAnimationFrame(frame);
}
Object.defineProperty(window,'__game',{get:()=>({mode,room:room?structuredClone({code:room.code,host:room.host,players:room.players}):null,myId,state:state?structuredClone(state):null,skins:structuredClone(prefs.skins),selectedLevel,views:scene?.views.map(v=>({player:v.player,x:v.x,y:v.y,w:v.w,h:v.h})),camera:scene?.orbits.map(o=>({...o}))})});
try{
  scene=new GameScene($('#stage'));scene.quality(prefs.low);makeMenu();updateCaption();updateSettings();updateSkinSummary();refreshProgress();show('#loading',false);requestAnimationFrame(frame);
  const invite=new URLSearchParams(location.search).get('room');if(!staticDemo&&invite&&/^[a-f0-9]{6}$/i.test(invite)){chooseMode('network');$('#room-input').value=invite.toUpperCase();$('#nickname').value=prefs.name;$('#join-dialog').showModal();}
}catch(error){console.error(error);$('#loading').classList.add('error-screen');$('#loading b').textContent='被窝没能展开';$('#loading p').textContent='请使用支持 WebGL 的新版 Chrome、Edge 或 Safari，并开启浏览器图形加速。';}
