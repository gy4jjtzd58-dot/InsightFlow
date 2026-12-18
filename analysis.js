
// Small, auditable concept lexicon for Mandarin product feedback.
const conceptSets=[
['文件处理','传不上 发不上 传不了 传不动 pdf 附件 上传 文档 文件 发送材料 表格 导入'],
['记忆与历史','没印象 健忘 记忆 上下文 忘记 记不住 忘了 前文 重新介绍 重复介绍 跨会话 记得 新对话'],
['记忆与历史','找回 旧对话 以前的聊天 历史 记录 之前的对话'],
['回答质量','瞎说 不靠谱 捏造 胡编 乱编 编造 瞎编 幻觉 事实错误 虚构 造假 假的 乱答 不真实'],
['速度与稳定性','卡住 卡死 卡顿 太慢 慢 响应 速度 首字 一直转 转圈 半天 等待 等很久 延迟 加载 转个不停 反应 快 迟缓'],
['速度与稳定性','闪退 崩溃 退出 崩了 强退 白屏'],
['语音交互','转写 语音 听不懂 口音 听写 录音 说话 识别声音 方言 麦克风 说的 音色 朗读'],
['账号与付费','扣钱 续费 扣款 会员 退款 付费 订阅 扣费 收费 充值 花钱 太贵'],
['账号与付费','登录 登陆 登不上 验证码 账号 账户'],
['界面体验','字号 字体 字太小 字太大 字的大小'],
['界面体验','暗色 夜间 深色 黑夜 护眼'],
['界面体验','界面 排版 布局 入口 按钮 页面 操作']
].map(([tag,s])=>[tag,s.split(' ')])
const concepts=t=>conceptSets.flatMap(([,a],i)=>a.some(s=>t.toLowerCase().includes(s))?[i]:[])
function grams(t){let s=t.toLowerCase().replace(/[，。？！\s、]/g,'');return new Set(s.length<2?[s]:Array.from({length:s.length-1},(_,i)=>s.slice(i,i+2)))}
function searchDocs(rows,q){
 const tokens=grams(q),wanted=concepts(q),tags=categories(q).filter(t=>q.includes(t)||!wanted.length)
 // Binary term frequency × IDF, sparse cosine. Two passes bound memory for large batches.
 let df=new Map()
 for(let x of rows)for(let w of grams(x.text.slice(0,1200)))df.set(w,(df.get(w)||0)+1)
 const weight=w=>(1+Math.log((rows.length+1)/(1+(df.get(w)||0))))**2
 const norm=ws=>Math.sqrt([...ws].reduce((s,w)=>s+weight(w),0))||1
 let queryNorm=norm(tokens),complaint=/失败|迟缓|太慢|不懂|不准|差评|负面|不满|报错|投诉|不了|不上|卡顿|崩溃|缺失|错误|不行/.test(q)
 return rows.map(x=>{
  let ws=grams(x.text.slice(0,1200)),both=[...tokens].filter(w=>ws.has(w)),cs=concepts(x.text)
  let exact=both.filter(w=>!['什么','有什','怎么','用户','如何','问题','反馈','不满','哪些','为什么','情况','建议','希望','可以','需要','想要','当前','主要','原因','是否','使用','投诉','最近','功能','关于','一下'].includes(w))
  let match=cs.filter(k=>wanted.includes(k)),theme=x.sem6?.points.some(p=>q.includes(p.topic)||q.includes(p.aspect))||(schemes5[0]&&q.includes(x.topic)&&x.topic!=="其他")||tags.includes(x.topic)||(q.includes('文件')&&x.topic==='文件处理')
  let cosine=exact.reduce((a,w)=>a+weight(w),0)/(queryNorm*norm(ws))
  let score=0.48*match.length+0.28*theme+cosine
  if(match.some(k=>conceptSets[k][0]===x.topic))score+=0.08
  if(score&&complaint&&x.mood==='负面')score+=0.22
  let why=[...match.map(k=>conceptSets[k][0]),...exact.slice(0,2)]
  return {x,score,why:[...new Set(why)].join(' · ')||'主题匹配'}
 }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score||a.x.id-b.x.id)
}
const mask=t=>String(t).replace(/[\w.+-]+@[\w.-]+\.\w+/g,'[邮箱]').replace(/(?:\+?86[- ]?)?1[3-9]\d{9}/g,'[手机]').replace(/(?:sk|app)-[a-zA-Z0-9_-]{10,}/g,'[密钥]')
let sessionKey='',lastTrace='',lastEvidence=[]
function investigate(rows,q,opts={}){
 rows=rows.filter(x=>!['无关','低信息'].includes(kind6(x)))

 let trace=['筛选范围 '+rows.length+' 条']
 let dim=opts.dimension||(/版本/.test(q)?'version':/产品|竞品/.test(q)?'product':'topic')
 let rate=/占比|比例|负面率|差评率|好评率|比率|百分比/.test(q)
 let mood=/正面|好评|表扬/.test(q)?'正面':/差评|投诉|负面|不满|抱怨|痛点|优先/.test(q)?'负面':''
 let subjects=concepts(q),broad=/总体|整体|概览|总结|主要|差评|负面|好评|正面|版本|产品|高频|最多|多少|优先|投诉|痛点|迭代|哪些问题|优化建议/.test(q)
 let topical=opts.topical??(subjects.length||categories(q).length||!broad)
 let ranked=topical?searchDocs(rows,opts.search||q):rows.map(x=>({x,why:'按分组抽样'}))
 if(topical)trace.push('TF-IDF + 概念扩展 '+ranked.length+' 条候选')
 if(dim==='topic'&&rows.some(x=>x.sem6)){
  let named=topics.filter(t=>q.includes(t)||tagsFor6(q).includes(t))
  ranked=ranked.flatMap(r=>{
   let x=r.x
   if(!x.sem6)return ['泛好评','泛差评','低信息','无关'].includes(kind6(x))?[]:[r]
   return [...new Set(x.sem6.points.map(p=>p.topic))].filter(t=>!named.length||named.includes(t)).map(t=>{
    let ps=x.sem6.points.filter(p=>p.topic===t),p=ps.find(p=>p.mood===mood)||ps.find(p=>p.mood==='负面')||ps[0]
    return {...r,x:{...x,topic:t,mood:p.mood,text:ps.filter(z=>z.mood===p.mood).map(z=>z.quote).join('；')}}
   })
  })
  trace.push('按评论和主题分别计数')
 }
 let base=ranked.map(r=>r.x),hits=ranked.filter(r=>!mood||r.x.mood===mood)
 if(mood)trace.push(mood+'反馈 '+hits.length+' 条')
 let by=dim==='version'?x=>(x.product||'未标产品')+' / '+(x.version||'未标版本'):x=>x[dim]||'未标注'
 let groups=new Map
 for(let x of base){let k=by(x);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x)}
 let target=mood||'负面',cnt=a=>a.filter(x=>x.mood===target).length
 let g=[...groups].map(([k,a])=>({k,n:a.length,m:cnt(a)})).sort((a,b)=>rate?b.m/b.n-a.m/a.n:b.m-a.m||b.n-a.n)
 let stats='当前筛选 '+rows.length+' 条，'+(topical?'检索候选 ':'统计样本 ')+base.length+' 条。'+(mood?'其中'+mood+' '+hits.length+' 条。':'')+'\n'+g.slice(0,10).map(({k,m,n})=>k+'　'+target+' '+m+' / '+n+' 条（'+pct(m,n)+'）').join('\n')
 if(g.length>10)stats+='\n仅展示前 10 组。'
 trace.push('按'+({topic:'主题',version:'产品和版本',product:'产品'})[dim]+'统计 '+g.length+' 组')
 let refs=[]
 if(topical)refs=hits.slice(0,8)
 else{
  let sorted=[...hits].sort((a,b)=>Number(b.x.mood===target)-Number(a.x.mood===target))
  for(let e of g.slice(0,8)){let hit=sorted.find(r=>by(r.x)===e.k);if(hit)refs.push(hit)}
  for(let r of sorted)if(refs.length<8&&!refs.includes(r))refs.push(r)
 }
 trace.push('选取 '+refs.length+' 条证据')
 let advice=''
 if(!refs.length)advice='没有找到符合条件的反馈。试试更具体的词，或放宽筛选。'
 else if(dim==='topic'&&target==='负面'&&g[0]?.m)advice='建议先核查「'+g[0].k+'」。'+(suggestions[originalTopics.indexOf(g[0].k)]||'请复核用户场景及关联证据。')
 if(g.some(e=>e.n<10))advice+='\n部分分组不足 10 条，仅用于发现线索。'
 let payload=JSON.stringify({source:refs.some(r=>source(r.x))?'公开评论摘要，按编号引用，不能逐字引用':'导入反馈',question:mask(q.slice(0,500)),stats:mask(stats.slice(0,2000)),evidence:refs.map(({x})=>[x.id,mask(x.text.slice(0,450))])})
 return {answer:stats+'\n\n'+advice,ids:refs.map(r=>r.x.id),refs,trace,payload}
}
async function generate(payload){
 let response
 try{
 response=await fetch((location.protocol==='file:'||location.hostname.endsWith('.github.io'))?'https://api.dify.ai/v1/workflows/run':'/workflow',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+sessionKey},body:JSON.stringify({inputs:{payload},response_mode:'blocking',user:'insightflow-local'}),credentials:'omit',redirect:'error',signal:AbortSignal.timeout(95000)})
 }catch(e){throw Error('连接失败或浏览器限制跨域。请用 Start.cmd 打开本地服务版，或复制证据到工作室。')}
 if(!response.ok)throw Error(({401:'密钥无效，请核对应用密钥。',403:'API 未开启或拒绝访问。',429:'当前限流或额度不足，请检查 Dify。'})[response.status]||'服务返回 '+response.status+'，请检查工作流日志。')
 let data=(await response.json()).data
 if(!data?.outputs?.result)throw Error('工作流未返回分析，请检查运行日志或模型额度。')
 return data.outputs.result
}
function connect(k){
 if(k&&!/^app-[a-zA-Z0-9_-]{8,}$/.test(k)){$('keyerr').textContent='请填写 app- 开头的 Dify 应用密钥';return}
 sessionKey=k;$('token').value='';$('settings').close();$('keyerr').textContent='';$('config').textContent=k?'Dify 已配置':'连接 Dify';$('cloud').checked=!!k
}
async function ask(){
 const rs=all.filter(x=>matches6(x)&&ready6(x))
 if(!rs.length){$('result').textContent='当前没有已确认的分析结果，请先完成 AI 分析。';return}
 let q=$('question').value.trim().slice(0,500),r=++rev
 $('result').textContent='';$('refs').innerHTML='';currentPayload='';$('trace').textContent='';lastEvidence=[]
 if(!q||!rs.length){$('result').textContent='请输入问题并确认筛选结果非空。';return}
 let a,cloud=$('cloud').checked
 if(cloud&&!sessionKey){$('settings').showModal();return}
 if(cloud&&$('agent').checked){
  $('go').disabled=true
  $('result').textContent='模型正在选择工具…'
  try{
   let raw=await generate(planningInput(rs,q))
   if(r!==rev)return
   a=executePlan(rs,q,parsePlan(raw,rs))
  }catch(e){
   if(r!==rev)return
   a=investigate(rs,q);a.trace.unshift('规划失败，回退本地 · '+e.message.slice(0,80));cloud=false
  }finally{$('go').disabled=false}
 }
 if(!a)a=investigate(rs,q)
 currentPayload=a.payload;lastTrace=a.trace.join(' → ');lastEvidence=a.refs.map(v=>v.x)
 $('trace').textContent=lastTrace
 $('refs').innerHTML=a.refs.map(({x,why})=>'<small>'+esc(why)+'</small>'+line(x)).join('')
 let local='本地统计 · '+q+'\n'+a.answer
 $('result').textContent=local
 if(!cloud||!a.ids.length)return
 if(!sessionKey){$('settings').showModal();return}
 $('go').disabled=true;$('result').textContent=local+'\n\n正在请求 Dify…'
 try{let res=await generate(currentPayload)
 let extra=[...res.matchAll(/\[#(\d+)\]/g)].some(m=>!a.ids.includes(+m[1]))||[...res.matchAll(/\d+(?:\.\d+)?[%％]/g)].some(m=>!currentPayload.includes(m[0].replace('％','%')))
 if(r===rev)$('result').textContent='Dify 分析 · '+q+'\n'+(extra?'⚠ 发现未在输入中匹配到的百分比或引用，请对照下方原文核查。\n':'')+res+'\n\n'+local}
 catch(e){if(r===rev)$('result').textContent=local+'\n\n云端分析未完成。'+e.message}
 finally{$('go').disabled=false}
}
function copyEvidence(){
 if(!currentPayload){$('result').textContent='请先点击开始分析。';return}
 $('evidence').value=currentPayload;$('transfer').showModal();$('evidence').select();document.execCommand('copy')
}
