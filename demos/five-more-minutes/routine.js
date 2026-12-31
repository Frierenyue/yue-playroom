import {LEVELS} from './levels.js';

export function taskDone(s,t,p){return t.kind==='coffee'?p.coffeeRound===s.boss.round:t.personal?!!p.tasks[t.id]:s.stations[t.id].done;}
export function allTasksDone(s,m){return(m.tasks||[]).every(id=>{const t=LEVELS[s.level].stations.find(t=>t.id===id);return t.personal?s.players.every(p=>taskDone(s,t,p)):s.stations[id].done;});}
const nearby=(p,t,r=t.r)=>Math.hypot(p.x-t.x,p.z-t.z)<r&&Math.abs(p.y-t.y)<.65;
export function interactionFor(s,p){
 return LEVELS[s.level].stations.filter(t=>nearby(p,t)).filter(t=>{
  if(t.kind==='coffee')return ['warning','active'].includes(s.boss.phase)&&!taskDone(s,t,p);
  if(t.kind==='pump')return true;
  if(t.kind==='toast')return !s.players.every(q=>taskDone(s,t,q));
  if(t.kind==='traffic')return !taskDone(s,t,p)||s.trafficUntil-s.elapsed<3;
  return !taskDone(s,t,p);
 }).sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z)).map(t=>{
  const occupied=['brush','wash','coffee'].includes(t.kind)&&s.stations[t.id].user&&s.stations[t.id].user!==p.id;
  return{station:t,busy:!!occupied,progress:s.stations[t.id].user===p.id?s.stations[t.id].progress/t.duration:0};
 })[0]||null;
}
export function interactionHint(s,p,key='E / 左键',jump='空格',inflate='Shift'){
 const b=LEVELS[s.level].coopBridge;
 if(p.climbing)return '抱住了！按住 '+key+' ＋ '+jump+' 爬上楼，松手落下';
 if(nearby(p,b.near,2.5))return s.bridge.latched?'大家都过来了，桥已固定':s.bridge.pressure>=.55?'桥撑起来了！继续按住 '+inflate+'，让队友去对岸接应':'按住 '+inflate+' 托起桥；单人可把黄色箱子放到圆垫';
 if(nearby(p,b.far,2.5)&&!s.bridge.latched)return '按住 '+key+' 拉住桥，让最后一位队友过来';
 const target=interactionFor(s,p);if(!target)return '';
 if(target.busy)return '正在被队友占用，可以等一等，也可以把人拖开';
 const t=target.station,v=s.stations[t.id];
 return {
  alarm:'在金圈里按 '+jump+' 跳起拍闹钟 · '+Math.min(3,v.progress)+' / 3 下',
  brush:'按住 '+key+' 抓牙刷，来回移动刷六次 · '+(p.brushStrokes||0)+' / 6',
  wash:s.elapsed<s.waterUntil?'站在蓝圈里冲水洗脸 · 水还剩 '+Math.ceil(s.waterUntil-s.elapsed)+' 秒':'去右侧点一下水泵，或让队友帮你供水',
  pump:'点 '+key+' 放水 8 秒；按住可持续给队友供水',
  wardrobe:'点 '+key+'，西装直接套在被窝外面',
  toast:v.stage==='baking'?'面包要弹出来了！看金色落点圈':v.stage==='flying'?'追到金色圈里，跳起来接面包！':'点 '+key+' 烤一片，去金色落点接住',
  map:'指针进入绿区时，点一下 '+key,
  clock:'指针进入绿区时，点一下 '+key,
  coffee:p.using===t.id?'咖啡在出杯，松手也能等；别被队友拖走':'点 '+key+' 买咖啡，在旁边等出杯',
  traffic:'点 '+key+' 亮绿灯，招呼队友过马路',
  ticket:'点一下 '+key+' 刷卡',
  elevator:'点一下 '+key+' 叫梯，也可以从旁边跳楼梯',
  train:'点一下 '+key+' 呼叫下一班列车'
 }[t.kind]||'点 '+key+' · '+t.title;
}
function complete(s,t,p){
 const v=s.stations[t.id];if(t.kind==='coffee')p.coffeeRound=s.boss.round;
 else if(t.personal)p.tasks[t.id]=true;else v.done=true;
 if(t.kind==='traffic')s.trafficUntil=s.elapsed+18;
 s.notice={id:s.ticks,text:p.name+' · '+t.title+'好了'};
 s.events.push({type:'task',id:t.id,player:p.id});p.using=null;v.user=null;
}
export function startInteraction(s,p){
 const b=LEVELS[s.level].coopBridge;if(nearby(p,b.far,2.5)&&!s.bridge.latched)return true;
 const target=interactionFor(s,p);if(!target||target.busy)return false;
 const t=target.station,v=s.stations[t.id];
 if(['alarm','wash'].includes(t.kind))return false;
 if(t.kind==='toast'){
  if(v.stage==='idle'){v.stage='baking';v.since=s.elapsed;v.launch++;s.events.push({type:'toaster'});}return true;
 }
 if(['map','clock'].includes(t.kind)){
  const dial=(s.elapsed*.48)%1;
  if(dial>=.28&&dial<=.72)complete(s,t,p);
  else{s.notice={id:s.ticks,text:'早了一点！等指针进绿色区，再点一下'};s.events.push({type:'miss'});}
  return true;
 }
 if(!['brush','coffee','pump'].includes(t.kind)){complete(s,t,p);return true;}
 p.using=t.id;v.user=p.id;v.progress=0;v.direction=null;return true;
}
export function toastPosition(s){
 const t=LEVELS[s.level].stations.find(t=>t.kind==='toast');if(!t)return null;
 const v=s.stations[t.id],spots=[[-3.4,0],[-2.7,-2.8],[0,-3.6]],offset=spots[(Math.max(1,v.launch)-1)%spots.length];
 const x=t.x+offset[0],z=t.z+offset[1],flight=Math.max(0,Math.min(1,(s.elapsed-v.since)/1.8));
 return {x,z,y:t.y+.75,breadX:t.x+(x-t.x)*flight,breadZ:t.z+(z-t.z)*flight,breadY:t.y+1+Math.sin(flight*Math.PI)*2.3,flight,active:v.stage==='flying',stage:v.stage};
}
export function updateActivities(s,inputs,dt){
 const stations=LEVELS[s.level].stations;
 for(const p of s.players){p.activity=null;p.workProgress=0;}
 for(const t of stations){
  const v=s.stations[t.id];
  if(t.kind==='alarm'&&!v.done){
   for(const p of s.players)if(p.landed&&nearby(p,t,2.6)){v.progress++;p.activity='alarm';s.events.push({type:'slam'});if(v.progress>=3){complete(s,t,p);break;}}
   continue;
  }
  if(t.kind==='toast'){
   if(v.stage==='baking'&&s.elapsed-v.since>1.2){v.stage='flying';v.since=s.elapsed;s.events.push({type:'pop'});}
   if(v.stage==='flying'){
    const q=toastPosition(s),catcher=s.players.find(p=>!taskDone(s,t,p)&&Math.hypot(p.x-q.breadX,p.z-q.breadZ)<1.15&&Math.abs(p.y+.8-q.breadY)<.8);
    if(catcher){complete(s,t,catcher);v.stage='idle';s.events.push({type:'catch'});}
    else if(s.elapsed-v.since>1.8){v.stage='idle';s.notice={id:s.ticks,text:'早餐落地了。再烤一片，提前去金圈接！'};}
   }continue;
  }
  if(t.kind==='wash'){
   const eligible=s.players.filter(p=>!taskDone(s,t,p)&&nearby(p,t));
   const p=eligible.find(p=>p.id===v.user)||eligible[0];v.user=p?.id||null;
   if(p&&s.elapsed<s.waterUntil){p.washProgress=(p.washProgress||0)+dt;v.progress=p.washProgress;p.activity='wash';p.workProgress=Math.min(1,v.progress/t.duration);if(v.progress>=t.duration)complete(s,t,p);}
   continue;
  }
  if(!['brush','coffee','pump'].includes(t.kind))continue;
  const p=s.players.find(p=>p.id===v.user),u=p?inputs[p.id]||{}:{};
  if(!p||p.using!==t.id||t.kind!=='coffee'&&!u.grab||!nearby(p,t)||p.fall>.1){if(p&&p.using===t.id)p.using=null;v.user=null;v.progress=0;continue;}
  p.activity=t.kind;
  if(t.kind==='pump'){s.waterUntil=s.elapsed+8;continue;}
  if(t.kind==='brush'){
   const x=Number(u.x)||0,z=Number(u.z)||0,len=Math.hypot(x,z);
   if(len>.4){const d={x:x/len,z:z/len};if(!v.direction)v.direction=d;else if(d.x*v.direction.x+d.z*v.direction.z<-.35&&s.elapsed-v.lastStroke>.16){p.brushStrokes=(p.brushStrokes||0)+1;v.direction=d;v.lastStroke=s.elapsed;s.events.push({type:'brush'});}}
   v.progress=p.brushStrokes||0;
  }else v.progress+=dt;
  p.workProgress=Math.min(1,v.progress/t.duration);
  if(v.progress>=t.duration)complete(s,t,p);
 }
 // Pulling a colleague can also accidentally pull their excuse out of their hands.
 for(const p of s.players){
  const q=s.players.find(q=>q.id===p.grab);p.grabTime=q?p.grabTime+dt:0;
  if(q&&p.grabTime>.8&&['warning','active'].includes(s.boss.phase)&&p.coffeeRound!==s.boss.round&&q.coffeeRound===s.boss.round){p.coffeeRound=s.boss.round;q.coffeeRound=0;p.grabTime=0;s.notice={id:s.ticks,text:p.name+' 顺走了 '+q.name+' 的咖啡'};}
 }
}
export function updateBridge(s,inputs,dt){
 const b=LEVELS[s.level].coopBridge,v=s.bridge;
 if(!s.mechanisms.bridge.open){v.pressure=0;return;}
 v.nearHeld=s.players.some(p=>nearby(p,b.near)&&inputs[p.id]?.inflate&&p.inflate>.35)||s.props.some(p=>nearby(p,b.near,1.65));
 v.farHeld=s.players.some(p=>nearby(p,b.far,2.5)&&inputs[p.id]?.grab);
 if(s.players.every(p=>p.x>=123&&p.y>=2.8)){if(!v.latched)s.notice={id:s.ticks,text:'全员过桥！桥已固定，接应成功'};v.latched=true;}
 v.pressure=Math.max(0,Math.min(1,v.pressure+(v.latched||v.nearHeld||v.farHeld?1.1:-.3)*dt));
}
function random(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296;}
export function updateBoss(s){
 if(s.level!==2)return;const b=s.boss;
 if(b.phase==='idle'){
  if(s.teamCheckpoint<2||s.teamCheckpoint>=5&&b.round>0)return;
  if(b.nextAt===null)b.nextAt=s.elapsed+8+random(s)*14;
  if(s.elapsed<b.nextAt)return;
  b.round++;b.phase='warning';b.until=s.elapsed+4;b.penalties=0;const c=LEVELS[2].checkpoints[s.teamCheckpoint];b.x=c.x+12;b.y=c.y;b.z=-5;
  s.notice={id:s.ticks,text:'电梯叮了一声……老板来了！每人买一杯咖啡。'};
 }else if(b.phase==='warning'&&s.elapsed>=b.until){b.phase='active';b.until=s.elapsed+40;}
 if(['warning','active'].includes(b.phase)&&s.players.every(p=>p.coffeeRound===b.round)){
  b.phase='covered';b.until=s.elapsed+4;b.resolved++;s.notice={id:s.ticks,text:'全员举杯：「我们只是下楼买咖啡！」'};
 }else if(b.phase==='active'&&s.elapsed>=b.until){
  s.time=Math.max(0,s.time-12);b.penalties++;b.until=s.elapsed+30;s.notice={id:s.ticks,text:'老板：「那你的咖啡呢？」耽误了 12 秒，赶快去买。'};
 }else if(b.phase==='covered'&&s.elapsed>=b.until){b.phase='idle';b.nextAt=s.elapsed+50+random(s)*35;}
}
export function movingHazards(s){return LEVELS[s.level].hazards.filter(h=>['car','commuter'].includes(h.type)).map(h=>{
 if(h.type==='car'){const stopped=s.elapsed<s.trafficUntil;return{...h,z:stopped?15:-14+((s.elapsed*5.8+h.offset)%28),vz:stopped?0:5.8};}
 return{...h,z:h.z+Math.sin(s.elapsed*.8+h.offset)*1.7,vz:Math.cos(s.elapsed*.8+h.offset)*1.36};
});}
export function advanceCinematic(s,dt){
 if(!s.cinematic)return false;s.cinematic.time+=dt;
 if(s.cinematic.kind==='arrival'){if(s.cinematic.time>=1.8)s.cinematic=null;return true;}
 if(s.cinematic.time>=(s.cinematic.kind==='ending'?12.5:3.5))s.phase='won';
 return true;
}
