window.installPF=function({st,S,esc,render,toast,route,profile,APPS,ROLE,IND,ACT,FORMS,VIEWS}){
const P=window.Proof,R=window.Research,D=window.DATA,E=window.Engine,lab=window.PF_LOCAL
const $=s=>document.querySelector(s),plain=()=>P.normalize(),fmt=x=>esc(JSON.stringify(x,null,2)),button=(k,text,extra='',pri=false)=>`<button type="button" class="btn sm ${pri?'pri':''}" data-act="${k}" ${extra}>${esc(text)}</button>`
const dl=(name,data)=>{const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
const use=(action,input)=>lab.call(action,input),showWarn=e=>toast(e.message||'请求失败，原结果已保留')
const state={current:plain(),past:[],ask:'',options:[],mode:'local',busy:false,model:null,nmode:'hybrid',order:null,proof:null,feed:window.PF_RELEASES,geo:null,tab:'pick'}
const examples=['知识库必须能在内网运行，最好开源，不需要飞书','知识库必须免费，还要接飞书','20 人团队的 AI 助手，接钉钉','估算零件的加工工时','8 人转写中文会议，全队每月最多 400 元','知识库必须完全离线，也必须公网托管']
const sampleSteps=['找一个知识库，必须私有化，最好开源。','还要接飞书。','取消飞书，改成必须免费。']
const statuses={recommend:'符合条件',verify:'待核实',exclude:'不符合'}
const kind={hard:'必选',soft:'偏好',ban:'禁止',drop:'不限'}
function condition(s,c){return ['hard','soft','ban'].find(k=>s[k].includes(c))||'drop'}
function record(q,next,model=null){
 state.past.push({q,prev:state.current,after:next,model});state.current=next;state.ask='';state.options=[];state.pending=null;state.model=model;st.cmp=[]
}
function local(q,prior=state.current){
 const x=P.stateFor(q,prior)
 if(x.ask){state.ask=x.ask;state.options=x.options;state.pending=x;return false}
 record(q,x.state);return true
}
async function submit(q,reset=false){
 if(!q||state.busy)return
 const pending=state.ask&&state.pending&&P.X.conflict(state.pending.state)
 const prev=reset?plain():pending?state.pending.state:state.current
 const fresh=P.turn(q,prev,state.past.at(-1)?.prev)
 if(fresh.undo){ACT.pfUndo();return}
 if(fresh.ask==='没有可以撤回的记录。'){toast(fresh.ask);return}
 if(fresh.ask&&(P.X.conflict(fresh.state)||fresh.delta.conflicts.length||fresh.options.length>1||state.mode==='local')){
   state.ask=fresh.ask;state.options=fresh.options;state.pending=fresh;render(true);return
 }
 if(state.mode==='local'||!lab||pending)local(q,prev)
 else{
  state.busy=true;render(true)
  try{const a=await use('pick',{q,prev,model:state.mode});const x=a.data
   if(!x.ask&&x.state?.task&&fresh.state?.task&&x.state.task!==fresh.state.task){
     state.ask='模型与本地规则识别出不同的任务，请先选定方向。';state.pending=fresh;state.options=[fresh.state.task,x.state.task]
   }else if(x.ask||!x.state.task){state.ask=x.ask||'尚未确定任务，请指定。';state.pending=x;state.options=x.options||[]}
   else record(q,P.normalize(x.state),{...x,usage:a.usage})
  }catch(e){local(q,prev);state.model={engine:'服务不可用 · 本轮由本地规则处理'};showWarn(e)}
  finally{state.busy=false}
 }
 if(route()==='picker'){render(true);if(!state.ask&&innerWidth<740)$('#pf-results')?.scrollIntoView({block:'start',behavior:'smooth'})}
}
const options=(s,list)=>`<option value="">选择任务</option>`+(list||P.tasks).map(k=>`<option value="${k}" ${s.task===k?'selected':''}>${esc(D.tasks[k])}</option>`).join('')
function editor(s){
 return `<div class="pf-edit"><label>主要任务<select aria-label="主要任务" class="t" data-pf="task">${options(s)}</select></label><label>使用人数<input type="number" min="1" max="100000" step="1" placeholder="未定" class="t" data-pf="seats" value="${s.seats||''}"></label></div>
 ${P.X.parts(s).length?'<div class="acts">'+P.X.parts(s).map(([key,value])=>button('pfDropExtra',value+' ×','data-key="'+key+'"')).join('')+'</div>':''}
 <div class="pf-checks">${P.keys.map(c=>{const k=condition(s,c);return `<label data-level="${k}"><span>${esc(D.cons[c])}</span><select data-pf="cond" data-key="${c}" aria-label="${D.cons[c]}">${['drop','hard','soft','ban'].map(t=>`<option value="${t}" ${k===t?'selected':''}>${kind[t]}</option>`).join('')}</select></label>`}).join('')}</div>`
}
function optionCard(r){
 const note=c=>`<div class="pf-line"><b class="pf-${c.flag}">${c.type} · ${D.cons[c.key]||D.tasks[c.key]||P.X.labels[c.key]}</b> ${esc(c.note)}</div>`
 const pending=r.checks.filter(x=>x.type!=='偏好'&&x.flag==='unk')
 return `<article class="card pf-product"><div class="pf-row"><b>${esc(r.name)}</b><span class="pf-label">${esc(r.plan)}</span></div>
 <p>${esc(r.fit)}</p>${r.checks.map(note).join('')}
 ${pending.length?`<p class="pf-caution">请确认该版本是否满足「${pending.map(x=>(x.type==='禁用'?'禁用 ':'')+(D.cons[x.key]||D.tasks[x.key]||P.X.labels[x.key])).join('、')}」，并索取版本说明。</p>`:''}
 <p class="pf-price">${esc(r.cost.text)}</p>
 <details><summary>查看依据与限制</summary><p>${esc(r.limit)}</p><small>目录价格 · ${esc(r.price)}</small>${r.alternatives.map(a=>`<p>${esc(a.plan)} · ${statuses[a.status]}</p>${a.checks.map(note).join('')}`).join('')}<div class="acts">${r.source.map(([name,url])=>`<a target="_blank" rel="noopener" href="${esc(url)}">${esc(name)} ↗</a>`).join('')}</div></details>
 <div class="acts">${button('cmp',st.cmp.includes(r.id)?'移出对比':'加入对比','data-id="'+r.id+'"')}${button('pfTrial','记录试用','data-id="'+r.id+'"')}</div></article>`
}
function comparison(o){
 const list=st.cmp.length?st.cmp.map(id=>o.items.find(x=>x.id===id)||generic(id)).filter(Boolean):o.compared
 if(!list.length)return ''
 return `<details class="pf-box" ${st.cmp.length||o.s.extra?.focus?'open':''}><summary>横向对比　${list.map(x=>esc(x.name)).join(' / ')}</summary><div class="scroll"><table class="d"><thead><tr><th>比较项</th>${list.map(r=>`<th>${esc(r.name)}</th>`).join('')}</tr></thead><tbody>${[['plan','版本'],['status','结论'],['cost','费用'],['fit','适用'],['limit','限制']].map(([k,t])=>`<tr><th>${t}</th>${list.map(r=>`<td>${esc(k==='status'?statuses[r[k]]||'未按任务核验':r[k]?.text||r[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`
}
function generic(id){
 const a=APPS[id];return a&&{id,name:a.name,plan:'应用库条目',status:'',cost:a.price[0],fit:a.fit,limit:a.notfit}
}
function picker(){
 const s=state.current,model=state.model,r=P.decide(s,st.cmp.length?st.cmp:s.extra?.focus||model?.selected||[]),history=state.past,active=s.task&&!state.ask,step=sampleSteps[history.length],next=step&&history.every((x,i)=>x.q===sampleSteps[i])
 const group=(items,title,open)=>items.length?`<details class="pf-group" ${open?'open':''}><summary>${title} <span>${items.length}</span></summary><div class="pf-grid">${items.map(optionCard).join('')}</div></details>`:''
 return `<section class="pf"><div class="pf-row"><span class="pf-kicker">PROOFEED　/　工具选型</span><div class="acts">${lab?'<a href="/connect" target="_blank">本机模型设置 ↗</a>':'<a href="#about">查看评测 ↗</a>'}</div></div>
 <h1>${s.task?'继续调整选型条件':'你想用 AI 解决什么问题？'}</h1>
 <p class="pf-muted">${lab?'可选本地规则或双模型工具调用。使用模型时，只输入可公开的需求。':'本页使用本地规则与目录快照。逐项检查版本、部署和费用，证据不足的产品单独列出。'}</p>
 <div class="pf-work"><div>
 <form class="card pf-compose" data-form="pick"><textarea aria-label="你的需求" name="q" maxlength="700" rows="2" required placeholder="${s.task?'例如，取消开源限制，改为必须接钉钉':'例如，想把厂里的工艺文件做成问答，文件不能上云'}"></textarea>
 <div class="pf-row">${lab?`<select aria-label="选择模型" data-pf="mode">${[['local','本地规则'],['auto','自动路由'],['qwen','千问'],['deepseek','DeepSeek']].map(([v,n])=>`<option value="${v}" ${state.mode===v?'selected':''}>${n}</option>`).join('')}</select>`:'<small>不上传输入内容</small>'}<button class="btn pri" ${state.busy?'disabled':''}>${state.busy?'正在核对…':s.task?'更新选型 →':'开始匹配 →'}</button></div></form>
 <div class="acts pf-actions">${next?button('pfStep','试一试第 '+(history.length+1)+' 轮 · '+step,'',false):''}${history.length?button('pfUndo','撤回一轮'):''}${history.length||state.ask?button('pfReset','重新选型'):''}</div>
 ${state.ask?`<div role="status" class="pf-caution">${esc(state.ask)}<div class="acts">${state.pending&&P.X.conflict(state.pending.state)?'<div class="acts">'+button('pfDropExtra','保留完全离线','data-key="hosted"')+button('pfDropExtra','保留公网托管','data-key="offline"')+'</div>':state.options.map(k=>button('pfResolve',D.tasks[k],'data-key="'+k+'"')).join('')}</div></div>`:''}
 ${!history.length?`<div class="pf-examples">${examples.map(q=>button('pfEx',q,'data-v="'+esc(q)+'"')).join('')}</div>`:`<details class="pf-box"><summary>需求变更记录 · ${history.length} 轮</summary>${history.map((x,i)=>`<p><b>${i+1}　${esc(x.q)}</b><br>${esc(P.describe(x.after))} · ${esc(x.model?.engine||'本地')}</p>`).join('')}</details>`}
 <details class="pf-box" ${s.task||state.ask?'open':''}><summary>手动调整条件</summary>${editor(state.ask&&state.pending?state.pending.state:s)}</details>
 </div>
 <div id="pf-results">${state.ask?'<div class="card pf-how"><h2>等你确认后再推荐</h2><p>'+esc(state.ask)+'</p></div>':!active?`<div class="card pf-how"><span>选型示例</span><h2>免费版可以接飞书吗？</h2><p>比如 MaxKB，目录里有社区版免费的说明，也有专业版对接飞书的说明。这两条证据属于不同版本。</p><div class="pf-pair"><b>社区版</b><span>免费</span><span>无内置飞书接入</span><b>专业版</b><span>¥48,000 / 套</span><span>可接飞书</span></div><p>只有同一个版本满足所有必选条件，才进入候选。</p>${button('pfEx','查看这组结果','data-v="'+examples[1]+'"',true)}</div>${comparison(P.decide(plain(),st.cmp))}`:s.task==='geo'?'<a class="btn pri" href="#geo">前往可见性诊断 →</a>':`
 <div class="card pf-overview"><div class="pf-row"><b>${esc(P.describe(s))}</b><small>${esc(model?.engine||'本地规则')}</small></div><div class="pf-totals">${['recommend','verify','exclude'].map(k=>`<div><strong>${r[k].length}</strong> ${statuses[k]}</div>`).join('')}</div>
 ${P.X.guidance(s).map(t=>'<p class="pf-caution">'+esc(t)+'</p>').join('')}
 ${!r.recommend.length?'<p>暂无同版本证据完整的候选，请确认待核项或放宽条件。</p>':''}
 ${!s.seats&&s.task==='assistant'?'<p>团队有多少人？填写人数可估算按席位计费的产品。</p>':''}
 ${model?.errors?.length?`<p>${esc(model.errors.join('；'))}</p>`:''}
 <div class="acts">${button('pfReport','导出选型报告','',true)}${button('toNeed','生成需求单 →')}</div></div>
 <details class="pf-box"><summary>执行记录 · 检索、版本、估价与比较</summary>${model?.log?`<b>模型工具请求</b><pre>${fmt(model.log)}</pre><p>${model.usage.calls} 次 · ${model.usage.ms} ms · 估算 ¥${model.usage.cost}</p>`:''}<small>程序按已确认条件复算 · ${D.meta.today} 目录快照，MaxKB、Kimi 定价更新于 2026-12-17</small>${r.trace.map(([k,a,b])=>`<details><summary>${k}</summary><pre>${fmt({输入:a,输出:b})}</pre></details>`).join('')}</details>
 ${comparison(r)}${group(r.recommend,'符合条件',true)}${group(r.verify,'待核实',!r.recommend.length)}${group(r.exclude,'不符合',false)}`}</div></div></section>`
}
document.addEventListener('change',e=>{
 const t=e.target,k=t.dataset.pf
 if(!k||state.busy)return
 const v=t.value,s=state.current
 if(k==='mode'){state.mode=v;return}
 if(k==='task'||k==='seats'||k==='cond'){
  if(k==='seats'&&!t.checkValidity()){t.reportValidity();return}
  const target=state.ask&&state.pending?state.pending.state:s
  if(state.pending?.delta?.conflicts?.length&&state.ask&&k==='cond'&&!state.pending.delta.conflicts.includes(t.dataset.key)){toast('请先确认冲突条件');render(true);return}
  const next=k==='cond'?P.merge(target,{[v]:[t.dataset.key]}):k==='task'&&v!==s.task&&s.task&&!state.ask?P.normalize({task:v}):P.normalize({...target,[k]:k==='seats'?(+v||null):v})
  if(P.X.conflict(next)){toast('请先在两种部署方式中保留一项');render(true);return}
  record(k==='cond'?D.cons[t.dataset.key]+' → '+kind[v]:'手动调整',next);render(true)
 }
})
const savedNeeds=()=>S.get('needs',[])
Object.assign(ACT,{
 pfDropExtra(t){
  if(state.busy)return
  const base=state.ask&&state.pending?state.pending.state:state.current,key=t.dataset.key
  let out=P.normalize(P.X.remove(base,key))
  if(key==='offline'&&base.extra?.must?.includes('hosted'))out=P.merge(out,{drop:['private']})
  if(P.X.conflict(out)){toast('请先确认部署方式');return}
  record('移除 '+(P.X.parts(base).find(x=>x[0]===key)?.[1]||'条件'),out);render(true)
 },
 pfEx:t=>submit(t.dataset.v,true),pfStep:()=>submit(sampleSteps[state.past.length]),
 pfResolve:t=>{if(state.pending.delta?.conflicts?.length){toast('请在条件面板里选择，或改写需求。');return}record('明确主要任务',P.normalize({...state.pending.state,task:t.dataset.key}));render(true)},
 pfReport:()=>dl('Proofeed-选型报告.txt',P.report(P.decide(state.current,st.cmp.length?st.cmp:state.current.extra?.focus||state.model?.selected||[]))),
 pfUndo(){if(state.busy)return;state.current=state.past.pop()?.prev||plain();state.model=state.past.at(-1)?.model;state.ask='';state.pending=null;state.options=[];st.cmp=[];render(true)},
 pfReset(){if(state.busy)return;state.current=plain();state.past=[];state.model=null;state.ask='';state.pending=null;state.options=[];st.cmp=[];render()},
 toNeed(){st.pk.text=P.describe(state.current);location.hash='match'},
 pfRestore(t){const x=savedNeeds().find(v=>v.id===t.dataset.id);if(x){record('从需求单恢复',P.normalize(x.pf));location.hash='picker'}},
 pfTrial(t){state.trial=t.dataset.id;location.hash='apps';if(route()==='apps'){render(true);setTimeout(()=>$('#pf-trial')?.scrollIntoView(),80)}}
})
FORMS.pick=f=>submit(f.q.value.trim())
FORMS.need=f=>{
 const text=f.text.value.trim();if(!text)return
 const s=state.current.task?state.current:P.stateFor(text,plain()).state
 if(!s.task||state.ask||(!state.current.task&&P.stateFor(text,plain()).ask)){toast('请在选型台确认主要任务和冲突条件');return}
 const r=P.decide(s),n={id:'R'+Date.now(),ind:f.ind.value,text:text.slice(0,300),task:s.task,cons:s.hard,pf:s,fde:f.fde.checked,rec:r.recommend.map(x=>x.id),ver:r.verify.map(x=>x.id)}
 S.set('needs',savedNeeds().concat(n));render(true);toast('已保存到本机，可返回调整')
}
VIEWS.picker=picker
function needBanner(){
 return state.current.task?`<p class="pf-caution">按最后确认的条件匹配。下方文字仅作补充。<br><b>${esc(P.describe(state.current))}</b>　<a href="#picker">修改条件 ↗</a></p>`:'<p>先在<a href="#picker" style="color:var(--pri)">选型台确认条件</a>，或直接输入需求。</p>'
}


const ids=()=>S.get('saved',[]),down=()=>S.get('pf-dislike',[])
function rows(p,mode){
 let x=R.rank(p,mode,ids(),down())
 if(mode==='hybrid'&&state.order)x.sort((a,b)=>(state.order.indexOf(a.id)+1||99)-(state.order.indexOf(b.id)+1||99))
 return x
}
function ranked(p){return rows(p,state.nmode).map(x=>x.n)}
function reason(n){
 const p=profile(),r=rows(p,state.nmode).find(x=>x.id===n.id)
 if(!r||!st.mine)return ''
 const reasons=[p?.role&&n.aud.includes(p.role)&&ROLE[p.role],p?.ind&&n.aud.includes(p.ind)&&IND[p.ind],...D.interests.filter(t=>p?.interests?.includes(t.id)&&n.interest.includes(t.id)).map(t=>t.name),r.feedback>.05&&'与收藏相似'].filter(Boolean)
 return `<small class="pf-muted">${esc(reasons.join(' · ')||'补充阅读')}　画像相似度 ${r.vec.toFixed(2)}</small>`
}
const newsActions=n=>`<div class="acts">${button('pfLess',down().includes(n.id)?'恢复推荐':'减少类似','data-id="'+n.id+'"')}${lab?button('pfFact','提取证据','data-id="'+n.id+'"'):''}</div>${state.proof?.id===n.id?`<p class="pf-caution">原文摘录　${esc(state.proof.quote||'未找到逐字证据')}<br>待人工核查　${esc(state.proof.risk)}</p>`:''}`
function newsPanel(){
 const p=profile(),release=state.feed,dup=R.duplicates()
 return `<div class="card pf-panel"><div class="pf-row"><b>为你排序</b><a href="#about">比较推荐效果 ↗</a></div>
 <div class="acts">${R.profiles.map(([name],i)=>button('pfProfile',name,'data-i="'+i+'"')).join('')}${p?button('pfRestoreProfile','恢复我的画像'):''}</div>
 <div class="acts">${[['base','规则'],['vector','语义召回'],['hybrid',state.order?'混合＋模型':'混合排序'],...(R.canRerank(p?.role)?[['rerank','模型重排']]:[])].map(([k,n])=>button('pfRank',n,'data-mode="'+k+'"',st.mine&&state.nmode===k)).join('')}${lab?button('pfRerank','大模型重排'):''}${down().length?button('pfRestoreFeed','重置减少类似'):''}</div>
 <p class="src">${state.nmode==='rerank'?'重排采用预先计算的阅读方向与文章匹配分。':''}${p?esc([ROLE[p.role],IND[p.ind]].filter(Boolean).join(' · ')):'先选一个阅读方向，或在今日页定制画像。'}　18 条原始资讯 · BGE 中文向量 · 收藏和「减少类似」仅影响本机。相似度 ≥ 0.80 的待复核资讯对 ${dup.length} 组。</p>
 <details><summary>双源更新 · ${release.rows.length} 个开源项目　${release.time.slice(0,10)}</summary><p>从 GitHub 发布标签与 PyPI 分发记录提取版本，按项目合并。两处发布渠道可能同源，版本一致不代表宣传内容属实。</p>
 ${release.rows.map(r=>`<p><b>${esc(r.pkg)}</b>　<a target="_blank" rel="noopener" href="${esc(r.url)}">GitHub ${esc(r.github||'未知')} ↗</a>　<a target="_blank" rel="noopener" href="${esc(r.mirror)}">PyPI ${esc(r.pypi||'未知')} ↗</a>　${esc(r.status)}</p>`).join('')}
 ${lab?button('pfFeed','重新采集'):''}</details></div>`
}
const oldnews=VIEWS.news,oldgeo=VIEWS.geo,oldapps=VIEWS.apps,olddesk=VIEWS.desk,oldabout=VIEWS.about,oldmatch=VIEWS.match
VIEWS.news=()=>oldnews().replace('<div class="narrow" style="display:grid',newsPanel()+'<div class="narrow" style="display:grid')
const storePrev=()=>{if(S.get('pf-original',false)===false)S.set('pf-original',{profile:profile()})}
function setProfile(p){S.set('profile',p);st.mine=!!p;st.newsCat=st.newsRole='全部';st.q='';state.order=null;state.nmode='hybrid';render(true)}
async function running(t,fn){t.disabled=true;const label=t.textContent;t.textContent='正在处理…';try{await fn();render(true)}catch(e){showWarn(e)}finally{t.disabled=false;t.textContent=label}}
Object.assign(ACT,{
 pfProfile(t){storePrev();setProfile(R.profiles[+t.dataset.i][1])},
 pfRestoreProfile(){const x=S.get('pf-original',false);if(x){S.set('pf-original',false);setProfile(x.profile)}else location.hash='home'},
 pfLess(t){const id=t.dataset.id,ls=down();S.set('pf-dislike',ls.includes(id)?ls.filter(x=>x!==id):ls.concat(id).slice(-5));state.order=null;render(true);toast('已更新推荐偏好')},
 pfRestoreFeed(){S.set('pf-dislike',[]);render(true)},
 pfRank(t){if(!profile()){toast('先选择一个阅读方向');return}state.nmode=t.dataset.mode;st.mine=true;render(true)},
 pfFeed:t=>running(t,async()=>{state.feed=await use('feed',{})}),
 pfFact:t=>running(t,async()=>{state.proof={id:t.dataset.id,...(await use('verify',{id:t.dataset.id})).data}}),
 pfRerank:t=>running(t,async()=>{const p=profile();if(!p)throw Error('请先选择阅读方向');const reader=[ROLE[p.role],IND[p.ind],...D.interests.filter(i=>p.interests?.includes(i.id)).map(t=>t.name)].join(' ')
 const a=await use('recommend',{reader,ids:R.rank(p,'hybrid',ids(),down()).slice(0,8).map(x=>x.id)});state.order=a.data;state.nmode='hybrid';st.mine=true})
})
const up=ACT.save;ACT.save=t=>{state.order=null;up(t)}
const saveP=ACT.saveProfile;ACT.saveProfile=t=>{S.set('pf-original',false);state.order=null;saveP(t)}
if(lab){
 VIEWS.desk=()=>olddesk().replace('<form data-form="peer">','<p>勾选后会把下方问题和相关文章发给已连接模型。</p><form data-form="peer"><label><input type="checkbox" name="model"> 由四个角色分别发言，再归纳分歧</label>')
 const fallback=FORMS.peer
 FORMS.peer=async f=>{
 if(!f.model.checked)return fallback(f)
 const q=f.q.value.trim();if(!q)return;st.busy=true;st.peerQ=q;render(true)
 try{st.peer=(await use('peers',{q})).data;st.peer.summary='独立角色调用 · '+st.peer.summary}
 catch(e){st.busy=false;showWarn(e);return fallback(f)}
 finally{st.busy=false;render(true)}
 }
}
function geoPanel(){
 const p=st.geo||D.geoSample,manual=st.geoAns===null&&!st.geo?Object.fromEntries(D.geoSample.answers.map((x,i)=>[i===2?6:i,x.text])):st.geoAns||{}
 const items=Object.entries(manual).map(([i,answer])=>({model:!st.geo?'示例 / 手填':'手填',answer,index:+i})).concat(state.geo?.answers||[])
 const rivals=S.get('pf-rivals',''),stats=R.diagnostic(items,p,rivals)
 return `<div class="card pf-panel"><div class="pf-row"><h3>跨模型对比</h3>${button('pfGeoExport','导出原答与统计')}</div>
 <p class="src">先在下方生成问题。只统计有效回答，推荐类为前 4 题。份额按每个品牌每条回答最多记一次，关键词命中不能验证真实性。</p>
 <form data-form="rivals" class="acts"><input class="t" name="names" placeholder="竞品名称，用逗号分隔" aria-label="竞品" value="${esc(rivals)}"><button class="btn sm">更新竞品</button></form>
 <div class="scroll"><table class="d"><thead><tr><th>来源</th><th>推荐提及</th><th>平均顺位</th><th>事实词覆盖</th><th>提及份额</th></tr></thead><tbody>${stats.map(x=>`<tr><td>${esc(x.model)}</td><td>${x.mentions}/${x.recs}</td><td>${x.meanRank??'—'}</td><td>${x.coverage==null?'—':x.coverage+'%'}</td><td>${x.share==null||!rivals?'—':x.share+'%'}</td></tr>`).join('')}</tbody></table></div>
 ${stats.map(x=>`<details><summary>${esc(x.model)} · ${x.answers} 条原答及来源</summary><p>${x.rivals.map(k=>esc(k.name)+' '+k.hits+' 次').join(' · ')}</p>${x.rows.map(r=>`<p>Q${r.index+1}　${esc(r.answer)}</p><small>${r.sources.length?'链接待核查 · '+esc(r.sources.join(' / ')):'未检出链接'}</small>`).join('')}</details>`).join('')}
 <form data-form="pasteModel"><div class="pf-edit"><input class="t" name="model" maxlength="48" required placeholder="模型或版本名" aria-label="模型名"><select class="t" name="index" aria-label="题号">${E.geoQuestions(p).map((q,i)=>`<option value="${i}">Q${i+1}</option>`).join('')}</select></div>
 <textarea class="t" name="answer" maxlength="4000" required placeholder="粘贴对应题号的完整回答，重复录入计为新采样"></textarea>
 <div class="acts"><button class="btn sm">加入对比</button>${button('pfGeoClear','清空本次对比')}${lab?button('pfGeoLive','用已连接模型回答 8 题','',true):''}</div></form>
 <p class="src">对比记录只保留至刷新，切换企业前请导出。${lab?'模型接收已保存的企业名与品类，请勿填机密信息。每家最多 8 次调用，不联网检索。':''}${state.geo?.errors?.length?'有 '+state.geo.errors.length+' 条未返回有效回答。':''}</p></div>`
}
const oldGeoSave=FORMS.geo,oldSample=ACT.geoSample
FORMS.geo=f=>{state.geo=null;S.set('pf-rivals','');oldGeoSave(f)}
ACT.geoSample=()=>{state.geo=null;S.set('pf-rivals','');oldSample()}
FORMS.rivals=f=>{S.set('pf-rivals',f.names.value.trim().slice(0,240));render(true)}
FORMS.pasteModel=f=>{
 const r={model:f.model.value.trim(),answer:f.answer.value.trim(),index:+f.index.value,at:new Date().toISOString()}
 if(!r.model||!r.answer)return
 state.geo={answers:[...(state.geo?.answers||[]),r]};render(true)
}
ACT.pfGeoLive=t=>running(t,async()=>{
 const p=st.geo||D.geoSample
 const data=(await use('geo',{p:{company:p.company,aliases:p.aliases,category:p.category,categoryEn:p.categoryEn}})).data
 if(p===(st.geo||D.geoSample))state.geo={...data,answers:[...(state.geo?.answers||[]),...data.answers]}
})
ACT.pfGeoClear=()=>{state.geo=null;render(true)}
ACT.pfGeoExport=()=>{
 const p=st.geo||D.geoSample,manual=st.geoAns??(!st.geo?Object.fromEntries(p.answers.map((x,i)=>[i===2?6:i,x.text])):{})
 const rows=Object.entries(manual).map(([k,answer])=>({answer,index:+k,model:st.geo?'手填':'示例 / 手填'})).concat(state.geo?.answers||[])
 dl('Proofeed-GEO.json',JSON.stringify({company:p.company,questions:E.geoQuestions(p),stats:R.diagnostic(rows,p,S.get('pf-rivals','')),errors:state.geo?.errors||[]},null,2))
}
VIEWS.geo=()=>oldgeo().replace('<div class="grid"',geoPanel()+geoExperiment()+'<div class="grid"')


function approved(){return S.get('subs',[]).filter(x=>x.stage==='live')}
function matches(t){if(t.extra?.must?.length||t.extra?.budget!=null||t.extra?.excluded)return [];return approved().filter(a=>a.task===t.task&&t.hard.every(k=>a.c.includes(k))&&!t.ban.length)}
function reviewCard(s){
 const stage=s.stage||'submitted',next={submitted:['reviewed','资料核对通过'],reviewed:['live','试用通过并展示'],live:['submitted','撤回展示']}[stage]
 return `<p>${esc(s.evi||'未提供依据')}</p><b>${({submitted:'等待资料核对',reviewed:'等待试用复核',live:'本机试用区已展示',rejected:'退回补充材料'})[stage]}</b>
 ${s.comment?`<p class="src">最近一次记录　${esc(s.comment)}</p>`:''}
 <form data-form="review" data-id="${esc(s.id)}"><input name="comment" class="t" required maxlength="300" placeholder="填写本轮审核或试用记录" aria-label="审核记录">
 <div class="acts"><button class="btn sm" value="${next?.[0]||'submitted'}">${next?.[1]||'重新提交'}</button>${['submitted','reviewed'].includes(stage)?'<button class="btn sm" value="rejected">退回</button>':''}</div></form>`
}
function trialBox(){
 const subs=approved(),fb=S.get('pf-fb',[]),list=[...subs,...D.apps.filter(a=>!a.poc)]
 return `<details class="card pf-panel" id="pf-trial" ${state.trial?'open':''}><summary>试用反馈 · ${fb.length} 条记录</summary><p>资料核对、试用审核与反馈都保存在本机。开发者条目与已核验目录分开显示。</p>
 <form data-form="feedback"><select class="t" name="item" aria-label="试用产品">${list.map(x=>`<option value="${esc(x.id)}" ${state.trial===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
 <select class="t" name="outcome" aria-label="试用结果"><option>完成目标</option><option>需要帮助</option><option>不符合要求</option></select>
 <textarea class="t" name="note" maxlength="500" required placeholder="实际试用了什么？卡在哪一步？请勿记录个人或客户信息。"></textarea><div class="acts"><button class="btn sm pri">保存反馈</button>${button('pfDownload','导出反馈')}</div></form>
 ${fb.slice(-6).reverse().map(x=>`<p>${esc(x.name)} · ${esc(x.outcome)} · ${esc(x.note)} ${button('pfRemove','删除','data-id="'+esc(x.id)+'"')}</p>`).join('')}</details>`
}
document.addEventListener('submit',e=>{if(e.target.dataset.form==='review')e.target.dataset.stage=e.submitter?.value||'submitted'},true)
FORMS.review=f=>{
 const x=S.get('subs',[]),s=x.find(a=>a.id===f.dataset.id)
 if(!s)return
 const stage=f.dataset.stage,comment=f.comment.value.trim()
 if(!comment)return
 if((stage==='reviewed'||stage==='live')&&(!s.evi.trim()||!/^https:\/\/[^/]+/.test(s.link))){toast('先提供有效 HTTPS 试用链接及依据，缺少资料请退回后补交。');return}
 s.stage=stage;s.comment=comment;s.events=[...(s.events||[]),{stage,comment,time:new Date().toISOString()}]
 if(stage==='submitted'&&s.evi==='')s.evi=comment
 S.set('subs',x);render(true)
}
FORMS.feedback=f=>{
 const item=approved().concat(D.apps).find(x=>x.id===f.item.value)
 if(!item||!f.note.value.trim())return
 const row={id:String(Date.now()),time:new Date().toISOString(),name:item.name,outcome:f.outcome.value,note:f.note.value.trim()}
 S.set('pf-fb',S.get('pf-fb',[]).concat(row));state.trial=item.id;render(true);toast('已保存本机反馈')
}
ACT.pfRemove=t=>{S.set('pf-fb',S.get('pf-fb',[]).filter(x=>x.id!==t.dataset.id));render(true)}
ACT.pfDownload=()=>dl('Proofeed-反馈.json',JSON.stringify(S.get('pf-fb',[]),null,2))
VIEWS.apps=()=>trialBox()+oldapps()
function extra(n){
 if(!n.pf)return ''
 return `<p class="src">${esc(P.describe(n.pf))}</p><p>本机试用区匹配 · ${matches(n.pf).map(x=>esc(x.name)).join('、')||'暂无'}</p>${button('pfRestore','按此单重新选型','data-id="'+esc(n.id)+'"')}`
}

function constraintAudit(){
 const {flows,followups:f}=window.ProofAudit,rows=flows.flatMap(x=>x.rows),n=rows.length,count=k=>rows.filter(x=>x[k]).length
 return `<div class="card pf-panel">
 <h3>预算只给了 400 元，为什么推荐了 6 款？</h3>
 <p>首测时，程序只读到 8 人，漏了中文转写和全队月预算。现在会保留总额，改人数时重新核对费用。没有足够用量和价格依据的选项都放进「待核实」。</p>
 <div class="acts">${button('pfBudget','试试这道题 →','',true)}</div>
 <details><summary>查看新增 8 段模拟对话的首测与复测</summary>
 <p>共 ${f.total} 轮，完整条件与预设相符的轮次，从 ${f.before} 轮变为 ${f.after} 轮。先固定问题、文字标准和原始输出，看完首测后再将标准写成程序检查。加入了原先不支持的预算、试用期、品牌排除和冲突澄清等条件。复测沿用原题，不能据此判断新需求命中率或实际采购效果。</p>
 ${f.tests.map(g=>`<details><summary>${esc(g.name)}</summary>${g.steps.map((x,i)=>`<div class="pf-case"><b>${i+1}　${esc(x.q)}</b><p>目标　${esc(x.condition)}</p><p>首测 · ${x.before?'一致':'不完整'}　${esc(x.previous)}</p><p>复测 · ${x.after?'一致':'不完整'}　${esc(x.current)}</p>${x.counts?`<p>符合 ${x.counts[0]}　待核实 ${x.counts[1]}　排除 ${x.counts[2]}</p>`:''}<p class="src">仍需核对　${esc(x.evidence)}</p></div>`).join('')}</details>`).join('')}</details></div>
 <div class="card pf-panel"><h3>工具都跑通，任务仍可能选错</h3>
 <p>两款本机千问小模型各做同样的 3 道题。先让模型按模板直接填写 JSON 参数，再改为由模型选任务类别、规则提取条件、程序控制检索、核验、估价与比较。有多个可选项时，模型还需选出一个优先估价的产品。</p>
 <div class="scroll"><table class="d"><thead><tr><th>直接填参跑通</th><th>约束后跑通</th><th>约束后跑通且读对条件</th></tr></thead><tbody><tr><td>${count('free')}/${n}</td><td>${count('guided')}/${n}</td><td>${count('correct')}/${n}</td></tr></tbody></table></div>
 <p>例如，Qwen3 把「开源知识库」归为模型底座。为此，本机选型台会在模型与规则判断出不同任务时请用户确认，再显示推荐。</p>
 <p class="src">同题流程对照，仅测本地结构化输出和程序调用。未验证云端原生函数调用，也没有评判最终产品优劣。</p>
 <details><summary>查看两款模型的逐题记录</summary>${flows.map(m=>`<h4>${esc(m.model)}</h4>${m.rows.map(x=>`<div class="pf-case"><b>${esc(x.q)}</b><p>直接填参　${esc(x.free?'完成':x.reason)}</p><p>约束后　${esc(x.parsed)} · ${x.correct?'条件匹配':'条件有误'}</p><small>${x.stages.length} 步 · 模型推理累计 ${x.ms} ms，不含加载与工具耗时</small></div>`).join('')}`).join('')}</details></div>`
}
ACT.pfBudget=()=>{if(state.busy)return;state.mode='local';location.hash='picker';submit(window.ProofAudit.followups.tests[2].steps[0].q,true)}


function offlineCases(){
 const {stats,cases}=window.ProofAudit
 const count=k=>cases.filter(x=>x[k]).length
 return `<div class="card pf-panel"><span class="pf-kicker">CPU　/　INT8　·　2026.12.17</span><h3>选对条件，还是碰巧选对了产品？</h3>
 <p>新增 12 道自编单轮题，先固定条件与名单。原规则答对 ${count('before')}/12 组条件，名单却命中 ${count('beforeList')}/12。修正服务器部署、费用和国产表达后，同题回归为 ${count('after')}/12 和 ${count('afterList')}/12。</p>
 <div class="scroll"><table class="d"><thead><tr><th>本机模型</th><th>条件三选一</th><th>名单全对</th><th>互评一致</th></tr></thead><tbody>${stats.map(r=>`<tr><td>${r.name}</td><td>${r.choices}/12</td><td>${r.candidateMatches}/12</td><td>${r.judge}/12</td></tr>`).join('')}</tbody></table></div>
 <p class="src">两款模型都来自千问系列。在预设的三组条件中选一组，再由程序查目录。互评时只看原始需求和另一模型选出的条件。模型评委对 6 道校验题分别答对 ${stats.map(x=>x.control).join('、')} 道，保留人工复核。</p>
 <details><summary>复盘 12 道题</summary>${cases.map((x,i)=>`<div class="pf-case"><b>${i+1}　${esc(x.q)}</b><p>预设　${esc(x.conditions[x.answer])}</p><p>原规则　${esc(x.old)} · ${x.before?'条件一致':x.beforeList?'条件有偏差，名单恰好相同':'条件与名单均有偏差'}</p>${stats.map(r=>`<p class="src">${r.name}　${esc(x.conditions[r.labels[i]])}</p>`).join('')}<p>预设候选　${x.expected.map(id=>esc(APPS[id]?.name)).join('、')||'暂无'}</p></div>`).join('')}</details>
 <details><summary>小模型重排能否改善资讯质量？</summary><p>对每个阅读方向的混合排序前八条，按“相关”和“无关”两个首字母的分数差排序。前五条中，${stats.map(r=>r.name+' 命中 '+r.rerank+'/20').join('，')}。这个小样本仍以混合排序表现最好。</p></details>
 <div class="acts">${button('pfAudit','下载本机实验摘要')}<a href="#geo">查看品牌问答实测 ↗</a></div></div>`
}
ACT.pfAudit=()=>dl('Proofeed-本机实验摘要.json',JSON.stringify(window.ProofAudit,null,2))
function geoExperiment(){
 const {stats}=window.ProofAudit
 return `<details class="card pf-panel pf-audit"><summary>真实模型实验 · 价格少写一个零，能发现吗？</summary>
 <p>固定 MaxKB 及三个竞品。在同一组 8 条采购问题上运行两款离线小模型，各题一次。前四问不写品牌，后四问明确点名。模型未联网，回答上限 104 tokens。</p>
 <div class="scroll"><table class="d"><thead><tr><th>模型</th><th>非点名提及</th><th>四问完整返回</th><th>八问触顶</th></tr></thead><tbody>${stats.map(x=>`<tr><td>${x.name}</td><td>${x.mentions}/${x.recs}</td><td>${x.completeRecs}/4</td><td>${x.limited}/8</td></tr>`).join('')}</tbody></table></div>
 <p class="src">触顶回答可能不完整，只统计已生成文字。没有品牌被提及就不计算份额。此实验用于检验流程，不能推算市场曝光。</p>
 <p><b>加上相同的官方资料后</b></p><p>另取四条点名问题，给两款模型相同的价格与功能摘录，并约束只依据材料作答。回答“MaxKB 是做什么的”时，Qwen2.5 把 48,000 元写成了 4,800 元，Qwen3 保留了原金额。</p>
 <form data-form="numbers" class="pf-money"><label>专业版单套授权参考价（元）<input class="t" type="number" name="reference" value="48000" min="1" required></label><label>待查的单套授权表述<textarea class="t" name="claim" required maxlength="900">MaxKB 的产品价格是 4800 元。</textarea></label>
 <div class="acts"><button class="btn sm pri">核对数字</button><a href="https://www.maxkb.cn/price" target="_blank" rel="noopener">核对官网 ↗</a></div><output role="status" class="pf-verdict"></output></form>
 <p class="src">仅对照同一计价口径下的人民币数字，无法验证交付服务费、税费或年费。</p>
 <details><summary>查看 8 道原题和截断标记</summary>${stats[0].questions.map((q,i)=>`<p>Q${i+1}　${esc(q.prompt)}<br><small>${stats.map(r=>r.name+'  '+(r.questions[i].mention?'提及':'未提及')+(r.questions[i].truncated?'（触顶）':'')).join('　')}</small></p>`).join('')}</details></details>`
}
FORMS.numbers=f=>{
 const r=R.moneyCheck(f.claim.value,Number(f.reference.value)),out=f.querySelector('output')
 out.textContent=r.msg;out.dataset.ok=String(r.status==='pass')
}


function evalView(){
 let log=[],same=(a,b)=>a.slice().sort().join(' ')===b.split(' ').sort().join(' ')
 for(const group of PF_TURNS){let s=plain();for(const [q,t,h,p,old] of group){
  const x=P.stateFor(q,s);s=x.state
  const pass=!x.ask&&s.task===t&&same(s.hard,h)&&same(s.soft,p)&&s.ban.length===0
  const changed=!same(P.decide(s).recommend.map(x=>x.id),old)
  log.push({q,pass,after:P.describe(s),changed})
 }}
 const rankings=R.evaluate(),scores=[0,1,2,3].map(k=>rankings.reduce((n,t)=>n+t.rows[k].hits,0))
 return `<section class="pf"><span class="pf-kicker">PROOFEED　/　验证记录</span><h1>需求改了，候选为什么跟着变？</h1>
 <div class="card pf-panel"><h3>多轮条件回归 · ${log.filter(x=>x.pass).length} / ${log.length} 轮</h3>
 <p>10 段自编对话，每段 3 轮。按任务、必选、偏好和禁用条件逐项对照。仅测本地规则，不含盲测和真人采购。</p>
 <p>${log.filter(x=>x.changed).length} 轮的候选集合与旧标注不同。新版按同一套餐核对，原始标注保留供复核。MaxKB 需区分版本与内网连通性，LevelField 模型不等于完整报价软件，行业热词优化不代表能自配热词表。</p>
 <details><summary>展开每轮输入与结果</summary>${log.map((x,i)=>`<p><b>${Math.floor(i/3)+1}.${i%3+1}　${esc(x.q)}</b><br>${esc(x.after)} · ${x.pass?'条件匹配':'条件有偏差'}${x.changed?' · 旧候选有差异':''}</p>`).join('')}</details></div>
 ${constraintAudit()}${offlineCases()}<div class="card pf-panel"><h3>推荐对照 · 前五条相关项</h3><p>4 个自编画像，按预设相关文章 ID 计数，基于 18 条目录内容。没有使用真实点击或留存。</p>
 <div class="scroll"><table class="d"><thead><tr><th>阅读方向</th><th>规则</th><th>向量</th><th>混合</th><th>重排</th></tr></thead><tbody>${rankings.map(x=>`<tr><td>${x.name}</td>${x.rows.map(a=>`<td>${a.hits}/5</td>`).join('')}</tr>`).join('')}<tr><th>合计</th>${scores.map(n=>`<td>${n}/20</td>`).join('')}</tr></tbody></table></div>
 <p class="src">BGE-small-zh-v1.5 离线生成 512 维向量。混合排序融合画像规则、语义相似性和内容多样性。重排对混合排序前八条使用 BGE-reranker-base 离线评分。该表不用个人收藏。</p>${button('pfEvalDownload','下载逐题结果')}</div>
 <div class="card pf-panel"><h3>历史双模型实验 · 旧版目录</h3><p>12 道模拟边界题中，千问与 DeepSeek 的候选名单均从直接推荐的 3/12 变为调用目录工具后的 12/12。规则与参考名单共用过滤逻辑。另有 12 条真实措辞，旧规则通过 10 条。</p>
 <p>两组结果仅供回顾。新版已增加加工工时分类和套餐核对，本页不将历史成绩算作新版成绩。</p>${lab?'<a href="/connect" target="_blank">本机双模型评测 ↗</a>':''}</div></section>`
}
ACT.pfEvalDownload=()=>dl('Proofeed-回归.json',JSON.stringify({ranking:R.evaluate(),turns:PF_TURNS.map(group=>{let s=plain();return group.map(([q,t,h,p,old])=>{s=P.stateFor(q,s).state;return {q,expected:{task:t,hard:h,soft:p,old},s,actual:P.decide(s).recommend.map(x=>x.id)}})})},null,2))

const trialQuestions=[
 ['知识库选型','找到一款能在内网部署的知识库。先要求对接飞书，随后取消该要求，改为必须免费。请写下一个候选、明确的版本与仍需确认的条件。'],
 ['会议工具选型','找到一款能配置热词的会议转写工具。先要求私有化，再把私有化降为偏好，增加免费硬要求。写下候选、适用版本和待确认条件。']
]
function pilot(){
 const t=state.pilot
 return `<details id="pf-pilot" class="card pf-panel" ${t?'open':''}><summary>真人试用记录　目录与选型台对照</summary><p>参与者自愿试用，使用模拟场景。交替安排两种方式，完成后回到评测页记录。记录只在当前浏览器，导出前请去除个人信息。</p>
 ${t?`<p><b>${t.arm} · ${trialQuestions[t.index][0]}</b></p><p>${trialQuestions[t.index][1]}</p>
 <div class="acts"><a href="#${t.arm==='选型台'?'picker':'apps'}">去完成任务 ↗</a>${button('pfFinish',t.seconds?'已结束计时 · '+t.seconds+' 秒':'停止计时')}</div>
 <form data-form="pilot"><textarea required class="t" name="answer" maxlength="500" placeholder="候选和版本、没满足的要求、需要改动的条件"></textarea><select class="t" name="outcome" aria-label="任务完成情况"><option>独立完成</option><option>协助后完成</option><option>未完成</option></select><div class="acts"><button class="btn sm pri">保存本次记录</button>${button('pfCancel','放弃本次')}</div></form>`:`<form data-form="pilotStart"><div class="pf-edit"><select class="t" name="caseIndex" aria-label="任务"><option value="0">知识库选型</option><option value="1">会议工具选型</option></select><select class="t" name="arm" aria-label="试用方式"><option>选型台</option><option>目录</option></select></div><button class="btn sm pri">开始本轮计时</button></form>`}
 <div class="acts">${button('pfSavePilot','导出记录 · '+S.get('pf-pilot',[]).length+' 条')}${S.get('pf-pilot',[]).length?button('pfDeletePilot','删除上条试用记录'):''}</div></details>`
}
FORMS.pilotStart=f=>{state.pilot={arm:f.arm.value,index:+f.caseIndex.value,start:Date.now()};render(true)}
ACT.pfFinish=t=>{const p=state.pilot;if(!p.seconds)p.seconds=Math.max(1,Math.round((Date.now()-p.start)/1000));t.textContent='已结束计时 · '+p.seconds+' 秒'}
ACT.pfCancel=()=>{state.pilot=null;render(true)}
ACT.pfDeletePilot=()=>{S.set('pf-pilot',S.get('pf-pilot',[]).slice(0,-1));render(true)}
ACT.pfSavePilot=()=>dl('Proofeed-真人试用记录.json',JSON.stringify(S.get('pf-pilot',[]),null,2))
FORMS.pilot=f=>{
 const t=state.pilot
 if(!t.seconds){toast('请先停止计时，排除记录答案的时间');return}
 if(!f.answer.value.trim())return
 S.set('pf-pilot',S.get('pf-pilot',[]).concat({arm:t.arm,task:trialQuestions[t.index],seconds:t.seconds,answer:f.answer.value.trim(),outcome:f.outcome.value}))
 state.pilot=null;render(true);toast('本轮已记录至本机')
}
function humanCheck(){
 return `<details class="card pf-panel"><summary>人工抽检　双模型互评记录</summary><p>导入本机实验室下载的 Proofeed 评测 JSON。审核者看到需求变化与模型提取的条件，导出后可将人工判断同模型意见比较。文件只在浏览器读取。</p>
 <input type="file" id="pf-import" aria-label="导入评测 JSON" accept=".json"><div id="pf-reviews"></div></details>`
}
document.addEventListener('change',async e=>{
 if(e.target.id!=='pf-import')return
 const f=e.target.files[0],target=$('#pf-reviews');state.reviews=[]
 try{
  if(!f||f.size>4e6)throw Error()
  const r=JSON.parse(await f.text()).result
  if(!r.judges?.length||!r.selection?.length)throw Error()
  state.reviews=r.judges.slice(0,32).map(j=>{
   const a=r.selection.find(x=>x.k===j.k);if(!a)throw Error()
   const stem=j.k.split('-')[0]
   return {id:j.k,dialog:r.selection.filter(x=>x.k.split('-')[0]===stem).map(x=>x.q),state:a.state,judge:j.pass,judgeReason:j.reason}
  })
  target.innerHTML=`<form data-form="humanCheck">${state.reviews.map((x,i)=>`<p>${i+1}　${esc(x.dialog.join(' → '))}</p><p>${esc(P.describe(P.normalize(x.state)))}</p><select class="t" name="m${i}" required aria-label="抽检结果 ${i+1}"><option value="">请选择</option><option>符合</option><option>不符合</option><option>证据不足</option></select>`).join('')}<button class="btn sm pri">导出人工与模型判断</button></form>`
 }catch{target.textContent='文件没有可用的交叉评审结果，请先完成本机评测。'}
})
FORMS.humanCheck=f=>dl('Proofeed-人工复核.json',JSON.stringify(state.reviews.map((x,i)=>({...x,human:f.elements['m'+i].value})),null,2))


VIEWS.about=()=>evalView()+pilot()+humanCheck()+oldabout()
return {ranked,reason,newsActions,needBanner,reviewCard,extra,state,agent:()=>({need:state.current,result:P.decide(state.current,st.cmp)})}
}

