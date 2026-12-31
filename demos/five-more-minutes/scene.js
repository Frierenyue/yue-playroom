import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {LEVELS,COLORS,cleanSkin,platformsAt,doorSolids,createWorld,movingHazards,taskDone,toastPosition} from './world.js';

const mats=new Map();
function mat(color,rough=.82,metal=0){const key=[color,rough,metal].join();if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal}));return mats.get(key);}
const glass=new THREE.MeshPhysicalMaterial({color:'#7bcfea',transparent:true,opacity:.33,roughness:.12,metalness:.18,clearcoat:1,side:THREE.DoubleSide,depthWrite:false});
const blueGlass=new THREE.MeshPhysicalMaterial({color:'#1699df',transparent:true,opacity:.6,roughness:.12,metalness:.25,clearcoat:1,side:THREE.DoubleSide});
const silver=mat('#d6e5eb',.23,.72);
const sphereGeo=new THREE.SphereGeometry(1,20,14);
const fabrics=new Map();
function fabric(s){
  s=cleanSkin(s);const key=s.color+s.pattern;if(fabrics.has(key))return fabrics.get(key);
  const c=document.createElement('canvas');c.width=256;c.height=256;const ctx=c.getContext('2d');
  ctx.fillStyle=s.color;ctx.fillRect(0,0,256,256);ctx.fillStyle='rgba(255,255,255,.57)';
  if(s.pattern==='stripe')for(let y=0;y<256;y+=48)ctx.fillRect(0,y,256,17);
  if(s.pattern==='cloud')for(let y=28;y<256;y+=76)for(let x=20+(y%2)*13;x<256;x+=88){ctx.beginPath();ctx.ellipse(x,y,17,8,0,0,Math.PI*2);ctx.ellipse(x-7,y-6,8,8,0,0,Math.PI*2);ctx.ellipse(x+4,y-9,11,10,0,0,Math.PI*2);ctx.fill();}
  if(s.pattern==='stars')for(let y=30;y<256;y+=65)for(let x=30;x<256;x+=65){ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?5:12;ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}ctx.closePath();ctx.fill();}
  ctx.fillStyle='rgba(244,234,211,.14)';ctx.fillRect(0,0,256,256);
  for(let i=0;i<256;i+=3){ctx.fillStyle='rgba(255,249,222,.14)';ctx.fillRect(i,0,1,256);ctx.fillStyle='rgba(60,74,53,.08)';ctx.fillRect(0,i,256,1);}
  ctx.strokeStyle='rgba(255,251,226,.5)';ctx.lineWidth=1;ctx.setLineDash([3,3]);
  for(let i=8;i<256;i+=62){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,256);ctx.moveTo(0,i);ctx.lineTo(256,i);ctx.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;fabrics.set(key,t);return t;
}
function dress(b,skin){const s=cleanSkin(skin),key=s.color+s.pattern;if(b.skinKey===key)return;b.skinKey=key;b.quilt.material.map=fabric(s);b.quilt.material.color.set('#ffffff');b.quilt.material.needsUpdate=true;b.clothes.forEach(m=>m.material=mat(s.color,.8));}
function mesh(parent,geo,material,x,y,z){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function box(parent,w,h,d,x,y,z,color='#ffffff',radius=.08,material){return mesh(parent,new RoundedBoxGeometry(w,h,d,2,Math.min(radius,w/3,h/3,d/3)),material||mat(color),x,y,z);}
function orb(parent,r,x,y,z,color,material){const m=mesh(parent,sphereGeo,material||mat(color),x,y,z);m.scale.setScalar(r);return m;}
function rod(parent,a,b,r=.045,color='#cadfea',material){const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a));const m=mesh(parent,new THREE.CylinderGeometry(r,r,v.length(),10),material||mat(color,.3,.3),...(new THREE.Vector3(...a).addScaledVector(v,.5).toArray()));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return m;}
function ring(parent,r,x,y,z,color='#68c741'){const m=mesh(parent,new THREE.TorusGeometry(r,.028,8,48),mat(color,.25,.1),x,y,z);m.rotation.x=-Math.PI/2;return m;}
function label(parent,text,x,y,z,{size=1.4,color='#246d99',bg=null,w=512,h=128}={}){
  const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');
  if(bg){ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(0,0,w,h,28);ctx.fill();}
  ctx.fillStyle=color;ctx.font=`600 ${h*.43}px "PingFang SC", "Microsoft YaHei", sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,w/2,h/2,w*.92);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthWrite:false,toneMapped:false}));m.position.set(x,y,z);m.scale.set(size*w/h,size,1);parent.add(m);return m;
}
function plant(parent,x,z,scale=1){
  const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);parent.add(g);
  mesh(g,new THREE.CylinderGeometry(.5,.35,.65,24),mat('#e7dec5',.9),0,.32,0);
  mesh(g,new THREE.CylinderGeometry(.41,.41,.04,20),mat('#6f7358'),0,.67,0);
  for(let i=0;i<7;i++){const a=i*2.399,rad=.35+(i%2)*.1;rod(g,[0,.65,0],[Math.cos(a)*rad,1.3+i*.09,Math.sin(a)*rad],.025,'#609d30');const leaf=orb(g,.4,Math.cos(a)*rad,1.3+i*.09,Math.sin(a)*rad,i%2?'#91aa77':'#b2bf8a');leaf.scale.set(.17,.5,.24);leaf.rotation.z=-Math.cos(a)*.5;leaf.rotation.x=Math.sin(a)*.5;}
}
function floorTexture(color){const c=document.createElement('canvas');c.width=256;c.height=256;const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,256,256);ctx.strokeStyle='rgba(70,123,149,.19)';ctx.lineWidth=2;ctx.strokeRect(0,0,256,256);ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(1,1,127,127);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(9,4.5);t.colorSpace=THREE.SRGBColorSpace;return t;}

export class GameScene {
  constructor(container){
    this.container=container;this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=.9;container.appendChild(this.renderer.domElement);
    this.renderer.domElement.setAttribute('aria-label','再睡五分钟三维游戏场景');
    this.scene=new THREE.Scene();this.worldFog=new THREE.Fog('#e6e6d5',48,175);this.scene.fog=this.worldFog;
    const sky=document.createElement('canvas');sky.width=8;sky.height=512;const ctx=sky.getContext('2d'),grad=ctx.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#9ebbb7');grad.addColorStop(.5,'#d9dfc9');grad.addColorStop(1,'#f2ebd7');ctx.fillStyle=grad;ctx.fillRect(0,0,8,512);this.worldSky=new THREE.CanvasTexture(sky);this.worldSky.colorSpace=THREE.SRGBColorSpace;this.scene.background=this.worldSky;
    const pmrem=new THREE.PMREMGenerator(this.renderer);this.scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;pmrem.dispose();this.scene.environmentIntensity=.4;
    this.scene.add(new THREE.HemisphereLight('#fff7e3','#b0b39a',1.6));this.sun=new THREE.DirectionalLight('#fff2d6',2.5);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);Object.assign(this.sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,near:1,far:85});this.sun.shadow.bias=-.00035;this.sun.shadow.normalBias=.025;this.scene.add(this.sun,this.sun.target);
    this.static=new THREE.Group();this.dynamic=new THREE.Group();this.scene.add(this.static,this.dynamic);this.beds=new Map();this.items=new Map();this.level=-1;this.clock=0;this.split=false;this.views=[];this.orbits=[{yaw:-1.15,zoom:5.8},{yaw:-1.15,zoom:5.8}];this.follow=[];
    this.cameras=[new THREE.PerspectiveCamera(57,1,.12,240),new THREE.PerspectiveCamera(57,1,.12,240)];this.menuCamera=new THREE.OrthographicCamera(-12,12,10,-10,.1,100);this.camera=this.cameras[0];
    this.menuYaw=0;this.menuRoom=new THREE.Group();this.menuCharacters=new THREE.Group();this.menuBeds=new Map();this.scene.add(this.menuRoom,this.menuCharacters);this.buildMenuRoom();
    this.buildSurroundings();this.resize=new ResizeObserver(()=>this.fit());this.resize.observe(container);this.fit();
  }
  fit(){const w=this.container.clientWidth,h=this.container.clientHeight;if(w&&h)this.renderer.setSize(w,h);}
  quality(low){this.low=low;this.renderer.setPixelRatio(low?1:Math.min(devicePixelRatio,1.5));this.renderer.shadowMap.enabled=!low;this.fit();}
  rotate(index,delta){this.orbits[index].yaw+=delta;}
  zoom(delta,index=0){this.orbits[index].zoom=THREE.MathUtils.clamp(this.orbits[index].zoom+delta,4.2,12);}
  resetCamera(){this.orbits.forEach(o=>{o.yaw=-1.15;o.zoom=5.8;});this.follow=[];}
  turnMenu(delta){this.menuYaw=THREE.MathUtils.clamp(this.menuYaw+delta,-.5,.5);}
  movement(x,z,index=0){const a=this.orbits[index].yaw;return{x:x*Math.cos(a)+z*Math.sin(a),z:-x*Math.sin(a)+z*Math.cos(a)};}
  buildMenuRoom(){
    const g=this.menuRoom;
    const shadow=mesh(g,new THREE.PlaneGeometry(100,100),new THREE.ShadowMaterial({opacity:.12}),0,-1.05,0);shadow.rotation.x=-Math.PI/2;shadow.castShadow=false;
    box(g,14.8,.65,12.2,0,-.48,0,'#bca781',.23);box(g,14.5,.12,12,0,-.13,0,'#e0c79c',.05);
    for(let i=0;i<18;i++)for(let j=0;j<3;j++){
      const x=-6.87+i*.808,z=-3.94+j*3.95;
      box(g,.792,.065,3.92,x,-.035,z,['#e0c8a1','#d8be94','#e7d1ac','#dfc49b'][(i+j*3)%4],.014);
    }
    box(g,14.65,5.9,.3,0,2.85,-5.98,'#a2b296',.08);box(g,.3,5.9,12.05,-7.18,2.85,0,'#bdc7ac',.08);
    box(g,14.7,.16,.4,0,5.86,-5.98,'#d4dac4',.05);box(g,.4,.16,12.1,-7.18,5.86,0,'#d4dac4',.05);
    box(g,14.25,.35,.14,0,.2,-5.77,'#e7e3ce',.025);box(g,.14,.35,11.8,-6.97,.2,0,'#e7e3ce',.025);
    const rug=document.createElement('canvas');rug.width=rug.height=256;const r=rug.getContext('2d');r.fillStyle='#e8dcc1';r.fillRect(0,0,256,256);
    for(let i=0;i<256;i+=32){r.fillStyle='#a3b19177';r.fillRect(i,0,16,256);r.fillRect(0,i,256,16);}
    for(let i=0;i<256;i+=2){r.fillStyle='#fff8da24';r.fillRect(i,0,1,256);r.fillRect(0,i,256,1);}
    r.strokeStyle='#f4ebd6';r.lineWidth=5;r.strokeRect(6,6,244,244);r.strokeStyle='#879d6e';r.lineWidth=1;r.setLineDash([3,3]);r.strokeRect(12,12,232,232);
    const rugMap=new THREE.CanvasTexture(rug);rugMap.colorSpace=THREE.SRGBColorSpace;
    this.rugMaterial=new THREE.MeshStandardMaterial({map:rugMap,roughness:1});box(g,8.9,.075,7.25,.1,.07,.9,null,.13,this.rugMaterial);
    for(let i=0;i<32;i++)for(const side of [-1,1])rod(g,[-4.1+i*.27,.09,.9+side*3.62],[-4.1+i*.27,.065,.9+side*3.81],.024,'#e9e2ca',mat('#e9e2ca'));
    // A cutaway window keeps the sleepy character in warm morning light.
    box(g,5.6,3.5,.22,-.9,3.8,-5.68,'#f4efd9',.1);box(g,5.22,3.12,.06,-.9,3.8,-5.54,'#bfd5ce',.035);
    for(let i=0;i<4;i++){const cloud=orb(g,.33,-2.5+i*.4,4.2+Math.sin(i)*.18,-5.47,'#f9f4df');cloud.scale.set(.6,.26,.07);}
    const sun=orb(g,.35,.55,4.65,-5.42,'#f1d38d');sun.scale.z=.12;
    box(g,.11,3.28,.12,-.9,3.8,-5.41,'#f7f1dc',.02);box(g,5.3,.11,.12,-.9,3.72,-5.4,'#f7f1dc',.02);box(g,5.85,.16,.65,-.9,2.05,-5.5,'#ece4cc',.04);
    rod(g,[-4.58,5.62,-5.28],[2.78,5.62,-5.28],.065,'#c6ae7f',mat('#c6ae7f'));
    for(const x of [-3.9,2.07])for(let i=0;i<6;i++)box(g,.27,3.77,.19,x+i*.2-.5,3.59,-5.19+Math.sin(i*1.5)*.08,i%2?'#eadcba':'#f4e8cb',.09);
    // A low dresser, a tiny alarm, and a mug make the room feel lived in.
    box(g,3.35,1.95,1.5,-4.85,1,-3.15,'#ceae84',.12);box(g,3.55,.17,1.64,-4.85,2.05,-3.15,'#e7cda3',.06);
    for(let i=0;i<3;i++){box(g,3.12,.51,.06,-4.85,.42+i*.56,-2.36,'#d8ba91',.05);for(const side of [-1,1])orb(g,.063,-4.85+side*.75,.43+i*.56,-2.29,'#8f9775');}
    for(let i=0;i<3;i++)box(g,.95,.12,.68,-5.45,2.18+i*.12,-3.04,['#c2ccb0','#f0ddb6','#839b8a'][i],.02);
    const alarm=new THREE.Group();alarm.position.set(-3.95,2.2,-3.03);g.add(alarm);
    box(alarm,1.24,.96,.5,0,.48,0,'#d8a259',.25);box(alarm,.96,.68,.045,0,.51,.275,'#f8eccc',.16);
    for(const side of [-1,1]){const bell=orb(alarm,.25,side*.4,1.05,0,'#d4a15c');bell.scale.set(.3,.18,.25);rod(alarm,[side*.3,0,0],[side*.43,-.14,.04],.045,'#aa8350');}
    rod(alarm,[0,.53,.31],[0,.76,.31],.025,'#727453',mat('#727453'));rod(alarm,[0,.53,.31],[-.23,.46,.31],.025,'#727453',mat('#727453'));
    box(g,1.8,.17,1.9,4.15,1.3,-1.6,'#d7bd93',.09);for(const x of [-.65,.65])for(const z of [-.67,.67])rod(g,[4.15+x,.06,-1.6+z],[4.15+x,1.3,-1.6+z],.075,'#c1a57d',mat('#c1a57d'));
    mesh(g,new THREE.CylinderGeometry(.33,.43,.12,24),mat('#a9b49b'),4.2,1.46,-1.9);rod(g,[4.2,1.46,-1.9],[4.2,2.3,-1.9],.055,'#9ca481',mat('#9ca481'));
    mesh(g,new THREE.CylinderGeometry(.43,.7,.75,32),mat('#efe0b7'),4.2,2.55,-1.9);
    mesh(g,new THREE.CylinderGeometry(.21,.18,.4,24),mat('#e9b394'),3.83,1.59,-.99);mesh(g,new THREE.CylinderGeometry(.16,.16,.015,24),mat('#8c7760'),3.83,1.8,-.99);const handle=mesh(g,new THREE.TorusGeometry(.15,.04,8,20),mat('#e9b394'),4.09,1.62,-.99);handle.rotation.y=Math.PI/2;
    box(g,2.15,2.75,.15,4.7,4.05,-5.73,'#d2b284',.04);box(g,1.91,2.5,.025,4.7,4.05,-5.63,'#f1e7ca',.01);
    const printSun=orb(g,.44,4.98,4.6,-5.59,'#d9aa67');printSun.scale.z=.035;
    for(let i=0;i<3;i++){const hill=orb(g,.7,4.12+i*.56,3.18,-5.58+i*.013,['#a1b090','#bac5a6','#7f9a83'][i]);hill.scale.set(.65,.55,.025);}
    plant(g,5.64,-3.75,1.5);
    for(let i=0;i<2;i++){const cushion=box(g,1.7,.43,1.5,4.65,.33+i*.37,3.64-i*.15,i?'#d0b57e':'#b5c5a5',.2);cushion.rotation.y=i?.2:-.14;}
    for(const x of [-.44,.44]){const slipper=box(g,.44,.16,.83,-1.4+x,.13,4.53,'#dba888',.14);slipper.rotation.y=-.32;box(slipper,.44,.13,.38,0,.1,-.12,'#ead0af',.12);}
    const tag=label(g,'还没醒 · 请轻推',.5,-.46,6.15,{size:.27,color:'#766e51',bg:'#efe6c9'});tag.material.rotation=0;
  }
  drawMenu(s){
    const w=this.container.clientWidth,h=this.container.clientHeight;if(!w||!h)return;
    for(const [id,b]of this.menuBeds)if(!s.players.some(p=>p.id===id)){this.clear(b.root);this.clear(b.grip);b.quilt.material.dispose();this.menuCharacters.remove(b.root,b.grip);this.menuBeds.delete(id);}
    const count=s.players.length;
    s.players.forEach((p,i)=>{
      const b=this.menuBeds.get(p.id)||GameScene.prototype.createBed.call({dynamic:this.menuCharacters,beds:this.menuBeds},p);dress(b,p.skin);
      const scale=count===1?2.65:count===2?2.05:1.58;
      b.root.scale.setScalar(scale);b.root.position.set(count===1?.15:count===2?(i-.5)*3.5:(i%2-.5)*3.3,.12,count>2?-.45+Math.floor(i/2)*3.7:1);
      b.root.rotation.y=count===1?-.13:(i%2?-.13:.11);b.quilt.scale.y=1+Math.sin(this.clock*1.7+i)*.026;b.head.rotation.z=Math.sin(this.clock*.8+i)*.035;b.zz.position.y=1.55+Math.sin(this.clock*1.2+i)*.08;b.aura.visible=false;
    });
    this.menuRoom.rotation.y=this.menuCharacters.rotation.y=this.menuYaw;
    const aspect=w/h,span=Math.max(10.6,12.5/aspect);this.menuCamera.left=-span*aspect;this.menuCamera.right=span*aspect;this.menuCamera.top=span;this.menuCamera.bottom=-span;this.menuCamera.updateProjectionMatrix();
    this.menuCamera.position.set(16,16,23);this.menuCamera.lookAt(0,1.8,0);
    this.views=[];this.renderer.setScissorTest(false);this.renderer.setViewport(0,0,w,h);this.lightAt(0,0,0);this.renderer.render(this.scene,this.menuCamera);
  }
  buildSurroundings(){
    const g=new THREE.Group();this.surroundings=g;this.scene.add(g);
    const water=mesh(g,new THREE.PlaneGeometry(800,500),new THREE.MeshStandardMaterial({color:'#74cddc',roughness:.22,metalness:.3}),120,-19,0);water.rotation.x=-Math.PI/2;
    for(let i=0;i<42;i++){const x=-70+i*10,z=i%2?54:-57,h=8+(i*11%24);box(g,5,h,6,x,h/2-18,z,i%3?'#bddfe5':'#90c6da',.2);for(let k=4;k<h;k+=4)box(g,5.06,.1,6.06,x,k-18,z,'#eaffff',.02);}
    for(let i=0;i<14;i++){const x=-55+i*26,z=i%2?-78:78,hill=orb(g,1,x,-16,z,'#80bd70');hill.scale.set(23,8,20);}
    for(let i=0;i<22;i++){const cloud=new THREE.Group();cloud.position.set(-55+i*16,11+(i%4)*5,i%2?-36:41);g.add(cloud);for(let j=0;j<4;j++){const c=orb(cloud,1,j*2.4,Math.sin(j)*.7,0,'#ffffff');c.scale.set(3.8,1.7,2.1);c.castShadow=false;}}
  }
  clear(group){while(group.children.length){const c=group.children[0];group.remove(c);c.traverse(o=>{if(o.isMesh&&o.geometry!==sphereGeo)o.geometry?.dispose();if(o.isSprite){o.material.map?.dispose();o.material.dispose();}else if(o.material?.userData?.owned){o.material.map?.dispose();o.material.dispose();}});}}
  setLevel(index){
    if(index===this.level)return;this.level=index;this.clear(this.static);this.clear(this.dynamic);this.beds.clear();this.items.clear();this.features=[];this.follow=[];
    const l=LEVELS[index];
    for(const f of l.floors){const g=new THREE.Group();this.static.add(g);this.buildFloor(g,f,l.palette[1]);if(f.requires)this.features.push({type:'bridge',id:f.requires,root:g});}
    for(const b of l.solids)this.buildObject(b);
    for(const z of l.zones)this.buildDistrict(z,index);
    for(const m of l.mechanisms){
      if(m.gate){const b=m.gate,g=new THREE.Group();g.position.set(b.x,b.y,b.z);this.dynamic.add(g);box(g,b.w,3,b.d,0,1.5,0,'#6aa7c2',.08);box(g,b.w+.02,.14,b.d-.2,0,1.3,0,'#eafcff',.02);label(g,m.title,0,3.6,0,{size:.6,color:'#3e6c82',bg:'#f1fdff'});this.features.push({type:'gate',id:m.id,root:g,y:b.y});}
      for(const p of m.pads||[]){const g=new THREE.Group();g.position.set(p.x,p.y+.03,p.z);this.static.add(g);const color=p.item==='blue-box'?'#3aaae9':p.item==='green-box'?'#8dbd48':'#e9bf55';const base=mesh(g,new THREE.CylinderGeometry(p.r,p.r,.14,36),mat(color,.3).clone(),0,.02,0);ring(g,p.r+.04,0,.11,0,'#f5fff2');label(g,p.kind==='any'?'站上来':p.item==='left-box'?'放上安检行李':p.item?'放上任务包':'放上物品',0,1.0,0,{size:.48,color:'#376d88',bg:'#f5ffff'});this.features.push({type:'pad',id:m.id,root:g,base,color});}
      if(m.switch){const p=m.switch,g=new THREE.Group();g.position.set(p.x,p.y,p.z);this.static.add(g);box(g,1,.95,1,0,.47,0,'#eefcff',.12);const button=orb(g,.27,0,1.05,0,'#29a5e6');button.material=button.material.clone();label(g,'E  出口开关',0,1.85,0,{size:.58,color:'#197fac',bg:'#efffff'});this.features.push({type:'switch',id:m.id,root:g,base:button});}
    }
    for(const t of l.stations)this.buildStation(t);
    for(const p of l.poles){rod(this.static,[p.x,p.y,p.z],[p.x,p.top+1.5,p.z],.18,'#72bbce');for(let y=.4;y<4;y+=.6)ring(this.static,.21,p.x,y,p.z,'#f4d380');label(this.static,'抱柱：E ＋ 空格 ↑',p.x,4.7,p.z,{size:.55,color:'#3b879e',bg:'#f0ffff'});}
    label(this.static,'空格 · 跳上二楼',65,3.4,6,{size:.6,color:'#398baa',bg:'#f2ffff'});
    const bridge=l.coopBridge;
    for(const side of ['near','far']){const p=bridge[side],g=new THREE.Group();g.position.set(p.x,p.y,p.z);this.static.add(g);const pad=mesh(g,new THREE.CylinderGeometry(1.65,1.65,.15,32),mat(side==='near'?'#f2cb78':'#8dcdd6').clone(),0,.07,0);ring(g,1.74,0,.17,0,'#f6ffff');if(side==='near'){for(let k=0;k<3;k++)ring(g,.2,0,.2+k*.2,0,'#a38b57');label(g,'Shift 充气托桥 / 箱子压住',0,2.5,0,{size:.52,color:'#7d704d',bg:'#fff7da'});}else{rod(g,[0,.2,0],[0,1.3,0],.1,'#6fa8b1');rod(g,[-.55,1.3,0],[.55,1.3,0],.08,'#f6d28d');label(g,'按住 E 接应最后一人',0,2.5,0,{size:.53,color:'#4d8992',bg:'#eeffff'});}this.features.push({type:'bridge-pad',side,root:g,base:pad});}

    for(const p of l.platforms){const g=new THREE.Group();this.dynamic.add(g);this.buildFloor(g,{...p,x:0,z:0,y:0},'#b5dfe9');for(const side of [-1,1])box(g,p.w,.45,.1,0,.28,side*(p.d/2-.1),'#28a0d0',.03);label(g,p.axis==='y'?(index===2?'公司电梯':'衣帽间升降梯'):'接驳浮台',0,.15,0,{size:.65,color:'#277b9c'});this.features.push({type:'platform',id:p.id,root:g});if(p.axis==='y')for(const side of [-1,1]){rod(this.static,[p.x,p.from,side*3.3],[p.x,p.to+4,side*3.3],.16,'#d7eef3');box(this.static,.9,1.3,.9,p.x,p.from+.65,side*3.3,'#55a5c6');}}
    for(const h of l.hazards){const g=new THREE.Group();g.position.set(h.x,h.y,h.z);this.dynamic.add(g);
      if(h.type==='belt'){box(g,h.w,.06,h.d,0,.03,0,'#a3c6d0',.02);for(let i=-h.w/2;i<h.w/2;i+=.65)box(g,.12,.09,h.d-.1,i,.06,0,'#dfecef',.015);label(g,index===1?'扶梯请站稳':'刚拖过的地板',0,.5,0,{size:.55,color:'#3b7a94'});}
      if(h.type==='wind'){for(let i=0;i<4;i++)rod(g,[-3+i*2,.15,-1.8],[-2.5+i*2,.15,1.8],.025,'#72bee2');}
      if(h.type==='shutter'){box(g,h.w,h.h,h.d,0,h.h/2,0,null,.07,glass);box(g,h.w+.1,.25,h.d,0,1.1,0,'#318fac',.03);const lamp=orb(g,.14,0,3,0,'#9cdd67');this.features.push({type:'shutter',definition:h,root:g,base:lamp});}
      if(h.type==='sweeper'){box(g,h.w,h.h,h.d,0,h.h/2,0,index===1?'#e8bf59':'#78afb7',.15);mesh(g,new THREE.CylinderGeometry(.28,.4,1.4,16),silver,0,.6,0);this.features.push({type:'sweeper',definition:h,root:g});}
      if(h.type==='car'){box(g,h.w,1,h.d,0,.6,0,h.offset?'#f4c06d':'#73b9dc',.28);box(g,h.w-.25,.65,2,0,1.4,0,null,.18,blueGlass);for(const x of [-1,1])for(const z of [-1,1])orb(g,.32,x*h.w/2,.35,z*1.4,'#42627b');this.features.push({type:'moving',id:h.id,root:g});}
      if(h.type==='commuter'){box(g,.8,.85,.5,0,.85,0,'#9baec3',.2);orb(g,.34,0,1.6,0,'#edc9ac');for(const x of [-.24,.24])box(g,.2,.55,.24,x,.27,0,'#566d84',.07);box(g,.44,.6,.7,.58,.58,0,'#d8b077',.07);this.features.push({type:'moving',id:h.id,root:g});}
      if(h.type==='ice'){box(g,h.w,.015,h.d,0,.016,0,null,.01,new THREE.MeshPhysicalMaterial({color:'#bce6ed',roughness:.08,metalness:.2,transparent:true,opacity:.25}));}
    }
    for(const [i,c]of l.checkpoints.entries()){const g=new THREE.Group();g.position.set(c.x,c.y,c.z);this.static.add(g);ring(g,1.4,0,.08,0,'#79c679');box(g,.12,.025,18,0,.035,0,'#b5dbb4',.01);label(g,`全队存档 ${i+1}`,0,.28,0,{size:.52,color:'#6a9980'});}
    if(index===2){const g=new THREE.Group();this.dynamic.add(g);box(g,1.05,1.15,.65,0,1,0,'#516a79',.18);orb(g,.41,0,1.95,0,'#efc5a6');box(g,.18,.64,.03,0,1.32,.35,'#e8bd6b',.02);for(const x of [-.3,.3])box(g,.24,.55,.3,x,.28,0,'#354d5d',.05);for(const x of [-.18,.18])ring(g,.12,x,2,.36,'#274454').rotation.x=0;label(g,'老板：来这么晚？',0,2.9,0,{size:.65,color:'#a66734',bg:'#fff1d8'});this.features.push({type:'boss',root:g});}
    this.worldLabels=[];this.static.traverse(o=>{if(o.isSprite)this.worldLabels.push(o);});this.dynamic.traverse(o=>{if(o.isSprite)this.worldLabels.push(o);});
    if(index===2){for(let i=0;i<4;i++){const z=[-6,-2,2,6][i];box(this.static,3.5,.03,3,249,6.03,z,COLORS[i],.06);this.buildObject({x:253,z,y:6,w:2,d:2,h:1.6,type:'deskCluster'});label(this.static,`${i+1} 号工位`,252,8.7,z,{size:.6,color:COLORS[i],bg:'#f5ffff'});}}
    else{const q=l.goal;box(this.static,q.w,.03,q.d,q.x,6.025,q.z,'#a7d483',.04);label(this.static,index===0?'早安电梯 · 全员集合':'最后一节车厢 · 全员集合',250,9,0,{size:.95,color:'#357654',bg:'#f3fff1'});}
  }
  buildFloor(g,f,color){
    if(f.rise){const geo=new THREE.BoxGeometry(f.w,.5,f.d);const a=geo.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,a.getY(i)+(a.getX(i)/f.w+.5)*f.rise);geo.computeVertexNormals();mesh(g,geo,mat('#b8dce5',.42),f.x,f.y-.25,f.z);for(const side of [-1,1])rod(g,[f.x-f.w/2,f.y+.65,f.z+side*f.d/2],[f.x+f.w/2,f.y+f.rise+.65,f.z+side*f.d/2],.07);return;}
    box(g,f.w,.5,f.d,f.x,f.y-.26,f.z,'#c7e1e5',.08);
    const texture=floorTexture(f.kind==='garden'?'#b5cf9c':this.level===0?'#decaa7':color);texture.repeat.set(f.w/3,f.d/3);const material=new THREE.MeshStandardMaterial({map:texture,roughness:.9,metalness:0});material.userData.owned=true;
    box(g,f.w,.04,f.d,f.x,f.y-.025,f.z,null,.01,material);box(g,f.w,.1,.08,f.x,f.y-.16,f.z+f.d/2,'#72c3dc',.02);
    if(f.kind==='step')box(g,.12,.07,f.d,f.x-f.w/2+.1,f.y+.015,f.z,'#f3ca7b',.02);
    if(f.kind==='bridge')for(let x=f.x-f.w/2+.5;x<f.x+f.w/2;x+=.9)box(g,.7,.4,f.d+.1,x,f.y-.5,f.z,'#7ac6d4',.18);
  }
  buildDistrict(z,index){
    const g=new THREE.Group();g.position.y=z.y;this.static.add(g);const c=z.x;
    for(const side of [-1,1]){
      if(index===0&&z.index!==3){
        if(side===-1){box(g,z.w,5.5,.22,c,2.75,-10,['#b8c4a7','#c2d4c4','#d6c9b3','#b8c4a7','#d2b8a0','#c4c9b4'][z.index],.06);box(g,z.w,.24,.3,c,.12,-9.8,'#eee5d0',.03);}
        else{box(g,z.w,.65,.2,c,.325,10,'#cec4a9',.04);box(g,z.w,.12,.29,c,.71,10,'#e8dec3',.03);}
      }else{
        for(let x=c-z.w/2+3;x<c+z.w/2;x+=8){box(g,.25,5.5,.25,x,2.75,side*10,'#edf7f5',.06);if(z.index!==3)box(g,7.6,3.7,.08,x+3.9,2.7,side*10,null,.04,glass);}
        box(g,z.w,.18,.3,c,5.55,side*10,'#eaf7f6',.04);
      }
      plant(g,c-8,side*10.8,1.7);plant(g,c+9,side*10.8,1.5);
    }
    for(const x of [c-z.w/2+4,c+z.w/2-4])rod(g,[x,5.5,-10],[x,5.5,10],.07,'#def0ef');
    label(g,z.title,c-7,4.1,-7.8,{size:.8,color:index===1?'#167ba8':'#448481',bg:'#eefbfc'});
    label(g,`0${z.index+1}  →`,c+z.w/2-5,3.9,0,{size:.6,color:'#4287a2',bg:'#f3ffff'});
    if(z.index===0){box(g,9,.025,9,-5,.03,0,'#c4dae1',.02,index===0?this.rugMaterial:null);label(g,index===0?'CLOUD APARTMENTS':index===1?'SKYLINE TRANSIT':'GLASS GARDEN',-7,5.6,-7,{size:.67,color:index===0?'#849571':'#6999a4'});}
    if(z.index===0&&index===0){
      box(g,.25,4.8,19.8,-13.8,2.4,0,'#d8d1b9',.02);box(g,.3,.18,19.8,-13.8,5,0,'#b6a988',.02);box(g,.18,2.4,1.8,-13.55,2.8,-4,'#c6aa7e',.08);box(g,.2,1.7,1.2,-13.4,2.8,-4,'#a2b7a0',.06);
      for(const x of [-6,-2,2]){box(g,3.2,3.6,.13,x,3.2,-9.7,'#f0e5c8',.035);box(g,2.7,3.2,.08,x,3.2,-9.6,'#bcd1c4',.025);box(g,.09,3.2,.08,x,3.2,-9.52,'#f9efd6',.02);box(g,2.7,.09,.08,x,3.2,-9.52,'#f9efd6',.02);for(const side of [-1,1])for(let k=0;k<3;k++)box(g,.2,3.75,.22,x+side*1.45+k*.13,3.2,-9.37,k%2?'#e1ceaa':'#ecdebf',.07);}
      const clock=mesh(g,new THREE.CylinderGeometry(.5,.5,.12,40),mat('#f8fbf3'),-5,4.9,-9.6);clock.rotation.x=Math.PI/2;rod(g,[-5,4.9,-9.5],[-5,5.2,-9.5],.025,'#366b89');rod(g,[-5,4.9,-9.5],[-4.75,4.8,-9.5],.025,'#366b89');
      for(const x of [-5.3,-2.7])box(g,.045,.8,.09,x,.95,-4.95,'#75928b',.018);
      orb(g,.27,-4,1.97,-6,'#90cde4');label(g,'07:55',-4,2.05,-5.75,{size:.25,color:'#327d99'});
    }
    if(index===1&&z.index===0){
      box(g,12,.025,19.5,11,.05,0,'#6d8693',.01);for(let x=6;x<=16;x+=1.5)box(g,.7,.03,4,x,.07,0,'#f4f3db',.01);
      for(const x of [4,18]){box(g,.12,.035,19.5,x,.08,0,'#f3d38a',.01);}
      label(g,'人行横道 · 被窝也算行人',1,3.3,0,{size:.7,color:'#357895',bg:'#f2fdff'});
    }
    if(index===0&&z.index===1){box(g,8,.035,8,47,.055,-5,'#c3e7e2',.02);box(g,7.5,1.7,.12,47,2.4,-8.8,null,.09,blueGlass);label(g,'共享洗漱间 · 你刷牙，我供水',47,4.2,-8,{size:.75,color:'#498883',bg:'#eefffa'});}
    if(index===0&&z.index===2){for(const x of [92,98,104]){rod(g,[x,0,-8],[x,2.8,-8],.08);rod(g,[x-2,2.8,-8],[x+2,2.8,-8],.07);for(let k=-1;k<=1;k++)box(g,.65,1.1,.2,x+k,1.9,-8,['#9ab5d9','#dfb1b3','#eed08c'][k+1],.12);}}
    if(z.index===0&&index===1){
      for(const x of [-8,0,8]){box(g,4.8,.65,.12,x,4.7,-9.55,'#217db5',.09);label(g,'晴空线  07:55  →',x,4.7,-9.4,{size:.45,color:'#f5feff'});}
    }
    if(z.index===0&&index===2){label(g,'HELLO, SLEEPYHEAD.',5,3.4,0,{size:.8,color:'#518882'});box(g,.65,.07,.8,3,1.72,.8,'#e5bd72',.02);for(let i=0;i<3;i++)box(g,.7,.04,.45,4+i*.18,1.73+i*.045,-.8,['#87bad1','#d5b276','#a4bf8e'][i],.02);}
    if(z.index===3&&index>0){box(g,.14,.035,19.5,131.9,.03,0,'#e7c273',.02);box(g,.14,.035,19.5,134.1,.03,0,'#e7c273',.02);label(g,'助跑 ＋ 空格 · 跃过断口',130,2.6,3.8,{size:.55,color:'#a4803d',bg:'#fff6db'});}
    if(z.index===3){for(let x=c-13;x<c+14;x+=7){plant(g,x,-8,1.8);plant(g,x,8,1.3);}for(let x=c-13;x<c+14;x+=9){rod(g,[x,0,-9],[x,6,-9],.11);rod(g,[x,6,-9],[x,7,0],.09);rod(g,[x,7,0],[x,6,9],.09);rod(g,[x,6,9],[x,0,9],.11);}}
    if(index===1&&z.index===5){for(let x=224;x<255;x+=5){box(g,3.9,1.7,.12,x,2.65,-9.85,null,.22,blueGlass);box(g,3.5,.45,1.6,x,.75,-8.3,'#3699c4',.15);box(g,3.5,1.1,.3,x,1.35,-9,'#58afd1',.12);}box(g,z.w,.22,.3,c,4.5,-10,'#268ab6',.04);}
  }
  buildStation(t){
    const g=new THREE.Group();g.position.set(t.x,t.y,t.z);this.static.add(g);
    const light=orb(g,.07,.5,.14,.5,'#eec770');light.material=light.material.clone();
    ring(g,t.kind==='alarm'?2.6:1.45,0,.06,0,['coffee','alarm','toast'].includes(t.kind)?'#e0b667':'#83c5cc');
    label(g,t.title,0,3.3,0,{size:.5,color:'#356e85',bg:'#f4ffff'});
    if(t.kind==='alarm'){
      box(g,1.2,.65,1.2,0,.33,0,'#bad1c9',.09);const clock=new THREE.Group();g.add(clock);box(clock,.8,.55,.5,0,1,0,'#f0b56c',.15);label(clock,'07:55',0,1.1,.29,{size:.24,color:'#775342',bg:'#fff1ce'});for(const x of [-.3,.3])orb(clock,.16,x,1.35,0,'#e59c67');this.features.push({type:'alarm',id:t.id,root:clock});
    }else if(['brush','wash'].includes(t.kind)){
      box(g,1.2,.9,1.2,0,.45,0,'#c0dbd8',.1);if(t.kind==='wash')mesh(g,new THREE.CylinderGeometry(.46,.4,.13,28),mat('#f5ffff'),0,.97,0);rod(g,[.35,.9,-.3],[.35,1.35,-.3],.055);rod(g,[.35,1.35,-.3],[.05,1.35,-.3],.055);orb(g,.13,-.4,1.14,.25,t.kind==='brush'?'#b7dda0':'#88cbe3');
      if(t.kind==='brush'){rod(g,[-.4,1.05,.25],[-.4,1.64,.25],.035,'#edb76c');box(g,.09,.17,.08,-.4,1.6,.25,'#f4ffff',.02);}
    }else if(t.kind==='pump'){
      box(g,1.1,.75,1.1,0,.4,0,'#8fcbd2',.13);rod(g,[0,.7,0],[0,1.45,0],.08,'#f2cb75');rod(g,[-.5,1.45,0],[.5,1.45,0],.08,'#f2cb75');label(g,'E · 供水',0,2,0,{size:.35,color:'#397e96',bg:'#f3ffff'});
    }else if(t.kind==='wardrobe'){
      box(g,1.25,2.5,1.2,0,1.25,0,'#b9c7d5',.1);for(const x of [-.34,.34])box(g,.53,2.23,.08,x,1.28,.65,x<0?'#f3d5b8':'#c2dbe9',.05);rod(g,[0,.4,.72],[0,2.15,.72],.025);orb(g,.065,.18,1.25,.74,'#a18a5d');
    }else if(t.kind==='coffee'){
      box(g,1.25,1.2,1.2,0,.6,0,'#ecce9f',.09);box(g,1.55,.14,1.35,0,2.1,0,'#88bcb0',.08);for(const x of [-.62,.62])rod(g,[x,.6,0],[x,2,0],.05,'#719b97');box(g,.5,.6,.5,0,1.5,0,'#567e85',.08);label(g,'借口咖啡',0,2.15,.75,{size:.29,color:'#fbf8e8',bg:'#68948f'});
    }else if(t.kind==='toast'){
      box(g,1.2,.85,1.2,0,.43,0,'#c3d6b6',.08);box(g,.8,.55,.55,0,1.15,0,'#edc98d',.13);for(const x of [-.18,.18])box(g,.1,.025,.4,x,1.45,0,'#6b786f',.02);
      const bread=new THREE.Group();this.dynamic.add(bread);box(bread,.65,.2,.65,0,0,0,'#bd844f',.13);box(bread,.49,.22,.48,0,.015,0,'#f4d59a',.11);const landing=new THREE.Group();this.static.add(landing);ring(landing,1.1,0,.06,0,'#e7b64e');label(landing,'早餐落点',0,.32,0,{size:.32,color:'#9c813f'});this.features.push({type:'toast',root:bread,landing});
    }else{
      box(g,1.1,1.15,1.1,0,.58,0,'#d9e8ea',.12);box(g,.15,.55,.75,-.56,1.15,0,'#3698bc',.04);orb(g,.19,0,1.29,0,t.kind==='traffic'?'#eea167':'#85bddb');label(g,{ticket:'嘀',map:'→',train:'到站',elevator:'↑',clock:'09:00',traffic:'等绿灯'}[t.kind]||'→',0,1.95,0,{size:.3,color:'#448498',bg:'#f2ffff'});
    }
    if(['map','clock'].includes(t.kind)){
      const dial=new THREE.Group();g.add(dial);dial.position.set(0,2.7,0);box(dial,2,.3,.18,0,0,0,'#d3e3e5',.06);box(dial,.88,.31,.2,0,0,0,'#91d09a',.04);const needle=box(dial,.05,.52,.24,-1,0,.03,'#f0a660',.02);this.features.push({type:'dial',needle});}
    if(t.kind==='wash'){
      const water=new THREE.Group();g.add(water);for(let i=0;i<9;i++){const drop=orb(water,.055,(i%3-.9)*.27,1.3+(i%4)*.32,1+(i%2)*.3,'#b4eaf4');drop.scale.y=.2;}this.features.push({type:'water',root:water});}
    if(t.kind==='traffic'){rod(g,[.65,0,0],[.65,3.1,0],.07,'#5f8999');box(g,.45,1.1,.4,.65,2.8,0,'#426776',.1);const red=orb(g,.13,.65,3.05,.25,'#ed786b'),green=orb(g,.13,.65,2.57,.25,'#77968a');red.material=red.material.clone();green.material=green.material.clone();this.features.push({type:'traffic-light',red,green});}
    this.features.push({type:'station',id:t.id,definition:t,root:g,base:light});
  }
  buildObject(b){
    if(b.type==='station')return;
    const g=new THREE.Group();g.position.set(b.x,b.y||0,b.z);this.static.add(g);const w=b.w,d=b.d,h=b.h||1.5,t=b.type;
    if(t==='glass'){box(g,w,h,d,0,h/2,0,null,.03,glass);box(g,w+.04,.12,d+.04,0,h,0,'#e6fbff',.02);return;}
    if(t==='rail'){box(g,w,.4,d,0,.26,0,'#d5e9eb',.03);box(g,w,.08,d,0,.88,0,'#5da7bd',.02);if(w>d)for(let x=-w/2+.4;x<w/2;x+=3)box(g,.07,.75,d,x,.4,0,'#e7f5f4',.02);else for(let z=-d/2+.4;z<d/2;z+=3)box(g,w,.75,.07,0,.4,z,'#e7f5f4',.02);return;}
    if(t==='wall'){box(g,w,h,d,0,h/2,0,'#d4e8e8',.07);box(g,w+.03,.14,d+.03,0,h,0,'#f3fcf8',.03);return;}
    if(t==='hedge'){box(g,w,1.25,d,0,.625,0,'#7ba560',.27);for(let z=-d/2+.4;z<d/2;z+=1.1){const leaf=orb(g,.8,0,1.2,z,'#91b86c');leaf.scale.set(w/2,.6,.8);}return;}
    if(t==='bench'||t==='sofa'){box(g,w,.4,d,0,.58,0,t==='sofa'?'#84b7a2':'#4fabc9',.17);box(g,w,.85,.3,0,1,-d/2+.15,t==='sofa'?'#a1c4ad':'#5cb8d6',.14);for(const side of [-1,1])box(g,.18,.5,d-.2,side*(w/2-.3),.25,0,'#e9f5f5',.03);return;}
    if(t==='table'||t==='deskCluster'){box(g,w,.2,d,0,1.1,0,'#e6efdf',.09);for(const x of [-1,1])for(const z of [-1,1])rod(g,[x*(w/2-.2),0,z*(d/2-.2)],[x*(w/2-.2),1.1,z*(d/2-.2)],.07);if(t==='deskCluster'){box(g,.12,.8,1.2,-.2,1.68,0,'#f8ffff',.06);box(g,.025,.62,1,-.28,1.68,0,'#429ac1',.025);rod(g,[0,1.2,0],[0,1.55,0],.06);box(g,.5,.055,.7,-.65,1.24,0,'#a2c9d8',.02);}else{box(g,.8,.06,.6,0,1.24,0,'#eec373',.02);orb(g,.18,.8,1.4,.1,'#8fbe4e');}return;}
    const color={washer:'#c5dfed',printer:'#d9e1e3',counter:'#b7d6cd',shelf:'#bdcbd1',reception:'#a8cbd3',kiosk:'#d9e9ec',cabinet:'#b9cbc4'}[t]||'#d1e4e4';
    box(g,w,h,d,0,h/2,0,color,.12);box(g,w+.07,.1,d+.07,0,h,0,'#f4f7ef',.03);
    if(t==='washer'){for(let z=-d/2+.6;z<d/2;z+=1.4){const drum=mesh(g,new THREE.CylinderGeometry(.43,.43,.09,32),blueGlass,-w/2-.04,.8,z);drum.rotation.z=Math.PI/2;box(g,.06,.18,.5,-w/2-.06,1.38,z,'#7897a2',.02);}}
    if(t==='shelf'){for(let y=.4;y<h;y+=.55){box(g,w+.03,.08,d,0,y,0,'#eff6eb',.015);for(let z=-d/2+.3;z<d/2;z+=.4)box(g,w+.05,.38,.24,0,y+.23,z,['#7cacc2','#a6c29b','#d3b490'][Math.floor((z+d)*10)%3],.015);}}
    if(['printer','kiosk','counter','reception'].includes(t)){box(g,.08,.38,.7,-w/2-.05,h-.35,0,'#387e9d',.03);box(g,.18,.1,.8,-w/2-.08,h-.7,0,'#f9fffb',.015);}
  }
  createBed(p){
    const root=new THREE.Group();this.dynamic.add(root);const body=new THREE.Group();root.add(body);const c=COLORS[p.color];
    box(body,1.27,.27,2.15,0,.23,0,'#ece3ca',.13);box(body,1.29,.065,2.16,0,.15,0,'#c2b794',.028);
    box(body,1.1,.26,.55,0,.48,-.64,'#fff2d9',.14);
    box(body,.75,.25,1.4,0,.43,.14,c,.16);
    const quilt=box(body,1.16,.48,1.39,0,.58,.28,c,.23);quilt.material=new THREE.MeshStandardMaterial({color:c,roughness:.98});
    for(let i=0;i<4;i++){const z=-.18+i*.31;const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-.48,.758,z),new THREE.Vector3(0,.855,z+.012),new THREE.Vector3(.48,.758,z));mesh(quilt,new THREE.TubeGeometry(curve,12,.005,4,false),mat('#efe9d4',1),0,-.58,-.28);}
    const edge=new THREE.CatmullRomCurve3([[-.46,.57,-.39],[.46,.57,-.39],[.575,.57,-.27],[.575,.57,.84],[.46,.57,.975],[-.46,.57,.975],[-.575,.57,.84],[-.575,.57,-.27]].map(p=>new THREE.Vector3(...p)),true);
    mesh(quilt,new THREE.TubeGeometry(edge,48,.015,5,true),mat('#f1ead5',1),0,-.58,-.28);
    const tag=box(quilt,.16,.012,.13,.49,.02,.59,'#faf1d5',.009);for(let i=0;i<3;i++)box(tag,.06,.004,.009,0,.009,-.03+i*.025,'#849571',.002);
    const head=new THREE.Group();head.position.set(0,.65,-.68);body.add(head);
    const skin=orb(head,.285,0,.04,0,'#f1cdae');skin.scale.set(.265,.25,.28);
    const eyes=[];for(const side of [-1,1]){orb(head,.065,side*.255,.05,0,'#ecc3a1');const eye=box(head,.092,.015,.025,side*.092,.266,.024,'#49535b',.007);eyes.push(eye);orb(head,.038,side*.158,.244,.095,'#eead9a').scale.set(.05,.009,.027);}
    orb(head,.035,0,.294,.088,'#e6b691');
    const cap=orb(head,.24,0,.06,-.12,c);cap.scale.set(.269,.24,.18);orb(head,.065,.19,.12,-.22,'#f5ffff');
    const arms=[];for(const side of [-1,1]){const arm=box(body,.18,.17,.53,side*.565,.46,-.14,c,.085);arms.push(arm);orb(body,.09,side*.59,.47,-.35,'#f1cdae');}
    const aura=ring(root,.88,0,.04,0,c);aura.material=aura.material.clone();aura.material.transparent=true;aura.material.opacity=.65;
    const zz=label(root,'z z',.5,1.55,-.55,{size:.27,color:'#81936b'});
    const grip=new THREE.Group();this.dynamic.add(grip);const stick=mesh(grip,new THREE.CylinderGeometry(.045,.045,1,8),mat('#edfaff',.85),0,0,0);const hand=orb(grip,.115,0,0,0,'#f1cdae');grip.visible=false;
    const coffee=new THREE.Group();body.add(coffee);coffee.position.set(.75,.65,-.4);mesh(coffee,new THREE.CylinderGeometry(.13,.1,.35,20),mat('#f4e6cf'),0,.17,0);mesh(coffee,new THREE.CylinderGeometry(.15,.15,.05,20),mat('#725f53'),0,.36,0);coffee.visible=false;
    const bubbles=new THREE.Group();head.add(bubbles);for(let i=0;i<3;i++)orb(bubbles,.09,i*.12-.1,.2,.24,'#faffff');bubbles.visible=false;
    const brush=new THREE.Group();body.add(brush);rod(brush,[.3,.85,-.38],[.15,.95,-.7],.035,'#ebb878');brush.visible=false;
    const workwear=new THREE.Group();body.add(workwear);workwear.visible=false;
    box(workwear,.54,.095,1.05,0,.84,-.03,'#f9fff8',.07);
    for(const side of [-1,1]){
      box(workwear,.33,.13,1.12,side*.37,.87,.02,'#284967',.09);
      const lapel=box(workwear,.19,.04,.48,side*.21,.96,-.26,'#477596',.025);lapel.rotation.y=side*.4;
      box(workwear,.23,.23,.58,side*.58,.53,-.13,'#284967',.08);
      box(workwear,.21,.2,.14,side*.58,.54,-.42,'#f8fcf4',.04);
    }
    const tie=box(workwear,.18,.045,.62,0,.975,-.02,'#e68662',.035);box(workwear,.22,.05,.14,0,.99,-.37,'#bd634e',.04);
    box(workwear,.28,.04,.33,-.35,.97,.3,'#fbf7e6',.025);box(workwear,.21,.045,.065,-.35,1,.24,'#68b9d1',.01);
    box(workwear,.32,.47,.65,.91,.48,.44,'#94765c',.06);rod(workwear,[.91,.72,.28],[.91,.83,.6],.03,'#d8bf94');
    const glasses=new THREE.Group();head.add(glasses);for(const x of [-.11,.11]){const lens=ring(glasses,.095,x,.31,.025,'#365971');lens.scale.z=.8;}rod(glasses,[-.035,.31,.025],[.035,.31,.025],.014,'#365971');glasses.visible=false;
    const item={coffee,bubbles,brush,tie,workwear,glasses,cap,eyes,root,body,quilt,head,aura,zz,grip,stick,hand,arms,clothes:[cap,...arms],x:p.x,z:p.z,angle:p.angle};dress(item,p.skin);this.beds.set(p.id,item);return item;
  }
  createItem(p){
    const g=new THREE.Group();this.dynamic.add(g);
    if(p.type==='pillow'){box(g,1.15,.42,.92,0,.25,0,'#f3d789',.2);}
    else if(p.type==='chair'){box(g,.95,.18,.8,0,.58,0,'#8fbecb',.08);box(g,.95,.75,.15,0,1,-.35,'#8fbecb',.09);rod(g,[0,.1,0],[0,.5,0],.065);for(const i of [-1,1])rod(g,[-.4,.12,i*.25],[.4,.12,-i*.25],.055);}
    else if(p.type==='crate'){box(g,1.1,.95,1.1,0,.48,0,p.color||'#d3b077',.11);for(const x of [-.43,.43])box(g,.08,.97,1.12,x,.48,0,'#f0e6ce',.02);box(g,.4,.075,.15,0,1,0,'#657e86',.02);}
    else{box(g,.85,.64,.72,0,.39,0,'#d7b078',.12);box(g,.31,.15,.08,0,.76,0,'#917e5b',.03);for(const x of [-.23,.23])orb(g,.08,x,.09,.22,'#64828c');}
    if(p.label)this.worldLabels.push(label(g,p.label,0,1.2,0,{size:.27,color:'#846841',bg:'#fff0c8'}));
    g.position.set(p.x,p.y||0,p.z);this.items.set(p.id,g);return g;
  }
  cameraObstacle(target,desired,s){
    const delta=desired.clone().sub(target);let fraction=1;
    for(const b of [...LEVELS[s.level].solids,...doorSolids(s)]){
      if(b.type==='glass'||b.type==='rail'||b.h<2.3||b.angle)continue;
      let lo=0,hi=1;
      for(const [axis,min,max]of [['x',b.x-b.w/2-.2,b.x+b.w/2+.2],['y',b.y-.1,b.y+b.h+.2],['z',b.z-b.d/2-.2,b.z+b.d/2+.2]]){
        if(Math.abs(delta[axis])<.00001){if(target[axis]<min||target[axis]>max){hi=-1;break;}}
        else{const a=(min-target[axis])/delta[axis],c=(max-target[axis])/delta[axis];lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c));}
      }
      if(lo<=hi&&lo>0)fraction=Math.min(fraction,Math.max(.2,lo-.04));
    }
    return target.clone().addScaledVector(delta,fraction);
  }
  draw(s,dt,menu=false){
    this.clock+=dt;this.menuRoom.visible=this.menuCharacters.visible=menu;this.static.visible=this.dynamic.visible=this.surroundings.visible=!menu;this.scene.background=menu?null:this.worldSky;this.scene.fog=menu?null:this.worldFog;
    if(menu){this.drawMenu(s);return;}
    const cinema=menu?null:s.cinematic;
    if(cinema?.kind==='ending'&&cinema.time>=5.2){
      if(!this.dreamWorld||this.dreamWorld.players.map(p=>p.id).join()!==s.players.map(p=>p.id).join())this.dreamWorld=createWorld(0,s.players);
      const dream=this.dreamWorld;dream.phase='wake';dream.cinematic=null;dream.elapsed=s.elapsed;dream.players.forEach((p,i)=>{p.skin=s.players[i].skin;p.angle=Math.PI/2;p.hit=cinema.time>8.5?.15:0;});s=dream;
    }
    this.setLevel(s.level);const lerp=1-Math.exp(-dt*18);
    for(const [id,b]of this.beds)if(!s.players.some(p=>p.id===id)){this.dynamic.remove(b.root,b.grip);this.beds.delete(id);}
    for(const p of s.players){
      const b=this.beds.get(p.id)||this.createBed(p);dress(b,p.skin);
      if(Math.hypot(p.x-b.x,p.z-b.z)>15){b.x=p.x;b.z=p.z;b.y=p.y;}
      b.x+=(p.x-b.x)*lerp;b.z+=(p.z-b.z)*lerp;b.y=(b.y??p.y)+(p.y-(b.y??p.y))*lerp;
      const delta=Math.atan2(Math.sin(p.angle-b.angle),Math.cos(p.angle-b.angle));b.angle+=delta*lerp;
      b.root.position.set(b.x,b.y,b.z);b.root.rotation.y=b.angle;b.body.rotation.z=p.roll*.76+Math.sin(this.clock*5+p.color)*Math.hypot(p.vx,p.vz)*.012;
      b.body.scale.x=(1-p.roll*.27)*(1+(p.inflate||0)*.55);b.body.scale.y=1+(p.inflate||0)*.35;b.aura.scale.setScalar(1+(p.inflate||0)*.6);b.body.position.y=p.roll*.14+(p.hit>0?Math.sin(p.hit*44)*.08:0);
      b.quilt.scale.z=cinema?.kind==='ending'&&cinema.time<5.2?Math.max(.27,1-cinema.time*.4):1;b.quilt.position.z=.28+(1-b.quilt.scale.z)*.7;
      if(cinema?.kind==='arrival')b.root.position.y+=Math.pow(Math.max(0,1-cinema.time/1.4),2)*12;
      if(cinema?.kind==='ending'&&cinema.time>=2.7&&cinema.time<5.2)b.root.rotation.y+=(cinema.time-2.7)*5;
      if(cinema?.kind==='depart')b.root.position.y+=Math.pow(cinema.time,2)*2.6;
      b.quilt.scale.y=1+Math.sin(this.clock*2.2+p.color)*.023;b.zz.position.y=1.6+Math.sin(this.clock*1.7+p.color)*.13;
      const awake=s.phase==='lost'||s.phase==='wake'||cinema?.kind==='ending';b.head.rotation.x=awake?-.65:0;b.eyes.forEach(e=>e.scale.set(awake?.35:1,1,awake?2:1));b.arms.forEach((a,i)=>a.rotation.z=cinema?.kind==='ending'&&cinema.time>8.5?(i?1:-1)*Math.sin(this.clock*15)*.65:0);b.zz.visible=!awake;b.aura.material.color.set(p.ready?'#72c634':COLORS[p.color]);
      b.coffee.visible=s.level===2&&s.boss.round>0&&p.coffeeRound===s.boss.round;b.workwear.visible=!!p.tasks.dress;b.glasses.visible=!!p.tasks.dress;b.cap.visible=!p.tasks.dress;b.bubbles.visible=['brush','wash'].includes(p.activity);b.brush.visible=p.activity==='brush';b.brush.rotation.z=Math.sin(this.clock*22)*.15;
      const q=p.climbing?{...LEVELS[s.level].poles.find(q=>q.id===p.climbing),y:p.y+.8}:[...s.players,...s.props].find(q=>q.id===p.grab);b.grip.visible=!!q;
      if(q){const a=new THREE.Vector3(b.x,b.y+.55,b.z),v=new THREE.Vector3(q.x,q.y+.55,q.z).sub(a);b.stick.position.copy(a).addScaledVector(v,.5);b.stick.scale.y=v.length();b.stick.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());b.hand.position.set(q.x,q.y+.55,q.z);}
    }
    for(const p of s.props){const g=this.items.get(p.id)||this.createItem(p);if(Math.hypot(g.position.x-p.x,g.position.z-p.z)>14)g.position.set(p.x,p.y,p.z);g.position.lerp(new THREE.Vector3(p.x,p.y,p.z),lerp);g.rotation.y=p.angle||0;}
    const platforms=platformsAt(s),traffic=movingHazards(s);
    for(const f of this.features){
      if(f.type==='traffic-light'){const go=s.elapsed<s.trafficUntil;f.red.material.color.set(go?'#8b817c':'#f17563');f.green.material.color.set(go?'#8ce77a':'#668b7b');}
      if(f.type==='moving'){const h=traffic.find(h=>h.id===f.id);f.root.position.set(h.x,h.y,h.z);}
      if(f.type==='boss'){f.root.visible=['warning','active','covered'].includes(s.boss.phase);if(f.root.visible){f.root.position.set(s.boss.x,s.boss.y,s.boss.z);f.root.rotation.y=Math.sin(this.clock)*.1;}}
      if(f.type==='station'){const v=s.stations[f.id],t=f.definition,done=t.kind==='coffee'?s.boss.phase==='covered':t.personal?s.players.every(p=>taskDone(s,t,p)):v.done;f.base.material.color.set(t.kind==='traffic'?(s.elapsed<s.trafficUntil?'#76dc79':'#ec8175'):v.user?'#edba54':done?'#98d789':'#95c7dc');f.base.scale.setScalar(.07*(v.user?1+Math.sin(this.clock*6)*.15:1));}
      if(f.type==='alarm'){f.root.rotation.z=s.stations[f.id].done?0:Math.sin(this.clock*30)*.1;}
      if(f.type==='platform'){const p=platforms.find(p=>p.id===f.id);f.root.position.set(p.x,p.y,p.z);}
      if(f.type==='gate'){const open=s.mechanisms[f.id].open;f.root.position.y+=(f.y+(open?4:0)-f.root.position.y)*Math.min(1,dt*5);f.root.visible=f.root.position.y<f.y+3.9;}
      if(f.type==='bridge'){f.root.visible=s.mechanisms[f.id].open;f.root.position.y=-Math.max(0,.55-s.bridge.pressure)*2.2;}
      if(f.type==='bridge-pad'){f.base.material.color.set(s.bridge.latched?'#a5da87':s.bridge[f.side+'Held']?'#f0bc52':f.side==='near'?'#f2cb78':'#8dcdd6');f.root.scale.y=1+(s.bridge[f.side+'Held']?Math.sin(this.clock*9)*.025:0);}
      if(f.type==='dial')f.needle.position.x=((s.elapsed*.48)%1)*2-1;
      if(f.type==='water'){f.root.visible=s.elapsed<s.waterUntil;f.root.children.forEach((d,i)=>d.position.y=.8+((i*.3-this.clock*2)%1.5+1.5)%1.5);}
      if(f.type==='toast'){const q=toastPosition(s);f.root.visible=q.active;f.root.position.set(q.breadX,q.breadY,q.breadZ);f.root.rotation.z=this.clock*4;f.landing.visible=['baking','flying'].includes(q.stage);f.landing.position.set(q.x,3,q.z);}
      if(f.type==='pad'||f.type==='switch'){const state=s.mechanisms[f.id];f.base.material.color.set(state.open?'#a5d96c':f.color||'#29a5e6');f.root.scale.y=state.charge>0&&!state.open?1+Math.sin(this.clock*6)*.025:1;}
      if(f.type==='shutter'){const h=f.definition,open=((s.elapsed+h.offset)%h.period)<h.period*.44;f.root.position.y+=(h.y+(open?3.2:0)-f.root.position.y)*Math.min(1,dt*8);}
      if(f.type==='sweeper')f.root.rotation.y=s.elapsed*f.definition.speed;
    }
    const w=this.container.clientWidth,h=this.container.clientHeight;if(!w||!h)return;
    const people=this.split?s.players.slice(0,2):[s.players.find(p=>p.id===this.followId)||s.players[0]];
    this.views=[];this.renderer.setScissorTest(true);
    for(let i=0;i<people.length;i++){
      const p=people[i],b=this.beds.get(p.id),o=this.orbits[i],vertical=w>=h;
      const vw=people.length===2&&vertical?w/2:w,vh=people.length===2&&!vertical?h/2:h,left=people.length===2&&vertical?i*vw:0,top=people.length===2&&!vertical?i*vh:0;
      let follow=this.follow[i];if(!follow||Math.hypot(follow.x-b.x,follow.z-b.z)>20)follow=this.follow[i]={x:b.x,y:b.y,z:b.z};const smooth=1-Math.exp(-dt*7);follow.x+=(b.x-follow.x)*smooth;follow.y+=(b.y-follow.y)*smooth;follow.z+=(b.z-follow.z)*smooth;
      const cam=this.cameras[i],offset=new THREE.Vector3(Math.sin(o.yaw),0,Math.cos(o.yaw)),anchor=new THREE.Vector3(follow.x,follow.y+1,follow.z);
      const desired=new THREE.Vector3(follow.x+offset.x*o.zoom,follow.y+3.0+(o.zoom-5.8)*.22,follow.z+offset.z*o.zoom);
      cam.position.copy(this.cameraObstacle(anchor,desired,s));cam.lookAt(follow.x-offset.x*1.8,follow.y+.65,follow.z-offset.z*1.8);cam.aspect=vw/vh;cam.updateProjectionMatrix();
      for(const sign of this.worldLabels){const point=sign.getWorldPosition(new THREE.Vector3());const distance=Math.hypot(point.x-follow.x,point.z-follow.z);sign.visible=distance>3.2&&distance<36&&point.distanceTo(cam.position)>5;}
      this.lightAt(follow.x,follow.y,follow.z);this.renderer.setViewport(left,h-top-vh,vw,vh);this.renderer.setScissor(left,h-top-vh,vw,vh);this.renderer.render(this.scene,cam);
      this.views.push({camera:cam,x:left,y:top,w:vw,h:vh,player:p.id});
    }
    this.renderer.setScissorTest(false);this.camera=this.cameras[0];
  }
  lightAt(x,y,z){this.sun.position.set(x-13,y+27,z+16);this.sun.target.position.set(x,y,z);}
  project(p,viewIndex=0){const view=this.views[viewIndex];if(!view)return null;const v=new THREE.Vector3(p.x,p.y+1.65,p.z).project(view.camera);return{x:view.x+(v.x+1)/2*view.w,y:view.y+(1-v.y)/2*view.h,visible:v.z>-1&&v.z<1&&Math.abs(v.x)<.97&&Math.abs(v.y)<.97};}
}

export class BedPreview {
  constructor(container){
    this.container=container;this.renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));this.renderer.outputColorSpace=THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);this.scene=new THREE.Scene();this.dynamic=new THREE.Group();this.scene.add(this.dynamic);this.beds=new Map();
    this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=.95;this.scene.add(new THREE.HemisphereLight('#ffffff','#9bb6bd',1.5));const light=new THREE.DirectionalLight('#ffffff',2);light.position.set(-3,6,4);this.scene.add(light);
    this.camera=new THREE.OrthographicCamera(-2,2,1.35,-1.35,.1,40);this.camera.position.set(3,5,5);this.camera.lookAt(0,.5,0);
    this.bed=GameScene.prototype.createBed.call(this,{id:'preview',color:0,x:0,z:0,angle:0,skin:{}});this.bed.aura.visible=false;
    this.resize=new ResizeObserver(()=>{const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;this.renderer.setSize(w,h);this.camera.left=-1.35*w/h;this.camera.right=1.35*w/h;this.camera.updateProjectionMatrix();});this.resize.observe(container);
  }
  draw(skin,time){dress(this.bed,skin);this.bed.root.rotation.y=-.3+Math.sin(time*.45)*.3;this.bed.quilt.scale.y=1+Math.sin(time*2)*.022;this.renderer.render(this.scene,this.camera);}
}
