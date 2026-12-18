(function(root,f){
 if(typeof module!=='undefined'&&module.exports)module.exports=f(require('./data'),require('./engine'),require('./vectors'),require('./cross'));else root.Research=f(root.DATA,root.Engine,root.PF_VEC,root.PF_CROSS)
})(this,function(D,E,V,C){
const cos=(x,y)=>x.reduce((n,v,i)=>n+v*y[i],0)/(Math.hypot(...x)*Math.hypot(...y)||1)
const profiles=[
 ['内网工具选型',{role:'it',ind:'soe',interests:['pick','comply']},['n01','n07','n09','n13','n14','n18']],
 ['工厂提效',{role:'biz',ind:'mfg',interests:['pick']},['n06','n07','n08','n09','n14']],
 ['创作者获客',{role:'creator',ind:'media',interests:['grow']},['n04','n11','n12','n16']],
 ['求职与科研',{role:'student',ind:'other',interests:['trend']},['n05','n15','n17']]
]
function rank(p,mode='hybrid',likes=[],dislikes=[],items=D.news){
 const hints=[p?.role,p?.ind,...(p?.interests||[])].filter(x=>V[x])
 const interest=likes.filter(x=>V[x]).slice(-4),avoid=dislikes.filter(x=>V[x]).slice(-5)
 const sem=id=>hints.reduce((n,k)=>n+cos(V[k],V[id]),0)/(hints.length||1)
 const related=(id,ids)=>Math.max(0,...ids.map(k=>cos(V[id],V[k])-.38))
 const rows=items.filter(n=>V[n.id]&&!avoid.includes(n.id)).map(n=>({n,id:n.id,base:E.newsScore(n,p,D.meta.today),vec:sem(n.id),feedback:related(n.id,interest)-related(n.id,avoid)}))
 const by=key=>[...rows].sort((a,b)=>b[key]-a[key]||b.n.date.localeCompare(a.n.date)),base=by('base'),vec=by('vec')
 if(mode==='base')return base
 if(mode==='vector')return vec
 if(!hints.length&&!interest.length&&!avoid.length)return base
 const out=[]
 for(const x of rows)x.w=1/(4+base.indexOf(x))+1/(4+vec.indexOf(x))+.24*x.feedback
 while(rows.length){
  for(const x of rows)x.score=x.w-.11*related(x.id,out.slice(0,5).map(z=>z.id))
  rows.sort((a,b)=>b.score-a.score)
  out.push(rows.shift())
 }
 if(mode==='rerank'&&C[p?.role])return out.slice(0,8).sort((a,b)=>C[p.role][b.id]-C[p.role][a.id]).concat(out.slice(8))
 return out
}
function duplicates(items=D.news){
 return items.flatMap((a,i)=>items.slice(i+1).map(b=>({a:a.id,b:b.id,score:cos(V[a.id],V[b.id])}))).filter(x=>x.score>=.8)
}
function evaluate(){
 return profiles.map(([name,p,labels])=>({name,labels,rows:['base','vector','hybrid','rerank'].map(type=>{
  const ids=rank(p,type).slice(0,5).map(r=>r.id);return {type,ids,hits:ids.filter(x=>labels.includes(x)).length}
 })}))
}
const split=t=>[...new Set(E.splitList(t).filter(x=>x.length<100))]
function diagnostic(items,profile,competitors=''){
 const terms=split(profile.company+','+(profile.aliases||'')),others=split(competitors).filter(x=>!terms.some(k=>k.toLowerCase()===x.toLowerCase()))
 const mentions=(s,alias)=>s.toLowerCase().includes(alias.toLowerCase())
 const rows=items.filter(x=>typeof x.answer==='string'&&x.answer.trim()).map(x=>{
  const text=x.answer.replaceAll('**',''),s=E.scoreAnswer(text,{...profile,aliases:terms.join(',')})
  const sources=[...new Set(text.match(/https?:\/\/[^\s，。；）)>\]]+/g)||[])],hits=others.filter(t=>mentions(text,t))
  return {...x,mentioned:s.mentioned,rank:s.rank,facts:s.factHits,total:s.facts.length,sources,hits}
 })
 return [...new Set(rows.map(x=>x.model))].map(model=>{
  const all=rows.filter(x=>x.model===model),r=all.filter(x=>x.index<4),m=r.filter(x=>x.mentioned).length,rank=r.filter(x=>x.rank)
  const rivals=others.map(name=>({name,hits:r.filter(x=>x.hits.includes(name)).length})),den=m+rivals.reduce((n,x)=>n+x.hits,0)
  return {model,rows:all,answers:all.length,mentions:m,recs:r.length,share:den?Math.round(m*100/den):null,rivals,ranked:rank.length,meanRank:rank.length?+(rank.reduce((n,x)=>n+x.rank,0)/rank.length).toFixed(2):null,coverage:all.some(x=>x.total)?Math.round(100*all.reduce((n,x)=>n+(x.mentioned?x.facts.length:0),0)/all.reduce((n,x)=>n+x.total,0)):null}
 })
}
function moneyCheck(text,ref){
 const list=String(text).normalize('NFKC').replace(/(\d),(?=\d{3}\b)/g,'$1')
 const values=Array.from(list.matchAll(/(?:[¥￥]\s*(\d+(?:\.\d+)?)\s*(万)?|(?:人民币\s*)?(\d+(?:\.\d+)?)\s*(万)?\s*元)/g),m=>Math.round(Number(m[1]||m[3])*(m[2]||m[4]?10000:1)*100)/100)
 if(!values.length||/美元|美金|日元|加元|港元|每年|每月|每人|维保|税|[~至—]|\d\s*-\s*\d/.test(list)||values.some(x=>!Number.isFinite(x))||new Set(values).size>1)return {status:'review',values,msg:'缺少单一、可比的人民币金额，请人工核实。'}
 if(values[0]!==ref)return {status:'conflict',values,msg:'数字冲突。原文金额 ¥'+values[0].toLocaleString('zh-CN')+'，参考价 ¥'+ref.toLocaleString('zh-CN')+'，需人工核实。'}
 return {status:'pass',values,msg:'数字一致。还需确认版本、有效期与购买条件。'}
}
return {rank,moneyCheck,canRerank:role=>Object.hasOwn(C,role),profiles,evaluate,cos,duplicates,diagnostic}
})
