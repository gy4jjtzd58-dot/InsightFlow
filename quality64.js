// Equivalence is limited to label vocabulary. Never infer an opinion from comment keywords.
const aliases64=[
 ['数学准确性','数学正确性'],['图片真实感','图片真实性'],['付费模式','收费方式'],
 ['视频完整性','视频制作完整性'],['按住说话','按住说话功能'],['指令遵循','遵从指令','指令遵守'],
 ['智能水平','智能程度'],['错别字','错字'],['计算错误','算术错误'],['答案正确性','答题正确性'],
 ['上下文记忆','上下文记忆能力'],['语音识别','语音识别能力'],['回答冗长','冗长','啰嗦'],
 ['反复纠错无效','纠错无效'],['前后一致性','表述一致性','前后不一致']
]
function aspect64(s){
 let a=s.trim().normalize('NFKC').replace(/\s+/g,' ')
 return aliases64.find(g=>g.includes(a))?.[0]||a
}
function equivalent64(a,b){
 if(!a||!b||a.type!==b.type||a.mood!==b.mood)return false
 const sig=v=>v.points.map(p=>JSON.stringify([p.topic,aspect64(p.aspect),p.intent,p.mood,p.quote.trim()])).sort()
 return JSON.stringify(sig(a))===JSON.stringify(sig(b))
}
function agreement64(x){
 let a=x.pending6,b=a?.second
 if(!x.fixed5&&a?.reason==='两轮分歧'&&b&&b.confidence>=.8&&a.confidence>=.8&&equivalent64(a,b)){
  x.match64=clone5(a);apply6(x,b,'模型')
 }
}
let mapping64=new Map()
function view64(p){
 let original=aspect64(p.aspect)
 return {...p,topic:mapping64.get(p.topic)||p.topic,aspect:original}
}
function mappingInit64(data){
 mapping64=new Map()
 for(const pair of Array.isArray(data.map64)?data.map64:[]){
  if(!Array.isArray(pair))continue
  let [a,b]=pair
  if(a!==b&&topics.slice(0,-1).includes(a)&&topics.slice(0,-1).includes(b)&&!mapping64.has(b)&&![...mapping64.values()].includes(a))mapping64.set(a,b)
 }
}
function audit64(){
 $('casebody').innerHTML='<h2>豆包补判记录</h2><p>原始项目共 1,941 条，已应用 1,730 条，待复核 173 条，失败 38 条。</p><p>原失败项中，17 条整体情绪矛盾，11 条观点字段无效，5 条顶层字段无效，3 条证据不连续，2 条编号缺失或重复。AI 重新阅读原文后补判 26 条，另有 12 条需复核。未重跑供应商 API。</p><p>原队列中 7 条仅有同义标签差异，两轮自评均至少 80%，证据及其余判断一致。补判后已应用 1,763 条，待复核 178 条。不是人工准确率。</p>'+['AI 补判','同义复核','待复核'].map(t=>'<button onclick="inspect64(this.textContent)">'+t+'</button>').join(' ')
 $('casebox').showModal()
}
function inspect64(t){
 $('casebox').close();reset();$('kind6').value=t;refresh();page(1)
}
function manage64(){
 let names=topics.slice(0,-1).filter(t=>!mapping64.has(t))
 $('from64').innerHTML=options(names.filter(t=>![...mapping64.values()].includes(t)))
 $('into64').innerHTML=options(names,names[1])
 $('mapped64').textContent=[...mapping64].map(([a,b])=>a+' → '+b).join('，')||'暂无合并'
 preview64()
}
function preview64(){
 let a=$('from64').value,b=$('into64').value
 const ids=t=>new Set(all.filter(x=>points6(x).some(p=>p.topic===t&&action6(p))).map(x=>x.id))
 let x=ids(a),y=ids(b),n=new Set([...x,...y]).size
 $('preview64').textContent=a===b||!a?'请选择两个不同主题。':'全项目需求证据（未扣除手动排除项） '+x.size+' + '+y.size+' 条，重叠 '+(x.size+y.size-n)+' 条，合并后 '+n+' 条。'
}
function merge64(reset=false){
 let a=$('from64').value,b=$('into64').value
 if(!reset&&(!a||!b||a===b||mapping64.has(b)||[...mapping64.values()].includes(a)))return
 if(reset)mapping64.clear();else mapping64.set(a,b)
 $('topic').innerHTML='<option value="">全部主题</option>'+options(topics.filter(t=>!mapping64.has(t)))
 refresh();manage64()
}
function scope64(p){
 const days={'账号与付费':5,'界面体验':2,'准确性与幻觉':8,'回答质量':6,'教育辅导':5,'语音交互':6,'图像生成':8,'指令理解':6,'视频创作':8,'内容安全':6,'记忆与历史':8,'情绪与语气':4,'智能体与角色':5,'更新与回归':4,'文件处理':4,'速度与稳定性':5}
 return [p.impact||({'故障反馈':4,'体验抱怨':3,'功能建议':2}[p.intent]||2),p.days||(Object.hasOwn(days,p.topic)?days[p.topic]:3)]
}
function assess64(label,use){
 const pool=new Map(),aspects=new Map()
 for(let x of use.filter(x=>x.bad)){
  const ps=focusPoints6(x).filter(p=>p.topic===label&&action6(p))
  if(!ps.length)continue
  for(let p of ps){
   if(!aspects.has(p.aspect))aspects.set(p.aspect,new Set())
   aspects.get(p.aspect).add(x.id)
  }
  const key=ps.map(p=>p.quote.replace(/[\s\p{P}]/gu,'').toLowerCase()).sort().join('|')
  if(!key||pool.has(key))continue
  pool.set(key,{ps,x})
 }
 const entries=[...pool.values()],n=entries.length
 const frac=f=>n?entries.filter(f).length/n:0
 const concrete=frac(({ps})=>ps.some(p=>p.quote.replace(/\s/g,'').length>=10))
 const verified=frac(({x})=>x.sem6.source==='人工'||x.match64||x.pro64)
 const repeats=new Map()
 for(let {ps} of entries)for(let k of new Set(ps.map(p=>JSON.stringify([p.aspect,p.intent]))))repeats.set(k,(repeats.get(k)||0)+1)
 const repeated=frac(({ps})=>ps.some(p=>repeats.get(JSON.stringify([p.aspect,p.intent]))>1))
 const support=Math.min(1,n/8)
 const trust=n?Math.round((.30*support+.30*concrete+.25*repeated+.15*verified)*100):0
 const median=a=>a.sort((a,b)=>a-b)[Math.floor(a.length/2)]
 const estimate=k=>median(entries.map(({ps})=>Math.max(...ps.map(p=>scope64(p)[k]))))
 const impact=estimate(0)||1,days=estimate(1)||3
 const model=entries.filter(({ps})=>ps.every(p=>p.impact&&p.days)).length
 const top=[...aspects].sort((a,b)=>b[1].size-a[1].size).slice(0,4).map(([t,v])=>t+' '+v.size+' 条').join('、')
 const explain='去重证据 '+n+' 条（8 条封顶，权重 30%），引文至少 10 字占 '+pct(concrete,1)+'（30%），同一子主题与意图有不同引文支持占 '+pct(repeated,1)+'（25%），人工确认或两轮一致占 '+pct(verified,1)+'（15%）。模型同时给出严重度和人日的证据 '+model+' 条，其余缺失值按意图与主题基准估计。每条取最高值，再取上中位数。'
 return {impact,trust,days,explain,top}
}
function why64(g){
 return (g.top?'常见问题 · '+g.top+'。':'')+g.explain+' 自动建议 '+g.auto.join(' / ')+'（严重度、证据分、人日）。'+(prefs4[g.key]?'当前包含人工设置。':'')
}
function details64(j){
 let g=board.ranks.find(r=>r.j===j)
 $('casebody').innerHTML='<h2>'+esc(g.label)+' · 评分依据</h2><p>'+esc(why64(g))+'</p><p>得分 '+g.n+' × '+g.impact+' × '+g.trust+'% ÷ '+g.days+' = '+g.score.toFixed(2)+'</p><p>证据分反映样本支持程度，不是需求正确的概率。人日按单个代表性改动估算，需研发确认。</p>'
 $('casebox').showModal()
}
