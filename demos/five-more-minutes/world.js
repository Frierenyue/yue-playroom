import {LEVELS} from './levels.js';
import {allTasksDone,startInteraction,updateActivities,updateBoss,movingHazards,advanceCinematic,updateBridge} from './routine.js';
export {interactionFor,interactionHint,taskDone,movingHazards,toastPosition} from './routine.js';
export {LEVELS};
export const COLORS=['#168cf4','#ff947f','#91c94b','#b391ec'];
export const NAMES=['蓝莓被窝','蜜桃被窝','青苹果被窝','葡萄被窝'];
export const FABRICS=[...COLORS,'#4ecbc6','#f0c45e'];
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function cleanSkin(s={}){return{color:FABRICS.includes(s?.color)?s.color:FABRICS[0],pattern:['plain','stripe','cloud','stars'].includes(s?.pattern)?s.pattern:'cloud'};}
export function cleanInput(u={}){u=u&&typeof u==='object'?u:{};return{x:clamp(Number(u.x)||0,-1,1),z:clamp(Number(u.z)||0,-1,1),grab:u.grab===true,roll:u.roll===true,brake:u.brake===true,rescue:u.rescue===true,jump:u.jump===true,inflate:u.inflate===true};}
export const inside=(p,b,margin=0)=>Math.abs(p.x-b.x)<b.w/2-margin&&Math.abs(p.z-b.z)<b.d/2-margin;
export function createWorld(level=0,players=[{id:'p1',color:0}]){
 const l=LEVELS[level];
 return{level,teamCheckpoint:0,waterUntil:0,bridge:{pressure:0,nearHeld:false,farHeld:false,latched:false},cinematic:{kind:'arrival',time:0},rng:Math.floor(Math.random()*4294967296),boss:{phase:'idle',round:0,resolved:0,penalties:0,nextAt:null,until:0},trafficUntil:0,notice:null,stations:Object.fromEntries(l.stations.map(t=>[t.id,{user:null,progress:0,done:false,strokes:0,direction:null,lastStroke:0,stage:'idle',since:0,launch:0}])),phase:'playing',time:l.time,elapsed:0,bumps:0,rescues:0,ticks:0,events:[],mechanisms:Object.fromEntries(l.mechanisms.map(m=>[m.id,{open:false,charge:0}])),
 players:players.map((p,i)=>{const x=l.start[0]-(i%2)*2,z=l.start[1]+Math.floor(i/2)*2.4;return{id:p.id,name:p.name||NAMES[i],color:p.color??i,skin:cleanSkin(p.skin||{color:FABRICS[p.color??i]}),x,z,y:0,vx:0,vz:0,vy:0,angle:Math.PI/2,roll:0,r:.73,grab:null,grabWas:false,ready:false,dock:0,fall:0,hit:0,safe:[x,z,0],checkpoint:0,rescueHold:0,support:null,tasks:level>0?{dress:true}:{},coffeeRound:0,using:null,activity:null,workProgress:0,grabTime:0,jumpWas:false,jumpBuffer:0,inflate:0,grounded:false,landed:false,climbing:null};}),
 props:l.props.map(p=>({...p,vx:0,vz:0,vy:0,angle:0,fall:0,hit:0,start:[p.x,p.z,p.y],support:null}))};
}
function journey(t,period){const a=(t%period)/period;return a<.18?0:a<.43?(a-.18)/.25:a<.68?1:1-(a-.68)/.32;}
export function platformsAt(s,time=s.elapsed){return LEVELS[s.level].platforms.map(p=>({...p,[p.axis]:p.from+(p.to-p.from)*journey(time,p.period)}));}
export function floorHeight(f,x){return(f.y||0)+(f.rise?clamp((x-(f.x-f.w/2))/f.w,0,1)*f.rise:0);}
export function floorsAt(s){return [...LEVELS[s.level].floors.filter(f=>!f.requires||s.mechanisms[f.requires].open&&(f.requires!=='bridge'||s.bridge.pressure>=.55||s.bridge.latched)),...platformsAt(s)];}
export function doorSolids(s){
 const l=LEVELS[s.level],gates=l.mechanisms.filter(m=>m.gate&&!s.mechanisms[m.id].open).map(m=>({...m.gate,type:'gate'}));
 for(const h of l.hazards){if(h.type==='shutter'&&((s.elapsed+h.offset)%h.period)>h.period*.44)gates.push({...h,type:'gate'});if(h.type==='sweeper')gates.push({...h,angle:s.elapsed*h.speed,omega:h.speed});}
 return [...gates,...movingHazards(s)];
}
export function goalFor(s,p){return s.level===2?{x:249,z:[-6,-2,2,6][p.color],w:3.5,d:3,y:6}:LEVELS[s.level].goal;}
export function zoneFor(s,p){return LEVELS[s.level].zones.find(z=>inside(p,z))||LEVELS[s.level].zones[p.checkpoint||0];}
export function objectiveFor(s,p){const z=zoneFor(s,p),l=LEVELS[s.level];return{index:z.index,title:z.title,hint:z.hint,complete:z.index<5&&s.mechanisms[l.mechanisms[z.index]?.id]?.open};}
function impact(s,p,speed){if(speed>2.1&&p.hit<=0){p.hit=.3;s.bumps++;s.events.push({type:'bump',x:p.x,z:p.z});}}
function collideRect(s,p,b){
 if(p.y>b.y+b.h+.1||p.y+.75<b.y)return;
 const c=Math.cos(b.angle||0),n=Math.sin(b.angle||0),rx=p.x-b.x,rz=p.z-b.z,lx=c*rx-n*rz,lz=n*rx+c*rz;
 const qx=clamp(lx,-b.w/2,b.w/2),qz=clamp(lz,-b.d/2,b.d/2);let dx=lx-qx,dz=lz-qz,d=Math.hypot(dx,dz);
 if(d>=p.r)return;
 if(d<.0001){const ax=b.w/2-Math.abs(lx),az=b.d/2-Math.abs(lz);if(ax<az){dx=lx<0?-1:1;dz=0;d=-ax;}else{dx=0;dz=lz<0?-1:1;d=-az;}}else{dx/=d;dz/=d;}
 const nx=c*dx+n*dz,nz=-n*dx+c*dz,pen=p.r-d;p.x+=nx*pen;p.z+=nz*pen;
 const ovx=b.vx||(b.omega||0)*rz,ovz=b.vz||-(b.omega||0)*rx,v=(p.vx-ovx)*nx+(p.vz-ovz)*nz;
 if(v<0){impact(s,p,-v);p.vx-=v*nx*1.3;p.vz-=v*nz*1.3;}
}
function collideBodies(s,a,b){
 if(Math.abs(a.y-b.y)>.8||a.fall>.2||b.fall>.2)return;
 let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),r=a.r+b.r;if(d>=r)return;
 if(d<.001){dx=.001;dz=0;d=.001;}
 const nx=dx/d,nz=dz/d,ma=a.mass||1,mb=b.mass||1,pen=r-d;
 a.x-=nx*pen*mb/(ma+mb);a.z-=nz*pen*mb/(ma+mb);b.x+=nx*pen*ma/(ma+mb);b.z+=nz*pen*ma/(ma+mb);
 const rel=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;if(rel<0){const j=-rel*(1.35+Math.max(a.inflate||0,b.inflate||0)*.7)/(ma+mb);a.vx-=j*mb*nx;a.vz-=j*mb*nz;b.vx+=j*ma*nx;b.vz+=j*ma*nz;impact(s,a,-rel);impact(s,b,-rel);}
}
function respawn(s,p){const point=p.mass?p.start:p.safe;[p.x,p.z,p.y]=point;p.vx=p.vz=p.vy=p.fall=0;p.grab=null;p.using=null;p.activity=null;p.workProgress=0;p.support=null;p.rescueHold=0;p.inflate=0;p.jumpBuffer=0;p.climbing=null;p.grounded=false;p.landed=false;for(const q of s.players)if(q.grab===p.id)q.grab=null;if(!p.mass){s.rescues++;s.events.push({type:'rescue'});}}
function padOccupied(pad,bodies){return bodies.some(p=>(pad.kind==='any'||p.mass)&&(!pad.item||p.id===pad.item)&&Math.abs(p.y-pad.y)<.4&&Math.hypot(p.x-pad.x,p.z-pad.z)<pad.r);}
export function stepWorld(s,inputs={},dt=1/60){
 if(['paused','won','lost'].includes(s.phase))return;dt=clamp(dt,0,1/30);if(advanceCinematic(s,dt))return;const oldTime=s.elapsed;s.time=Math.max(0,s.time-dt);s.elapsed+=dt;s.ticks++;s.events=[];
 updateBridge(s,inputs,dt);const l=LEVELS[s.level],bodies=[...s.players,...s.props],oldPlatforms=platformsAt(s,oldTime),platforms=platformsAt(s),solids=[...l.solids,...doorSolids(s)];
 for(const p of bodies){
  p.hit=Math.max(0,p.hit-dt);
  if(p.support){const a=oldPlatforms.find(f=>f.id===p.support),b=platforms.find(f=>f.id===p.support);if(a&&b&&inside(p,a,-.1)&&Math.abs(p.y-a.y)<.35){p.x+=b.x-a.x;p.z+=b.z-a.z;p.y+=b.y-a.y;}}
 }
 for(const p of s.players){
  const u=cleanInput(inputs[p.id]);p.landed=false;p.inflate=clamp(p.inflate+(u.inflate?1.8:-2.3)*dt,0,1);p.roll+=(Number(u.roll)-p.roll)*Math.min(1,dt*9);p.r=.73-.27*p.roll+p.inflate*.48;
  p.rescueHold=u.rescue?p.rescueHold+dt:0;if(p.rescueHold>1.2){respawn(s,p);continue;}
  const pole=l.poles.find(q=>Math.hypot(p.x-q.x,p.z-q.z)<q.r&&p.y>=q.y-.1&&p.y<q.top+.2);
  if(u.grab&&pole&&!p.using){p.climbing=pole.id;p.grab=null;}
  else if(!u.grab)p.climbing=null;
  if(p.climbing&&u.grab){const q=l.poles.find(q=>q.id===p.climbing);if(!q||Math.hypot(p.x-q.x,p.z-q.z)>q.r+.4)p.climbing=null;else{p.vx=p.vz=p.vy=0;p.x+=(q.x-.3-p.x)*Math.min(1,dt*9);p.z+=(q.z-p.z)*Math.min(1,dt*9);p.y+=u.jump?2.7*dt:0;if(p.y>=q.top+.16){p.x=q.x+1.1;p.y=q.top+.16;p.climbing=null;}}}
  p.jumpBuffer=u.jump&&!p.jumpWas?.16:Math.max(0,(p.jumpBuffer||0)-dt);
  if(p.jumpBuffer>0&&!p.climbing&&p.grounded){p.jumpBuffer=0;p.vy=8.8;p.grounded=false;p.fall=.001;s.events.push({type:'jump',player:p.id});for(const q of s.players)if(q.grab===p.id)q.grab=null;}
  p.jumpWas=u.jump;
  if(!u.grab){p.grab=null;p.grabWas=false;if(p.using&&l.stations.find(t=>t.id===p.using)?.kind!=='coffee')p.using=null;}else if(!p.grabWas){
   p.grabWas=true;
   if(!p.climbing&&!startInteraction(s,p)){const q=bodies.filter(q=>q.id!==p.id&&Math.abs(q.y-p.y)<1&&!q.fall).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(q&&Math.hypot(q.x-p.x,q.z-p.z)<2.6)p.grab=q.id;}
  }
  if(u.roll)for(const q of s.players)if(q.grab===p.id)q.grab=null;
  const len=Math.hypot(u.x,u.z),k=len>1?1/len:1,accel=9.4*(1-.25*p.roll)*(1-.72*p.inflate)*(p.climbing?0:1);
  p.vx+=u.x*k*accel*dt;p.vz+=u.z*k*accel*dt;
  const ice=l.hazards.some(h=>h.type==='ice'&&inside(p,h)&&Math.abs(p.y-h.y)<.4);
  const friction=u.brake||p.using||p.inflate>.2?9:len<.05?4.5:ice?.8:2-p.roll*.4;p.vx*=Math.exp(-friction*dt);p.vz*=Math.exp(-friction*dt);
  const speed=Math.hypot(p.vx,p.vz);if(speed>6.4){p.vx*=6.4/speed;p.vz*=6.4/speed;}
  if(speed>.25){const target=Math.atan2(p.vx,p.vz),delta=Math.atan2(Math.sin(target-p.angle),Math.cos(target-p.angle));p.angle+=delta*Math.min(1,dt*3.4);}
 }
 for(const p of s.players){if(!p.grab)continue;const q=bodies.find(b=>b.id===p.grab);if(!q){p.grab=null;continue;}const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d>5||Math.abs(p.y-q.y)>1.7){p.grab=null;continue;}if(d>1.48){const f=Math.min(42,(d-1.48)*30),fx=dx/d*f*dt,fz=dz/d*f*dt;p.vx+=fx;p.vz+=fz;q.vx-=fx/(q.mass||1);q.vz-=fz/(q.mass||1);}}
 const floors=floorsAt(s);
 for(const p of bodies){
  if(p.mass){p.vx*=Math.exp(-2.3*dt);p.vz*=Math.exp(-2.3*dt);p.angle+=p.vx*dt*.12;}
  for(const h of l.hazards)if(['belt','wind'].includes(h.type)&&inside(p,h)&&Math.abs(p.y-h.y)<.5){const power=h.type==='wind'?.35+.65*(.5+.5*Math.sin(s.elapsed*1.3)):1;p.vx+=(h.fx||0)*power*dt;p.vz+=(h.fz||0)*power*dt;}
  p.x+=p.vx*dt;p.z+=p.vz*dt;
  for(const b of solids)collideRect(s,p,b);
  // Raised floor edges stop a mattress until the lift or ramp is at its height.
  for(const f of floors)if(!f.rise&&f.y>p.y+.46)collideRect(s,p,{...f,type:'ledge',h:.5,y:f.y-.5});
 }
 for(let pass=0;pass<2;pass++)for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++)collideBodies(s,bodies[i],bodies[j]);
 for(const p of bodies){
  for(const b of solids)collideRect(s,p,b);
  const support=floors.filter(f=>inside(p,f,-.02)&&floorHeight(f,p.x)<=p.y+.46).sort((a,b)=>floorHeight(b,p.x)-floorHeight(a,p.x))[0];
  if(p.climbing){p.fall=0;p.support=null;p.grounded=false;}
  else if(support&&p.vy<=0&&p.y+p.vy*dt<=floorHeight(support,p.x)+.18){p.landed=p.fall>.12;p.y=floorHeight(support,p.x);p.vy=0;p.fall=0;p.grounded=true;p.support=support.id||null;}
  else{p.vy-=19*dt;p.y+=p.vy*dt;p.fall+=dt;p.grounded=false;p.support=null;}
  if(p.y<(p.mass?p.start[2]:p.safe[2])-10){respawn(s,p);continue;}
  if(p.mass)continue;
  for(let i=s.teamCheckpoint+1;i<l.checkpoints.length;i++){const c=l.checkpoints[i];if(Math.abs(c.y-p.y)<.4&&Math.abs(p.x-c.x)<3.4&&Math.abs(p.z-c.z)<9.2){s.teamCheckpoint=i;for(const q of s.players){q.checkpoint=i;q.safe=[c.x,c.z+(q.color-1.5)*1.4,c.y];}s.notice={id:s.ticks,text:`${p.name} 点亮全队存档 ${i+1}，长按回队友即可跟上`};s.events.push({type:'checkpoint',index:i});}}
  const g=goalFor(s,p),unlocked=l.mechanisms.every(m=>s.mechanisms[m.id].open)&&(s.level!==2||s.boss.resolved>0&&['idle','covered'].includes(s.boss.phase)),there=unlocked&&inside(p,g)&&Math.abs(p.y-g.y)<.4&&Math.hypot(p.vx,p.vz)<1.15;
  p.dock=there?p.dock+dt:0;p.ready=p.dock>.8;
 }
 updateActivities(s,inputs,dt);updateBoss(s);
 for(const m of l.mechanisms){const v=s.mechanisms[m.id];if(v.open)continue;v.charge=allTasksDone(s,m)&&(m.pads||[]).every(p=>padOccupied(p,bodies))?Math.min(2.1,v.charge+dt):Math.max(0,v.charge-dt*2);if(v.charge>=2.1){v.open=true;s.events.push({type:'unlock',id:m.id});}}
 if(s.players.length&&s.players.every(p=>p.ready)){s.phase='outro';s.cinematic={kind:s.level===2?'ending':'depart',time:0};s.events.push({type:'win'});}else if(s.time<=0){s.phase='lost';s.events.push({type:'alarm'});}
}
