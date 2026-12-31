const rect=(x,z,w,d,type='wall',y=0,h=1.5)=>({x,z,w,d,type,y,h});
const floor=(x,z,w,d,y=0,kind='tile',extra={})=>({...rect(x,z,w,d,kind,y,.45),kind,...extra});
const prop=(id,x,z,y=0,type='case',extra={})=>({id,x,z,y,r:type==='crate'?.65:.57,type,mass:type==='crate'?2:1.5,...extra});
const pad=(x,z,y=0,kind='cargo',item=null)=>({x,z,y,r:1.65,kind,item});
const themes=[
 {title:'被窝出发',subtitle:'关闹钟、抢洗手台、换好衣服。人还在被窝里。',place:'云朵公寓',palette:['#b8e5ef','#f2ede1','#479abd'],areas:['闹钟保卫战','只有一间洗漱间','被窝更衣室','早餐不能省','工牌去哪了','出门，继续睡'],hints:['一只全队共享闹钟。站到金色圈里，跳起拍它三下。','抓住牙刷来回移动六次；按水泵，再冲到蓝圈洗脸。队友也能帮忙供水。','跳楼梯或抱柱上二楼，换上西装。桥头充气托桥，过桥的队友按住对岸拉杆接应。','点烤面包机，追着落点接早餐。每人一片，小心队友撞走你。','把黄色工牌包拖到门禁接收垫。','坐上浮台，全员在电梯里集合。']},
 {title:'下一站，醒来',subtitle:'裹着被窝过马路，在早高峰抢一小块立足之地。',place:'晴空线 · 早高峰',palette:['#a6dcee','#e2f0f2','#258fcd'],areas:['被窝过马路','安检也带着床','自动扶梯','末班车到了','挤一挤，都能上','下一站，公司'],hints:['点过街按钮，绿灯再过马路。空格跳起避开擦身的车流。','把行李拖到安检垫，再逐个刷交通卡。','沿扶梯或跳台上楼；在指针落入绿区时点线路按钮，再合作充气过桥。','跳过窄台，穿过错时开关的屏蔽门，点按钮呼叫列车。','从乘客中挤过去，把行李送上车内接收垫。','别被挤下去。全员进到车厢绿色区域。']},
 {title:'睁眼已到岗',subtitle:'抢电梯、躲老板。迟到？我们只是下楼买咖啡。',place:'玻璃花园 · 公司',palette:['#c3e8df','#edf3e9','#559d96'],areas:['假装准时','电梯等不了人','楼下买杯咖啡','一脸从容','会议室穿行','终于到工位了'],hints:['在门禁前点一下互动刷工牌，悄悄溜进去。','点按钮叫梯，或跳楼梯、抱柱上楼。充气被窝能把队友挤开。','在绿区点亮电源，桥头充气托桥。老板随时可能出现，留意咖啡窗口。','跳过窄台、绕过资料架，在打卡指针进入绿区时点一下。','把会议资料包拖到接收垫，避开转动的隔板。','全员在自己颜色的工位停稳。今天终于准时了？']}
];
const station=(id,x,z,y,kind,title,duration=2,personal=false,group=null)=>({id,x,z,y,kind,title,duration,personal,group,r:2.35});
function buildLevel(index){
 const t=themes[index],heights=[0,0,3,3,6,6],centers=[4,44,96,140,192,238];
 const l={...t,time:1200,start:[-6,0],goal:rect(249,0,6,12,'goal',6),task:'完成六段通勤，所有人一起到达终点。',hint:t.hints[0],floors:[],solids:[],props:[],mechanisms:[],platforms:[],hazards:[],stations:[],zones:[],checkpoints:[],route:[]};
 for(let i=0;i<6;i++){
  const x=centers[i],y=heights[i],w=i===0?36:i===5?40:36;
  l.floors.push(floor(x,0,w,20,y,i===3?'garden':'tile'));
  l.zones.push({x,z:0,w,d:20,y,title:t.areas[i],hint:t.hints[i],index:i});
  l.checkpoints.push({x:x-w/2+4,z:0,y,title:t.areas[i]});
  for(const side of [-1,1])l.solids.push(rect(x,side*10,w,.32,'rail',y,.9));
 }
 l.floors.push(floor(24,0,4,4),floor(65,0,6,4),floor(75,0,6,4,3),floor(118,0,8,3,3,'bridge',{requires:'bridge'}),floor(166,0,16,5,3,'ramp',{rise:3}));
 l.platforms.push({id:'lift',...floor(70,0,4,4,0,'lift'),axis:'y',from:0,to:3,period:18}, {id:'ferry',...floor(214,0,5,5,6,'ferry'),axis:'x',from:211,to:217,period:12});
 const gate=(id,x,y,z=0,width=4.4)=>{
  l.solids.push(rect(x,(-10+z-width/2)/2,.65,10+z-width/2,'wall',y,3),rect(x,(10+z+width/2)/2,.65,10-z-width/2,'wall',y,3));
  return {id,x,z,w:.55,d:width,y,h:3.05};
 };
 if(index===0)l.solids.push(rect(-14,0,.4,20,'wall',0,4.8));
 const firstGate=gate('bedroom',20,0),secondGate=gate('double',60,0),fourthGate=gate('garden',156,3),fifthGate=gate('meeting',208,6);
 if(index===0){
  l.stations.push(station('alarm',3,-5,0,'alarm','跳起拍闹钟',3),station('brush',45,-5,0,'brush','来回刷牙',6,true),station('wash',49,-5,0,'wash','冲水洗脸',2,true),station('pump',55,-7,0,'pump','给洗手台供水',1),station('dress',86,6,3,'wardrobe','套上西装',1,true),station('toast',151,6,3,'toast','接住早餐',1,true));
  l.mechanisms.push({id:'bedroom',kind:'tasks',tasks:['alarm'],gate:firstGate,title:'关掉闹钟'}, {id:'double',kind:'tasks',tasks:['brush','wash'],gate:secondGate,title:'全员洗漱'}, {id:'bridge',kind:'tasks',tasks:['dress'],title:'全员换衣服'}, {id:'garden',kind:'tasks',tasks:['toast'],gate:fourthGate,title:'早餐好了'});
 }else if(index===1){
  l.stations.push(station('crossing',-1,-6,0,'traffic','按过街按钮',1),station('ticket',53,6,0,'ticket','刷交通卡',1.7,true),station('route',108,-6,3,'map','接通换乘通道',2.4),station('train',151,6,3,'train','呼叫列车',2.5));
  l.mechanisms.push({id:'bedroom',kind:'tasks',tasks:['crossing'],gate:firstGate,title:'过街按钮'}, {id:'double',kind:'tasks',tasks:['ticket'],pads:[pad(45,-6,0,'cargo','left-box')],gate:secondGate,title:'行李与交通卡'}, {id:'bridge',kind:'tasks',tasks:['route'],title:'换乘通道'}, {id:'garden',kind:'tasks',tasks:['train'],gate:fourthGate,title:'下一班列车'});
  l.platforms=l.platforms.filter(p=>p.id!=='lift');l.floors=l.floors.filter(f=>f.x!==65&&f.x!==75);l.floors.push(floor(70,0,16,5,0,'ramp',{rise:3}));
  l.hazards.push({id:'car-a',type:'car',x:8,z:0,w:2.5,d:4.4,y:0,h:1.3,offset:0},{id:'car-b',type:'car',x:14,z:0,w:2.5,d:4.4,y:0,h:1.3,offset:7});
  for(let i=0;i<8;i++)l.hazards.push({id:'commuter'+i,type:'commuter',x:178+i*3.6,z:i%2?3:-3,w:1.45,d:2.1,y:6,h:1.4,offset:i*1.3});
 }else{
  l.stations.push(station('badge',3,-5,0,'ticket','刷员工卡',1.6),station('elevator',51,6,0,'elevator','叫公司电梯',3),station('power',108,-6,3,'map','接通办公廊桥',2.5),station('clock-in',151,6,3,'clock','补个打卡',2.8));
  for(let i=2;i<6;i++)l.stations.push(station('coffee-'+i,centers[i]-10,8,heights[i],'coffee','买一杯咖啡',2.6,false,'coffee-'+i));
  l.mechanisms.push({id:'bedroom',kind:'tasks',tasks:['badge'],gate:firstGate,title:'刷员工卡'}, {id:'double',kind:'tasks',tasks:['elevator'],gate:secondGate,title:'电梯来了'}, {id:'bridge',kind:'tasks',tasks:['power'],title:'办公廊桥'}, {id:'garden',kind:'tasks',tasks:['clock-in'],gate:fourthGate,title:'打卡成功'});
 }
 l.mechanisms.push({id:'meeting',kind:'pads',pads:[pad(203,6,6,'cargo','green-box')],gate:fifthGate,title:index===0?'工牌找到了':index===1?'行李已上车':'资料已送到'});
 l.props.push(prop('first-box',6,-7,0,index===0?'pillow':'case'),prop('left-box',34,-5,0,'case',{label:index===1?'安检行李':null}),prop('right-box',37,5,0,'pillow'),prop('blue-box',86,3,3,'pillow',{color:'#42a5e5'}),prop('green-box',179,-6,6,'case',{color:'#e9b760',label:index===0?'工牌':index===1?'行李':'资料'}));
 l.props.push(prop('spare-0',10,-7),prop('spare-1',54,-4),prop('spare-2',94,0,3),prop('spare-3',137,6,3,'chair'),prop('spare-4',193,-6,6,'chair'));
 // Each floor contains a distinct obstacle layout; openings leave a workable route for luggage.
 const layouts=[
  [[5,0,3,2,'table'],[12,-4,4,2,'sofa'],[-4,-6,4,2,'cabinet'],[40,2,1,10,'glass'],[52,2,1,10,'glass'],[86,-4,4,2,'cabinet'],[96,4,3,5,'cabinet'],[102,-2,2,5,'cabinet'],[130,-3,3,8,'hedge'],[143,3,3,8,'hedge'],[181,3,4,3,'cabinet'],[199,-3,3,4,'cabinet']],
  [[-8,-7,3,1.6,'bench'],[33,2,1,11,'rail'],[41,-2.5,1,9,'rail'],[53,1,1,10,'rail'],[86,-3,4,2,'kiosk'],[96,5,3,3,'kiosk'],[105,1,2,4,'kiosk'],[127,-5,3,2,'bench'],[148,-6,4,2,'bench'],[182,4,4,2,'bench'],[202,-4,3,3,'kiosk']],
  [[4,0,4,3,'reception'],[11,-5,4,2,'sofa'],[34,1,3,6,'printer'],[43,-2,3,6,'printer'],[54,0,3,5,'printer'],[86,-5,4,2,'counter'],[97,4,3,6,'counter'],[105,-2,2,5,'counter'],[129,-5,2,9,'shelf'],[138,5,2,9,'shelf'],[146,-5,2,9,'shelf'],[181,4,4,2,'deskCluster'],[201,-4,3,3,'deskCluster']]
 ];
 for(const [x,z,w,d,type]of layouts[index]){const y=x<78?0:x<174?3:6;l.solids.push(rect(x,z,w,d,type,y,['rail','bench'].includes(type)?.85:1.6));}
 // A sideways-only shortcut is clearly marked and has a wider detour.
 l.solids.push(rect(91,-5.275,.5,9.45,'glass',3,2.7),rect(91,4.05,.5,7,'glass',3,2.7));
 l.hazards.push({id:'belt',type:'belt',x:98,z:0,w:17,d:3.4,y:3,fx:index===1?-4:0,fz:index===1?0:4});
 for(let i=0;i<3;i++)l.hazards.push({id:'shutter'+i,type:'shutter',x:131+i*7,z:0,w:.45,d:5,y:3,h:2.7,period:8+i,offset:i*2.3});
 l.hazards.push({id:'wind',type:'wind',x:118,z:0,w:8,d:3,y:3,fx:0,fz:6.5});
 l.hazards.push({id:'sweep-a',type:'sweeper',x:187,z:0,w:.7,d:10,y:6,h:.9,speed:.58},{id:'sweep-b',type:'sweeper',x:198,z:0,w:.7,d:9,y:6,h:.9,speed:-.72});
 l.hazards.push({id:'polish',type:'ice',x:239,z:0,w:20,d:16,y:6});
 if(index===1)l.hazards=l.hazards.filter(h=>h.type!=='sweeper');
 // Narrow final doorway, then a spacious stopping zone.
 l.solids.push(rect(232,-5.75,.5,8.5,'glass',6,2.8),rect(232,5.75,.5,8.5,'glass',6,2.8));
 // Two physical ways upstairs, alongside the lift/escalator.
 for(let i=0;i<5;i++)l.floors.push(floor(63.5+i*2.8,6,2.8,3.6,(i+1)*.6,'step'));
 l.floors.push(floor(77.1,6,2,3.6,3,'step'),floor(66,-5,12,3,0,'tile'),floor(75,-5,6,3,3,'tile'));
 l.poles=[{id:'upstairs',x:71.5,z:-5,y:0,top:3,r:1.5}];
 l.coopBridge={near:{x:111,z:-3,y:3,r:1.75},far:{x:125,z:-3,y:3,r:1.75}};
 l.props.push(prop('bridge-weight',111,-6.6,3,'crate',{color:'#e6b765',label:'压住充气垫'}));
 // The normal crossing also contains an actual jump, with a wide marked landing.
 if(index>0){const base=l.floors.find(f=>f.x===140);l.floors.splice(l.floors.indexOf(base),1,floor(127,0,10,20,3,'garden'),floor(146,0,24,20,3,'garden'));l.floors.push(floor(133,7,2,5,3,'step'));}
 for(const t of l.stations)if(!['alarm','wash'].includes(t.kind))l.solids.push(rect(t.x,t.z,1.2,1.2,'station',t.y,1.25));
 return l;
}
export const LEVELS=themes.map((_,i)=>buildLevel(i));
