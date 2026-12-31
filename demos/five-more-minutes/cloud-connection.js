// The public demo shares authoritative rooms across regions through the cloud API.
// Local play keeps the existing WebSocket connection.
export class CloudConnection {
  constructor(){
    this.readyState=0;this.code=null;this.queue=[];this.input={};this.pulses={};this.failures=0;
    this.token=[...crypto.getRandomValues(new Uint8Array(32))].map(v=>v.toString(16).padStart(2,'0')).join('');
    crypto.subtle.digest('SHA-256',new TextEncoder().encode(this.token)).then(digest=>{
      if(this.readyState===3)return;
      this.readyState=1;
      this.emit({type:'hello',id:[...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,'0')).join('').slice(0,20)});
      this.onopen?.();
    }).catch(()=>{this.onerror?.();this.close();});
  }
  emit(message){this.onmessage?.({data:JSON.stringify(message)});}
  send(raw){
    if(this.readyState!==1)return;
    const message=JSON.parse(raw);
    if(message.type==='input'){
      this.input=message.input;
      for(const key of ['jump','grab'])this.pulses[key]||=message.input[key];
    }else if(message.type==='ping')this.ping=message.at;
    else if(message.type!=='leave'){this.queue.push(message);this.pump();}
  }
  async request(message,keepalive=false){
    return fetch('/api/play',{method:'POST',headers:{'Content-Type':'application/json','X-Game-Token':this.token},body:JSON.stringify(message),cache:'no-store',keepalive,...(!keepalive?{signal:AbortSignal.timeout(7000)}:{})});
  }
  async pump(){
    if(this.inflight||this.readyState!==1)return;
    clearTimeout(this.timer);
    const message=this.queue.shift()||(this.code?{type:'poll'}:null);if(!message)return;
    message.code||=this.code;
    const pulses=this.pulses;
    if(message.type==='poll'){message.input=this.input;message.pulses=pulses;this.pulses={};}
    this.inflight=true;const sentAt=performance.now(),ping=this.ping;
    try{
      const reply=await this.request(message),data=await reply.json();
      if(this.readyState===3){if(data.code)this.request({type:'leave',code:data.code},true).catch(()=>{});return;}
      if(!reply.ok){
        if(message.type==='poll'&&[401,404,410].includes(reply.status)){this.emit({type:'error',message:data.message});this.close();return;}
        if(reply.status===409){for(const key of ['jump','grab'])this.pulses[key]||=pulses[key];if(message.type!=='poll')this.queue.unshift(message);return;}
        if(reply.status>=500)throw Error(data.message);
        this.emit({type:'error',message:data.message});return;
      }
      this.failures=0;this.code=data.code;
      const roster=JSON.stringify(data.roster);
      if(roster!==this.roster){this.roster=roster;this.emit(data.roster);}
      if(data.state){this.emit({type:this.round!==data.round?'started':'state',state:data.state});this.round=data.round;}
      else if(this.playing)this.emit({type:'lobby'});
      this.playing=!!data.state;
      if(ping!=null){this.emit({type:'pong',at:ping});if(this.ping===ping)this.ping=null;}
    }catch{
      for(const key of ['jump','grab'])this.pulses[key]||=pulses[key];
      this.failures++;
      if(message.type!=='poll')this.emit({type:'error',message:'房间暂时连不上，请稍后重试。'});
      if(this.failures>=3){this.onerror?.();this.close();}
    }finally{
      this.inflight=false;
      if(this.readyState===1&&(this.code||this.queue.length))this.timer=setTimeout(()=>this.pump(),this.failures?800:this.queue.length?0:Math.max(20,(this.playing?100:700)-(performance.now()-sentAt)));
    }
  }
  close(){
    if(this.readyState===3)return;
    this.readyState=3;clearTimeout(this.timer);
    if(this.code)this.request({type:'leave',code:this.code},true).catch(()=>{});
    this.onclose?.();
  }
}
