// Original, locally synthesized music and foley. No external audio downloads.
export class GameAudio{
 constructor(){this.enabled=true;this.context=null;this.nextBeat=0;this.beat=0;this.lastEffect=0;this.previous=new Map();}
 init(context){
  if(this.context)return;const c=this.context=context||new AudioContext();
  this.master=c.createGain();this.master.gain.value=this.enabled?.8:0;
  const limiter=c.createDynamicsCompressor();limiter.threshold.value=-14;limiter.ratio.value=4;
  this.master.connect(limiter);limiter.connect(c.destination);
  this.music=c.createGain();this.music.gain.value=.65;this.music.connect(this.master);
  this.effects=c.createGain();this.effects.gain.value=1.8;this.effects.connect(this.master);
  this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const data=this.noise.getChannelData(0);let seed=13;
  for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/4294967296)*2-1;}
 }
 unlock(){try{this.init();if(this.context.state==='suspended')this.context.resume();}catch{}}
 setEnabled(value){this.enabled=value;if(this.context){this.master.gain.cancelScheduledValues(this.context.currentTime);this.master.gain.setTargetAtTime(value?.8:0,this.context.currentTime,.025);}}
 note(freq,time,duration=.18,gain=.07,type='sine',bus=this.effects,slide=1){
  const c=this.context,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,time);o.frequency.exponentialRampToValueAtTime(Math.max(25,freq*slide),time+duration);
  g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(gain,time+.012);g.gain.exponentialRampToValueAtTime(.0001,time+duration);
  o.connect(g);g.connect(bus);o.start(time);o.stop(time+duration+.025);o.onended=()=>{o.disconnect();g.disconnect();};
 }
 hiss(time,duration=.18,gain=.08,cutoff=1700){
  const c=this.context,n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=this.noise;f.type='bandpass';f.frequency.value=cutoff;f.Q.value=.6;
  g.gain.setValueAtTime(.0001,time);g.gain.linearRampToValueAtTime(gain,time+.015);g.gain.exponentialRampToValueAtTime(.0001,time+duration);
  n.connect(f);f.connect(g);g.connect(this.effects);n.start(time);n.stop(time+duration+.02);n.onended=()=>{n.disconnect();f.disconnect();g.disconnect();};
 }
 tone(freq,duration=.13,type='sine',gain=.055,delay=0){if(!this.enabled)return;this.unlock();if(this.context)this.note(freq,this.context.currentTime+delay,duration,gain,type,this.effects,.7);}
 musicStep(step,time,level=0){
  const melody=[74,78,81,78,76,74,71,69,71,74,78,74,76,78,81,0,79,78,76,74,71,74,76,78,81,83,81,78,76,74,0,69];
  const midi=n=>440*2**((n-69)/12),transpose=level===1?2:level===2?-2:0,bar=Math.floor(step/4),root=[50,55,57,50,55,50,57,50][bar%8]+transpose,n=melody[step%32];
  if(n)this.note(midi(n+transpose),time,.28,.1,'sine',this.music);
  if(step%2===0)this.note(midi(root),time,.4,.12,'triangle',this.music);
  if(step%4===0)for(const interval of [12,16,19])this.note(midi(root+interval),time,.7,.022,'triangle',this.music);
  if(step%4===2)this.note(145,time,.075,.06,'triangle',this.music,.45);
  // Soft offbeat marimba answers the melody.
  if(step%8===7)this.note(midi(86+transpose),time+.27,.18,.055,'sine',this.music);
 }
 update(s,listener='p1',split=false){
  if(!this.context)return;const c=this.context,t=c.currentTime,active=this.enabled&&!document.hidden&&s&&s.phase!=='paused';
  this.master.gain.setTargetAtTime(active?.8:0,t,.045);
  if(!active){this.nextBeat=t;this.lastEffect=t;return;}
  if(!['playing','outro'].includes(s.phase)){this.nextBeat=t;this.lastEffect=t;return;}
  if(this.nextBeat<t-.6)this.nextBeat=t;
  while(this.nextBeat<t+.1){this.musicStep(this.beat++,this.nextBeat,s.level);this.nextBeat+=60/108;}
  const listeners=split?s.players:s.players.filter(p=>p.id===listener),heard=point=>Math.max(0,...listeners.map(p=>Math.max(0,1-Math.hypot(p.x-point.x,p.z-point.z)/17)));
  const key=s.level+':'+s.players.map(p=>p.id).join();
  if(this.key!==key||s.elapsed<this.lastElapsed){this.previous.clear();this.key=key;}this.lastElapsed=s.elapsed;
  for(const p of s.players){
   const old=this.previous.get(p.id)||{...p,tasks:{...p.tasks}},volume=heard(p);
   if(volume){
    if(p.vy>7&&old.vy<=7)this.note(260,t,.18,.075*volume,'sine',this.effects,2.1);
    if(p.inflate>.25&&old.inflate<=.25)this.hiss(t,.35,.13*volume,850);
    if((p.brushStrokes||0)>(old.brushStrokes||0))this.hiss(t,.13,.17*volume,2400);
    if(p.coffeeRound>old.coffeeRound||Object.keys(p.tasks).some(k=>p.tasks[k]&&!old.tasks[k])){this.note(880,t,.16,.09*volume);this.note(1175,t+.12,.23,.06*volume);}
   }
   this.previous.set(p.id,{...p,tasks:{...p.tasks}});
  }
  const alarm=s.stations.alarm;if(alarm&&alarm.progress>(this.alarmProgress||0)&&!s.cinematic)this.note(105,t,.14,.17,'triangle',this.effects,.45);this.alarmProgress=alarm?.progress||0;
  const toast=s.stations.toast;if(toast?.stage==='flying'&&this.toastStage!=='flying'){this.note(430,t,.15,.13,'triangle',this.effects,2.8);this.hiss(t,.07,.07,1800);}this.toastStage=toast?.stage;
  if(t-this.lastEffect<.26)return;this.lastEffect=t;
  if(alarm&&!alarm.done&&!s.cinematic){const v=heard({x:3,z:-5});if(v>.01){this.note(980,t,.09,.065*v,'square');this.note(1230,t+.13,.09,.045*v,'square');}}
  for(const p of s.players){const v=heard(p);if(!v)continue;if(p.activity==='wash'){this.hiss(t,.32,.13*v,1400);this.note(920+Math.sin(t*6)*160,t,.08,.017*v);}if(p.activity==='pump')this.hiss(t,.15,.1*v,450);if(p.activity==='coffee')this.hiss(t,.2,.085*v,700);}
 }
}
