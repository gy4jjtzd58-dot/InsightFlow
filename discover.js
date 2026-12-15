// Local discovery uses a bounded, evenly spaced sample. Re-evaluate every rule on the entire batch.
function proposals5(rows,wide,limit){
 if(!rows.length)return []
 let size=Math.min(rows.length,400)
 let sample=Array.from({length:size},(_,i)=>rows[Math.floor(i*rows.length/size)])
 let known=Object.values(catalogs).flat().map(s=>{let [name,k]=s.split(':');return {name,keys:k.split(' ').map(x=>x.toLowerCase())}})
 let groups=clusters(sample,latent(sample),wide?.27:.57)
 let pool=new Map()
 for(let g of groups){
  let count=new Map()
  for(let x of g.items){
   let text=mask(x.text).toLowerCase().slice(0,420)
   let terms=new Set(text.match(/[a-z]{3,}/g)||[])
   for(let m of text.match(/[\u3400-\u9fff]+/g)||[])for(let word of grams(m))if(word.length===2)terms.add(word)
   for(let word of terms){
    if(/^(app|the|and|you|for|this|that|with|not|but|was|have|from|can|chatgpt|chat|gpt|are|when|will|they|just|use|get|out|how|very|can|all|has|want|been|like|would|does|only|after|really|what|there|could|about|your|which|had|手机|用户|希望|不能|问题|这个|没有|可以|一直|无法|使用|还是|不行|功能|不了|怎么|时候|出现|经常|反馈|更新|一个|自己|感觉|非常|现在|太多|时候|已经|需要|真的)$/.test(word))continue
    count.set(word,(count.get(word)||0)+1)
   }
  }
  let recurring=[...count].filter(x=>x[1]>=2).sort((a,b)=>b[1]-a[1]).map(x=>x[0])
  let groupText=g.items.map(x=>x.text.toLowerCase())
  let matches=known.map(o=>({...o,words:o.keys.filter(k=>groupText.some(t=>t.includes(k)))})).sort((a,b)=>b.words.length-a.words.length)[0]
  let label,keys
  if(g.intent>=0){
   let [fine,broad,rx]=intents[g.intent]
   label=wide&&broad!=='其他'?broad:fine
   keys=rx.source.split('|').filter(k=>!k.includes('*')&&groupText.some(t=>t.includes(k))).map(x=>x.toLowerCase())
   if(!keys.length)keys=recurring.slice(0,3)
  }else if(matches.words.length){
   label=matches.name;keys=matches.words
  }else{
   let top=recurring[0]||[...count.keys()][0]
   if(!top)continue
   label=top.slice(0,20);keys=recurring.length?recurring.slice(0,3):[top]
  }
  keys=keys.filter(w=>w.length<=32)
  if(!validName5(label)||!keys.length)continue
  if(!pool.has(label))pool.set(label,{name:label,base:[],keys:[],items:[]})
  let p=pool.get(label);p.keys=[...new Set([...p.keys,...keys])].slice(0,18);p.items.push(...g.items)
 }
 let used=new Set()
 return [...pool.values()].sort((a,b)=>b.items.length-a.items.length).filter(p=>{
  p.keys=p.keys.filter(x=>!used.has(x));p.keys.forEach(x=>used.add(x));return p.keys.length
 }).slice(0,limit||(wide?6:12))
}
function discover5(){
 let rows=hist5?archive4.data.map(([id,,s])=>({id,text:sourceText?.[id]||'',mood:guess('',s)})):all
 let candidates=proposals5(rows,$('gran').value==='wide',+$('numThemes').value)
 if(!candidates.length){$('themeMsg').textContent='缺少可用的文本特征，请添加反馈或手动定义主题。';return}
 draft5=candidates.map(({name,keys,base})=>({name,keys,base}))
 aiBatch5=candidates.slice(0,12).map((p,i)=>({id:i+1,words:p.keys.slice(0,5).map(mask),examples:p.items.slice(0,2).map(x=>mask(x.text).slice(0,90))}))
 drawRules5();$('rename5').disabled=false
 $('themeMsg').textContent='已在本地生成 '+draft5.length+' 个候选。检查关键词和样例，必要时合并相近的组。'
}
function prepareNames(){
 if(!sessionKey){$('themeMsg').textContent='请先取消，点击「连接 Dify」配置新版工作流，再重新发现。离线结果可直接使用。';return}
 sendBatch5=JSON.stringify({mode:'name_topics',question:'为每组反馈拟一个简短中文主题名，仅返回与输入顺序一致的字符串 JSON 数组。',groups:aiBatch5})
 $('send5').value=sendBatch5;$('consent5').hidden=false
}
function named5(raw,list,n){
 let str=String(raw).trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'')
 let names=JSON.parse(str)
 if(!Array.isArray(names)||names.length!==n)throw Error()
 return normalize5(list.map((x,i)=>({...x,name:i<n?names[i]:x.name})),false)
}
async function requestNames(){
 if(!sendBatch5||$('consent5').hidden||!sessionKey)return
 let token=++epoch5
 $('sendBtn5').disabled=true;$('themeMsg').textContent='正在生成候选主题名…'
 try{
  let raw=await generate(sendBatch5)
  if(token!==epoch5)return
  draft5=named5(raw,draft5,aiBatch5.length)
  drawRules5();$('themeMsg').textContent='已更新候选名称。关键词保持不变，应用前请核对。'
 }catch(e){
  if(token===epoch5)$('themeMsg').textContent='命名失败，已保留本地草稿。'+(/连接|服务|密钥|工作流|限流/.test(e.message)?e.message:'请核对 Dify 是否使用支持 name_topics 的新版工作流，或手动改名。')
 }finally{if(token===epoch5)$('sendBtn5').disabled=false}
}
function importRules5(f){
 if(!f)return
 let id=++epoch5
 if(f.size>100000)return $('themeMsg').textContent='模板文件过大'
 f.text().then(s=>{
  if(id!==epoch5)return
  let data=JSON.parse(s.replace(/^\uFEFF/,''))
  if(data.kind!=='InsightFlow-themes'||data.history!==hist5)throw Error()
  draft5=normalize5(data.rules,hist5);drawRules5()
 }).catch(()=>{if(id===epoch5)$('themeMsg').textContent='模板格式不正确，或与当前数据源不匹配。'})
}
function exportRules5(){
 let p=preview5()
 if(p)download('InsightFlow-themes.json',JSON.stringify({kind:'InsightFlow-themes',history:hist5,rules:p.rules},null,2))
}
