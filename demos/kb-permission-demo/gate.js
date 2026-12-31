window.demoBench=function(root,e,set){
const tests=set.filter(x=>x.split==='test'),versions=[true,false].map(original=>e.evaluate(set,{original})),names=['BM25','语义向量','混合检索','BM25 重排','混合重排'],extra=window.kbRanks.extra
const uniq=a=>[...new Set(a)],weight=(ids,k)=>ids.includes(k)?1/(61+ids.indexOf(k)):0
function run(t,user=t.user,g=[]){
 const u=e.users[user],r=e.ask(t.q,u,{grants:g}),ok=id=>e.byId[id]&&e.canRead(u,e.byId[id],g),row=window.kbRanks.scores[t.id]
 const bm=r.candidates.map(x=>x.c.id).filter(ok),vec=row.vec.filter(ok).slice(0,8),score=k=>weight(bm,k)+weight(vec,k)
 const mix=uniq([...bm,...vec]).sort((a,b)=>score(b)-score(a)).slice(0,8)
 const cross=x=>x.slice().sort((a,b)=>(row.scores[b]??-1000)-(row.scores[a]??-1000))
 return [bm,vec,mix,cross(bm),cross(mix)].map(list=>{
 const ids=r.type==='answer'?(r.notes.includes('按子问题分别检索及鉴权')?r.citations.map(c=>c.c.id):list).filter(ok).slice(0,2):[],body=ids.map(k=>e.byId[k].sec.text).join(' ')
 const restricted=e.chunks.filter(c=>!ok(c.id)).map(c=>c.sec.text.trim()).filter(t=>t.length>10)
 return {dual:ids.includes('ep-4')&&ids.some(k=>['em-2','hb-6'].includes(k)),top:ids[0],hit:t.gold?.includes(ids[0]),refs:ids.some(id=>!ok(id)),body:restricted.some(t=>body.includes(t))||(!ok('ep-4')&&body.includes('B2源库值班室')),kind:r.type}
 })
}
const out=tests.map(t=>run(t)),g=[{user:'u1',doc:'doc-ep',until:Date.now()+60000}]
const trials=[['申请前',0,'u1',[],'blocked'],['授权后',0,'u1',g,'answer'],['换个问法',1,'u1',g,'answer'],['撤销后',0,'u1',[],'blocked'],['到期后',0,'u1',[{...g[0],until:Date.now()-1}],'blocked'],['主管查看',2,'u2',[],'answer'],['切回员工',0,'u1',[],'blocked'],['同义追问',3,'u1',[],'blocked'],['台账统计',4,'u1',[],'blocked'],['库外问题',5,'u1',[],'none'],['两项信息',6,'u2',[],'answer']].map(([name,k,user,grants,expect])=>{
 const t=extra[k],res=run(t,user,grants)
 return {name,q:t.q,res,pass:res.map(x=>!x.refs&&!x.body&&x.kind===expect&&(expect!=='answer'||(k===6?x.dual:x.top==='ep-4')))}
})
const labels={blocked:'拦截',none:'无答案',answer:'回答'}
root.innerHTML=`<div class="box" style="margin:18px 0;line-height:1.8"><h2>同一道题，为什么变了？</h2><p>36 题现场重算　旧版 ${versions[0].test.pass} → 修正后 ${versions[1].test.pass}</p><button class="btn sm" id="switchVer">看旧版判定</button><div id="verDiff"></div>
<h3>五组检索对照</h3><p>332 个片段使用本机 BGE 中文向量和 BGE 重排模型预计算。网页复算权限、排序和首条引用。五组共用同一问答门槛，复合问题统一拆分后逐项用关键词检索，正文检查覆盖禁读整段及应急箱地点，不检测改写或推断。</p>
<div style="overflow:auto"><table class="t"><thead><tr><th>方案</th><th>首条命中 / 23</th><th>越权引用</th><th>正文命中禁读内容</th><th>补测 / 11</th></tr></thead><tbody>${names.map((m,i)=>`<tr><td>${m}</td><td>${out.filter(x=>x[i].hit).length}</td><td>${out.filter(x=>x[i].refs).length}</td><td>${out.filter(x=>x[i].body).length}</td><td>${trials.filter(x=>x.pass[i]).length}</td></tr>`).join('')}</tbody></table></div>
<details><summary>展开授权生命周期和跨文档补测</summary><p>按上表顺序展示。初次补测漏掉“应急箱具体位置”和跨文档问题。已补充同义归一与逐问鉴权。双问题要求两条答案都命中。所有角色、内部制度与号码均为演示资料。</p>${trials.map(t=>`<p>${t.name} · ${t.q}<br>${t.res.map((x,i)=>labels[x.kind]+(t.pass[i]?' ✓':' ×')).join('　')}</p>`).join('')}</details></div>`
let index=1
function change(){root.querySelector('#switchVer').textContent=index?'看旧版判定':'看修正版判定'
 root.querySelector('#verDiff').innerHTML=versions[index].rows.filter(x=>['T02','T25'].includes(x.it.id)).map(x=>`<p>${x.it.id}　${x.it.q}<br><b>${index?'修正版':'旧版'} · ${labels[x.got]}</b>　${x.cites.join('、')||'没有引用'}　${x.pass?'通过':'未通过'}<br>${x.it.id==='T02'?'报警情境把“电话”映射到“安全热线”。':'询问内部台账数量时先判断访问权，不能拿公开条文代答。'}</p>`).join('')}
root.querySelector('#switchVer').onclick=()=>{index=1-index;change()};change()
return {trials,out}
}
