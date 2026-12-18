// Structured follow-up constraints. Evidence missing from the catalogue is never a pass.
(function(root,make){
 if(typeof module!=='undefined'&&module.exports)module.exports=make(require('./data'))
 else root.Purchase=make(root.DATA)
})(this,function(D){
 'use strict'
 const labels={offline:'全程离线',hosted:'公网托管',boundary:'资料不外传',ownModel:'接入本地模型',chinese:'中文转写',output:'文字导出',trial:'首月免费试用',step:'直接读取 STEP',budget:'团队总预算',excluded:'排除品牌',period:'核算周期'}
 const notes={
  offline:'自建不保证能断网运行。请确认解析、向量化、推理和授权验证能否全部离线。',
  hosted:'需核对厂商托管的套餐与服务区域。',
  boundary:'请核对文件解析、向量模型和日志是否会向第三方传送数据。',
  ownModel:'需核对本地模型的接口与适配版本。',
  chinese:'请确认该版本的中文识别能力、时长配额及超额单价。',
  output:'仅能识别语音不能证明提供文字文件导出，请核对该版导出格式。',
  trial:'核对首月是否完整免费，试用席位、到期费用和正式版功能需分别确认。',
  step:'可打开 STEP 文件并不代表可直接估算工时，需用样件验证。'
 }
 const apps=D.apps.filter(x=>!x.poc)
 const ids=new Set(apps.map(x=>x.id)),name=id=>apps.find(a=>a.id===id)?.name
 const list=(a,test)=>[...new Set((Array.isArray(a)?a:[]).filter(test))]
 function clean(raw={}){
  const a=raw.extra||{},e={}
  for(const k of ['must','prefer','excluded','focus']){
   const v=list(a[k],x=>k==='must'||k==='prefer'?Object.hasOwn(notes,x):ids.has(x))
   if(v.length)e[k]=k==='focus'?v.slice(0,3):v
  }
  if(['年','月'].includes(a.period))e.period=a.period
  if(Number.isFinite(a.budget)&&a.budget>=0&&a.budget<=1e10)e.budget=a.budget
  if(['inquire','why','missing','unverified'].includes(a.action))e.action=a.action
  return Object.keys(e).length?{extra:e}:{}
 }
 const listLabel=e=>(e||[]).map(name).join('、')
 function parts(s){
  const e=s.extra||{},parts=[]
  for(const k of ['must','prefer'])for(const v of e[k]||[])parts.push([v,(k==='must'?'必须 ':'优先 ')+labels[v]])
  if(e.period||e.budget!=null)parts.push(['period',e.budget==null?'按'+e.period+'核算':(e.period?'全队每'+e.period:'团队预算，周期待定')+' ≤ ¥'+e.budget.toLocaleString('zh-CN')])
  if(e.excluded)parts.push(['excluded','排除 '+listLabel(e.excluded)])
  if(e.focus)parts.push(['focus','对比 '+listLabel(e.focus)])
  return parts
 }
 function remove(s,k){
  const e={...s.extra}
  if(k==='period')delete e.budget
  if(k==='focus'||k==='excluded'||k==='period')delete e[k]
  for(const field of ['must','prefer'])e[field]=(e[field]||[]).filter(v=>v!==k)
  if(k==='excluded')delete e.action
  return {...s,extra:e}
 }
 function update(query,s){
  const q=query.normalize('NFKC'),e={...s.extra};delete e.action
  const require=(k,level='must')=>{
   for(const f of ['must','prefer'])e[f]=(e[f]||[]).filter(v=>v!==k)
   if(level)e[level].push(k)
  }
  const drop=/去掉|撤回|取消|不要求|不需要|不再要求|不必|不强制|移除|放宽/
  for(const part of q.split(/[,。;!？?]|但是|并且|但/)){
   const level=drop.test(part)?'':/最好|优先|偏好|加分/.test(part)?'prefer':'must'
   if(/完全离线|全程离线|全离线|彻底离线|断网(可用|运行)|全程断网/.test(part))require('offline',level)
   if(/公网托管|公有云托管|厂商托管/.test(part))require('hosted',/不要.{0,6}托管|禁止.{0,6}托管/.test(part)?'':level)
   if(/(数据|资料|文档|文件).{0,8}(不外传|不能传|不得传|不出网|不出厂|不出内网|不离开|留在.{0,5}(机器|公司|本地))/.test(part))require('boundary',level)
   if(/(已有|已经有|接入|对接|自备|使用).{0,4}本地模型|本地模型.{0,4}(已|现成|自备)/.test(part))require('ownModel',level)
   if(/中文.{0,6}(转写|语音|会议|录音)|(转写|识别).{0,5}中文/.test(part))require('chinese',level)
   if(/导出.{0,4}(文字|文本|文稿|txt|字幕)|(文本|文字|字幕).{0,3}导出/i.test(part))require('output',level)
   if(/\bSTEP\b|\.stp/i.test(part))require('step',/最好|优先|尽量/.test(q)?'prefer':level)
  }
  if(/试用|先试|试一个月/.test(q)&&/一个月|1个月|首月|第一(个)?月|30天/.test(q)&&/免费|别收费|不收费|免单/.test(q))require('trial',/取消试用|不需要试用/.test(q)?'':'must')
  const numbers={'一':1,'二':2,'两':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10}
  const text=q.replace(/([一二两三四五六七八九十])万/g,(_,x)=>numbers[x]+'万').replace(/(预算|最多|上限|不超过|不能超过)(?:是|为)?(?:每月|每年|全年|一共|年度)/g,'$1')
  const period=/全年|每年|年付|按(一)?年|年预算|一年算|年度/.test(q)?'年':/每月|月付|按月|月预算|一个月算/.test(q)?'月':''
  const m=text.replace(/(\d),(?=\d{3}\b)/g,'$1').match(/(?:上限|封顶|最多|别超过|不超过|以内|不高于|预算(?:为|是)?|不超|至多|不能超过|不多于|控制在)\s*[¥￥]?\s*(\d+(?:\.\d+)?)\s*(万)?/)
  if(/预算不限|取消预算|不限制预算|预算另谈|去掉预算/.test(q)){delete e.budget;delete e.period}
  else if(m&&!/听说|记得|传闻|据说/.test(q)){e.period=period||e.period;e.budget=+m[1]*(m[2]?10000:1)}
  else if(period&&!e.period)e.period=period
  else if(period&&e.budget==null)e.period=period
  else if(period&&period!==e.period&&/改为年付|改为月付/.test(q))e.action='missing'
  const add=q.match(/(再算上|再加上?|增加|新增|加上|减少|减去|少了|减掉)\s*(\d+|[一二两三四五六七八九十])\s*(?:个|名|位)?(?:人|同事|实习生|员工|成员|席|用户)/)
  if(add&&s.seats){const n=(numbers[add[2]]||+add[2])*(/减|少/.test(add[1])?-1:1);if(s.seats+n>0&&s.seats+n<=100000)s.seats+=n}
  const mentioned=apps.map(a=>[a.id,q.toLowerCase().indexOf(a.name.split(/[（(]/)[0].trim().toLowerCase())]).filter(x=>x[1]>=0).sort((a,b)=>a[1]-b[1]).map(x=>x[0])
  const restore=/加回来|重新纳入|恢复|重新考虑|取消排除|加回|别排除/.test(q)
  const ref=/它|那个|该款|这一款/.test(q)?(e.excluded||[]).slice(-1):[]
  const targets=[...new Set([...ref,...mentioned])]
  if(restore)e.excluded=(e.excluded||[]).filter(k=>!(ref.length?ref:mentioned).includes(k))
  else if(/为什么|为啥|原因/.test(q)&&/排除|没进|没选|不推荐/.test(q))e.action='why'
  else if(/不要再推|不推荐|别推荐|排除|不考虑|不要用|不选|不要推荐/.test(q)&&targets.length){
   e.excluded=[...(e.excluded||[]),...targets];e.focus=(e.focus||[]).filter(k=>!targets.includes(k))
  }
  if(/不比了|取消对比|全部产品/.test(q))delete e.focus
  else if(/对比|比较|比下|比一比|比一下|横评|相比|[vV][sS]/.test(q)&&targets.length>=2)e.focus=targets.filter(id=>!(e.excluded||[]).includes(id))
  if(/还需要问|待确认|询价清单|问厂商|问供应商|还要问|待核对/.test(q))e.action='inquire'
  else if(/(零元|0元|零块|按零|按0).{0,6}算|没给价格|未报价/.test(q))e.action='missing'
  else if(/记得|听说|据说|好像|传闻|同事说/.test(q)&&/\d/.test(q))e.action='unverified'
  return {...s,extra:e}
 }
 function conflict(s){
  const a=s.extra?.must||[]
  return a.includes('offline')&&a.includes('hosted')?'完全离线与公网托管冲突。请选择保留一项，或输入要去掉的条件。':''
 }
 function checks(a,plan,s){
  const e=s.extra||{},rows=[]
  if(e.excluded?.includes(a.id))rows.push({key:'excluded',type:'禁止',flag:'no',note:'你已排除 '+a.name+'，未纳入推荐。'})
  for(const k of ['must','prefer'])for(const key of e[k]||[]){
   const hosted=/^(全托管|托管企业版)$/.test(plan)
   const flag=hosted&&key==='hosted'?'ok':hosted&&key==='offline'?'no':'unk'
   rows.push({key,type:k==='must'?'必选':'偏好',flag,note:flag==='ok'?'该版由厂商托管。':flag==='no'?'托管服务需要联网。':notes[key]})
  }
  if(e.budget!=null)rows.push({key:'budget',type:'必选',flag:'unk',note:'需按'+(s.seats?s.seats+' 人':'实际人数')+'核对'+(e.period?'每'+e.period:'计费周期与')+'总价、最低起购量、用量配额和超额单价。'})
  return rows
 }
 function guidance(s){
  const e=s.extra||{},tips=[]
  if(e.action==='why'&&e.excluded)tips.push(listLabel(e.excluded)+' 因你此前明确排除而未进入名单。可以输入“加回来”恢复最近排除的品牌。')
  if(e.action==='missing')tips.push('缺少报价不能按零元估算。请核对币种、版本、计费周期与席位数。')
  if(e.action==='unverified')tips.push('转述金额未核实，暂不据此排序。请补充品牌、适用版本、计费周期及官方报价来源。')
  if(e.budget!=null&&!e.period)tips.push('请确认团队预算按月、按年还是一次性计算。可继续输入“按年核算”或“按月核算”。')
  else if(e.budget!=null||e.period)tips.push('按'+e.period+'核算。订阅、一次性授权和实施运维分开计算，未确认总价时不会判断为预算内。')
  if(e.focus?.length&&e.focus.some(id=>!apps.find(a=>a.id===id)?.tasks.includes(s.task==='hours'?'quote':s.task)))tips.push('指定品牌与当前任务不完全匹配。未列入对比的品牌需要另行核对。')
  if(e.action==='inquire')tips.push('询价清单 · '+(listLabel(e.focus)||'向候选厂商')+'分别确认：具体自建版本及许可限制？首年授权、实施与运维各多少？模型调用是否另收费？续费和扩容怎么计价？请提供书面报价。')
  return tips
 }
 return {clean,parts,remove,update,conflict,checks,guidance,labels}
})
