(function(root,f){
 if(typeof module!=='undefined'&&module.exports)module.exports=f(require('./data'),require('./engine'),require('./procurement'));else root.Proof=f(root.DATA,root.Engine,root.Purchase)
})(this,function(D,E,X){
'use strict'
D.tasks.hours='加工工时评估'
const keys=Object.keys(D.cons),tasks=Object.keys(D.tasks),uniq=a=>[...new Set(a)],valid=a=>uniq((Array.isArray(a)?a:[]).filter(x=>keys.includes(x)))
function normalize(x={}){
 const hard=valid(x.hard),soft=valid(x.soft).filter(k=>!hard.includes(k)),ban=valid(x.ban).filter(k=>!hard.includes(k)&&!soft.includes(k))
 return {...X.clean(x),task:tasks.includes(x.task)?x.task:'',hard,soft,ban,seats:Number.isInteger(+x.seats)&&+x.seats>0&&+x.seats<=100000?+x.seats:null}
}
function merge(prev,d){
 const switchTask=prev?.task&&d.task&&prev.task!==d.task&&!d.preserve
 const s=normalize(d.reset||switchTask?{}:prev),changed=uniq(['hard','soft','drop','ban'].flatMap(k=>valid(d[k])))
 return normalize({...s,task:d.task||s.task,seats:d.seats??s.seats,...Object.fromEntries(['hard','soft','ban'].map(k=>[k,s[k].filter(v=>!changed.includes(v)).concat(valid(d[k]))]))})
}
function identify(q){
 const hit=E.parseNeed(q).task
 if(hit==='geo')return ['geo']
 if(/工时|加工时间|耗时估算|加工时长|公差.*加工难度/.test(q))return ['hours']
 const cand=[['kb',/知识库|文档问答|制度问答|RAG/i],['meeting',/会议|开会|纪要/],['quote',/报价|核价/],['drawing',/审图|读图/],['tolerance',/公差|尺寸链/],['assistant',/办公助手|团队助手|AI\s*助手/i]].filter(x=>x[1].test(q)).map(x=>x[0])
 if(cand.length>1&&/和|以及|同时|还要|又要|也想|或者|还是|也要|还有|、/.test(q))return cand
 return cand.length?[cand[0]]:hit?[hit]:[]
}
function extract(q){
 q=String(q).normalize('NFKC').trim()
 const reset=/新需求|全新|另一个项目|另起|全作废|重新开始|清空|换个任务|新任务/.test(q)
 const options=identify(q),seen={},collisions=[]
 if(options[0]==='model'&&/(已有|已经有|自备|接入).{0,4}本地模型|本地模型.{0,4}(已|现成|自备)/.test(q))options.length=0
 q=q.replace(/(开源|私有化|免费|国产|内网|钉钉|飞书|热词|审计)(的)?最好(?=[,。;!?]|$)/g,'$1优先')

 function hit(c,k){if(seen[c]&&seen[c]!==k&&!/改|换|变|取消|降为/.test(q))collisions.push(c);seen[c]=k}
 const scan=t=>uniq(E.parseNeed(t).cons.concat(/厂里.{0,3}服务器|自有服务器|自己(的)?(机器|服务器)|自建(知识库|部署)|公司.{0,2}服务器|自建服务器|禁止上云|不得上云|不能传到云|自托管|内网|数据不[能可]?出|不[能可]?上云|本地运行/.test(t)?['private']:[],/不.{0,7}训练/.test(t)?['notrain']:[],/低价|低成本|便宜|不能花钱|不用花钱|免授权费|无授权费|零成本|零费用/.test(t)?['free']:[],/国内的|国内厂商|本土厂商/.test(t)?['domestic']:[]))
 for(const part of q.split(/[,。;!、？?]|并且|且|但是|但|(?=最好|优先考虑|另外要求|还要|必须支持|又不能|又禁止|又不要|不要求|不需要|禁止接|拒绝)/).filter(Boolean)){
  const m=part.match(/^(.+?)(?:改成|改为|换成|换为|换到|替换成)(.+)$/)
  if(m&&scan(m[1]).length&&scan(m[2]).length){
    for(const k of scan(m[1]))hit(k,'drop')
    for(const k of scan(m[2]))hit(k,/优先|偏好|加分/.test(m[2])?'soft':'hard')
    continue
  }
  const ks=scan(part)
  const noCharge=/不用花钱|不能花钱|授权费为零|预算为零/.test(part)
  let action=/不要求|不需要|不限定|无所谓|不必|不再|不用|不强求|取消|撤回|撤掉|撤销|去掉|别管|不考虑|不限制|不作要求|不要强制|不要|非必需|可有可无|不强制|不做要求|不限|不再要求|不要接|没有要求/.test(part)?'drop':/拒绝|禁止接|禁止使用|禁止开源|不能开源|禁用|不得接|不能接|绝不能接|不允许接|排除|不能支持/.test(part)?'ban':/优先|最好|偏好|尽量|更好|加分|有就好|首选|省钱|低成本|低价|便宜|希望|降为/.test(part)?'soft':'hard'
  for(const k of ks)hit(k,k==='free'&&noCharge?(/优先|最好|希望|加分/.test(part)?'soft':'hard'):k==='notrain'&&action==='ban'?'hard':action)
 }
 if(/(不要|不用|不能收|不收|免|零)(软件)?(授权费|许可费)/.test(q))hitFee('hard')
 if(/(能|允许|可以|可)(买授权|付费|付钱|购买|收费)|付费(可以|没问题)|预算另谈/.test(q))hitFee('drop')
 if(/(先试|试用).{0,16}(免费|不收费|别收费)|免费试用/.test(q)&&!/正式.{0,6}免费/.test(q)&&/(一个月|1个月|首月|第一(个)?月|30天)/.test(q))delete seen.free
 function hitFee(k){seen.free=k}
 const out={reset,task:options.length===1?options[0]:'',options,conflicts:uniq(collisions),seats:Number(q.match(/(\d+)\s*(?:个?人|席|位用户)/)?.[1])||null}
 for(const k of ['hard','soft','ban','drop'])out[k]=Object.keys(seen).filter(c=>seen[c]===k)
 return out
}
function stateFor(q,s){
 const d=extract(q)
 d.preserve=/沿用|保留|不变|照旧/.test(q)
 if(d.task&&s?.task&&d.task!==s.task&&!/沿用|保留|不变|照旧/.test(q))d.reset=true
 const core=merge(s,d)
 if(s?.seats&&/(再算上|再加上?|增加|新增|加上|减少|减去|少了|减掉)\s*\d+\s*(人|个人|位用户)/.test(q)&&!d.reset)core.seats=s.seats
 const state=normalize(X.update(q,core))
 if(state.extra?.must?.includes('offline')&&!state.hard.includes('private'))Object.assign(state,merge(state,{hard:['private']}))
 const ask=X.conflict(state)||(d.options.length>1?'先选主要任务，再比较产品。':d.conflicts.length?'同一句里对「'+d.conflicts.map(k=>D.cons[k]).join('、')+'」有冲突，请确认以哪个条件为准。':!state.task?'希望先解决哪类问题？请在下方选择任务。':'')
 return {state:ask?(d.options.length>1?{...state,task:''}:d.conflicts.length?{...normalize(s),task:state.task}:state):state,ask,options:d.options,delta:d}
}
// Capability evidence is scoped to an edition. A missing capability stays unknown.
const editions={
 maxkb:[['社区版','opensource private free domestic'],['专业版 X-Pack','domestic dingtalk feishu wecom private audit'],['企业版','domestic dingtalk feishu wecom private audit']],
 dify:[['社区版','opensource private free'],['企业版','audit']],
 coze:[['开源版','opensource private free domestic'],['托管企业版','domestic audit']],
 fastgpt:[['开源自托管','opensource private free domestic'],['全托管','domestic']],
 levelai:[['开源模型','opensource private free domestic'],['商业产品','domestic']],
 iflyrec:[['智慧办公 3.0','private domestic'],['行业热词方案','domestic']],
 kimi_biz:[['企业版','domestic notrain dingtalk feishu']]
}
function search_catalog(s){
 if(!s.task||s.task==='geo')return []
 return D.apps.filter(a=>!a.poc&&a.tasks.includes(s.task==='hours'?'quote':s.task))
}
function verify_plans(a,s){
 let specs=editions[a.id]||[['目录所列版本',Object.keys(a.a||{}).join(' ')]]
 if(a.id==='levelai')specs=specs.filter(([k])=>(s.task==='model')===(k==='开源模型'))
 const rows=specs.map(([plan,fields])=>{
  const known=fields.split(' ')
  function attr(k){
   const v=a.a?.[k],has=known.includes(k)&&v&&v[1]!=='pending'
   const excluded=a.id==='maxkb'&&((plan==='社区版'&&['dingtalk','feishu','wecom','audit'].includes(k))||(plan==='专业版 X-Pack'&&k==='free'))
   const val=excluded?0:has?v[0]:null
   const reverse=s.ban.includes(k),flag=val==null?'unk':(reverse?val===0:val===1)?'ok':'no'
   return {key:k,flag,note:excluded?(k==='free'?'该版为收费授权':'官方版本表未提供此功能'):!has&&v?.[0]===1?'证据指向其他版本，需单独确认':(v?.[2]||(!has?'本版没有明确证据':D.ev[v[1]])),type:reverse?'禁用':s.soft.includes(k)?'偏好':'必选'}
  }
  const checks=[...s.hard,...s.ban,...s.soft].map(attr)
  if(s.task==='hours')checks.push({type:'必选',key:'hours',flag:'unk',note:'成本估算不能证明可单列加工工时，请供应商试算。'})
  checks.push(...X.checks(a,plan,s))
  const required=checks.filter(x=>x.type!=='偏好')
  if(a.id==='maxkb'&&plan!=='社区版'&&s.hard.includes('private')&&s.hard.some(k=>['dingtalk','wecom','feishu'].includes(k)))checks.push({key:'private',flag:'unk',type:'必选',note:'支持自建，内网能否连接该外部平台及需要传输哪些数据尚待核实。'})
  const status=required.some(x=>x.flag==='no')?'exclude':checks.some(x=>x.flag==='unk'&&x.type!=='偏好')?'verify':'recommend'
  return {plan,checks,status,score:checks.filter(x=>x.flag==='ok').reduce((n,x)=>n+(x.type==='偏好'?1:3),0)}
 }).sort((a,b)=>['recommend','verify','exclude'].indexOf(a.status)-['recommend','verify','exclude'].indexOf(b.status)||b.score-a.score)
 return {id:a.id,name:a.name,source:a.src,price:a.price[0],fit:a.fit,limit:a.notfit,...rows[0],alternatives:rows.slice(1)}
}
function estimate_cost(r,s){
 if(r.id==='maxkb'&&r.plan==='专业版 X-Pack')return {value:48000,currency:'CNY',text:'单套永久授权 ¥48,000，含首年维保。次年起维保 ¥9,600 / 年，不含算力和实施。'}
 if(r.id==='kimi_biz'){
  if(!s.seats)return {text:'中国区年付每席 ¥4,200，2 席起。补充人数可试算。'}
  if(s.seats>150)return {text:'超过中国区单次 150 席上限，需联系销售确认。'}
  const n=Math.max(2,s.seats),value=n*4200
  return {value,currency:'CNY',text:'中国区年度订阅 ¥'+value.toLocaleString('en-US')+'，按 '+n+' 席 × ¥4,200 估算，2 席起。'}
 }
 if(r.id==='fastgpt'&&r.plan==='全托管')return {text:'按月购至少 3 个月，起价合计 3 万元。'}
 if(/社区版|开源/.test(r.plan)||['ragflow','qwen4','funasr'].includes(r.id))return {text:'基础许可免费，另计部署、算力和运维。'}
 return {text:'暂无可核实的总价，需询价。'}
}
function compare_products(items,ids){return items.filter(r=>ids.includes(r.id)).slice(0,3).map(r=>({id:r.id,name:r.name,plan:r.plan,cost:r.cost.text,status:r.status,fit:r.fit,limit:r.limit}))}
function decide(input,compare=[]){
 const s=normalize(input),catalog=X.conflict(s)?[]:search_catalog(s),items=catalog.map(a=>verify_plans(a,s)).sort((a,b)=>b.score-a.score)
 items.forEach(r=>{
  r.cost=estimate_cost(r,s)
  if(s.extra?.budget==null)return
  const b=r.checks.find(c=>c.key==='budget')
  if(r.id==='kimi_biz'&&s.extra.period==='年'&&r.cost.value!=null){
   const high=r.cost.value>s.extra.budget
   b.note=high?'年度订阅已超出团队预算。':'已知年度订阅在限额内，其他实施成本须单独确认。'
   if(high){b.flag='no';r.status='exclude'}
  }
 })
 const group=k=>items.filter(r=>r.status===k),recommend=group('recommend'),verify=group('verify'),exclude=group('exclude')
 const ids=compare.length?compare:s.extra?.focus||recommend.concat(verify).slice(0,3).map(r=>r.id)
 const compared=compare_products(items,ids)
 const trace=[
 ['search_catalog',{task:s.task},catalog.map(a=>a.id)],
 ['verify_plans',{hard:s.hard,soft:s.soft,ban:s.ban,extra:s.extra},items.map(r=>[r.id,r.plan,r.status])],
 ['estimate_cost',{seats:s.seats},items.map(r=>[r.id,r.cost.text])],
 ['compare_products',{ids},compared]]
 return {s,items,recommend,verify,exclude,compared,trace}
}
function describe(s){return [D.tasks[s.task],s.seats&&s.seats+' 人',...['hard','soft','ban'].map((k,i)=>s[k].length&&['必须','优先','禁止'][i]+' '+s[k].map(c=>D.cons[c]).join('、')),...X.parts(s).map(x=>x[1])].filter(Boolean).join(' · ')}
function report(o){
 const lines=['Proofeed 选型报告',describe(o.s),...X.guidance(o.s),'口径为 '+D.meta.today+' 目录快照。MaxKB 与 Kimi 定价于 2026-12-17 更新，采购前请复核。']
 for(const [k,title] of [['recommend','符合当前条件'],['verify','需向供应商确认'],['exclude','排除']]){
 lines.push('',title+'（'+o[k].length+'）')
 for(const r of o[k]){
 lines.push(r.name+' · '+r.plan+' · '+r.cost.text,'适用场景 '+r.fit,'限制 '+r.limit)
 for(const c of r.checks)lines.push('  '+c.type+' '+(D.cons[c.key]||D.tasks[c.key]||X.labels[c.key])+' '+({unk:'待核实',ok:'符合',no:'不符合'})[c.flag]+' · '+c.note)
 for(const [,url] of r.source)lines.push('  '+url)
 }}
 lines.push('','重点比较',...o.compared.map(r=>r.name+' / '+r.plan+' / '+r.cost))
 return lines.join('\n')
}
function turn(q,current,previous){
 if(/(撤销|撤回|回退|取消)(上一步|上一轮|上次(的)?(更改|修改))/.test(q)){
  return previous?{state:normalize(previous),undo:true,ask:'',options:[],delta:{}}:{state:current,ask:'没有可以撤回的记录。',options:[],delta:{}}
 }
 return stateFor(q,current)
}
return {X,turn,keys,tasks,normalize,merge,extract,stateFor,search_catalog,verify_plans,estimate_cost,compare_products,decide,describe,report}
})
