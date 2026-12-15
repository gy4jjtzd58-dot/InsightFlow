
// The model chooses a constrained, read-only tool. The browser owns all data operations.
function planningInput(rows,q){
 const names=k=>group(rows,k).slice(0,16).map(([s])=>mask(s.slice(0,80)))
 return JSON.stringify({mode:'plan',question:mask(q.slice(0,500)),products:names('product'),versions:names('version')})
}
function parsePlan(raw,rows){
 const plan=JSON.parse(raw.trim().replace(/^```(?:json)?/i,'').replace(/```$/,'').trim())
 if(!['product','version','topic','search'].includes(plan.tool))throw Error('工具名不在允许范围内')
 const scope=k=>typeof plan[k]==='string'&&plan[k]&&rows.some(x=>x[k]===plan[k])?plan[k]:''
 return {tool:plan.tool,keyword:typeof plan.keyword==='string'?plan.keyword.trim().slice(0,35):'',product:scope('product'),version:scope('version'),mood:['正面','负面'].includes(plan.mood)?plan.mood:''}
}
function executePlan(rows,q,p){
 let proposed=p.tool,requested=concepts(q),t=categories(q)
 p={...p}
 if(p.product&&!q.includes(p.product))p.product=''
 if(p.version&&!q.includes(p.version))p.version=''
 if(/版本/.test(q))p.tool='version'
 else if(/竞品|按产品|产品对比/.test(q))p.tool='product'
 else if(requested.length||t.length)p.tool='search'
 else if(['version','product'].includes(p.tool)&&!/比较|对比|差异|哪个|相比|不同|变化/.test(q))p.tool='topic'
 if(/负面|差评|不满|投诉|抱怨/.test(q))p.mood='负面'
 else if(/正面|好评|表扬/.test(q))p.mood='正面'
 if(requested.length||t.length)p.keyword=q
 if(p.tool!=='search'&&!(requested.length||t.length)&&!q.includes(p.keyword))p.keyword=''
 let active=rows.filter(x=>(!p.product||x.product===p.product)&&(!p.version||x.version===p.version))
 const action={product:'产品对比',version:'版本对比',topic:'主题汇总',search:'原话检索'}[p.tool]
 let title=(proposed===p.tool?'模型选择':'模型提议 '+proposed+'，按问题校正为')+action+(p.product?' · '+p.product:'')+(p.version?' · '+p.version:'')
 let mode={product:'按产品比较占比',version:'按版本比较占比',topic:'按主题总结',search:''}[p.tool]
 let key=p.keyword||(p.tool==='search'?q:'')
 let query=[key,mode,p.mood].join(' ').trim()
 let a=investigate(active,query,{dimension:p.tool==='search'?'topic':p.tool,topical:!!key,search:key})
 if(!a.ids.length&&key&&active.length){
   let retry=investigate(active,q)
   if(retry.ids.length){a=retry;title+=' → 原词未命中，按原问题重查'}
 }
 a.trace.unshift(title+(key?' · '+key:''))
 const payload=JSON.parse(a.payload)
 payload.question=mask(q.slice(0,500))
 payload.stats=mask(a.trace[0])+'\n'+payload.stats
 a.payload=JSON.stringify(payload)
 return a
}
