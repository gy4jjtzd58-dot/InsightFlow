
const tests=[
 ['发不上去',[1,11,13,24]],['文档解析',[18]],['健忘',[9,17]],['找回旧对话',[4,16]],['瞎编引用',[21]],['乱答事实',[26]],['方言听不懂',[29]],['反应迟缓',[30]],['字号调整',[28]],['暗色模式',[19]],['账户登不上',[5]],['附件超过十兆',[23]],['退款',[]],['蓝牙耳机断连',[]],['地图导航',[]],['闪退',[]]
]
function baseline(rows,q){
 let tags=categories(q),words=[...grams(q)]
 return rows.filter(x=>!tags.length||tags.includes(x.topic)||categories(x.text).some(t=>tags.includes(t))).map(x=>[x.id,words.filter(w=>x.text.toLowerCase().includes(w)).length+2*tags.includes(x.topic)]).filter(a=>a[1]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(a=>a[0])
}
function evaluate(rows){
 return tests.map(([q,want])=>{
  let prev=baseline(rows,q),now=searchDocs(rows,q).slice(0,3).map(r=>r.x.id),ok=l=>want.length?l.some(i=>want.includes(i)):!l.length
  return {q,want,prev,now,oldOk:ok(prev),newOk:ok(now)}
 })
}
function evaluation(){
 let e=evaluate(demoBase.rows),a=e.filter(x=>x.want.length),b=e.filter(x=>!x.want.length)
 let cells=(d,k)=>d.filter(x=>x[k]).length+' / '+d.length
 $('evalview').innerHTML='<h2>1.0 与 2.0 检索回归测试</h2><p class="sub">此处仅测旧版检索。固定使用 32 条模拟评论和 16 道手写题，不读取导入数据。题目与词表同时设计，只用于功能回归，不能代表线上准确率。</p><div class="cards">'+[['1.0 · 前三命中',cells(a,'oldOk')],['2.0 · 前三命中',cells(a,'newOk')],['1.0 · 正确无结果',cells(b,'oldOk')],['2.0 · 正确无结果',cells(b,'newOk')]].map(([k,v])=>'<article><small>'+k+'</small><strong>'+v+'</strong></article>').join('')+'</div><p>有答案的问题只要前三条命中任意目标编号即通过。无答案的问题应返回空列表。点击题目可检查原话。</p><div class="scroll"><table><tr><th>测试问题</th><th>目标编号</th><th>1.0 前三</th><th>2.0 前三</th><th>2.0 判定</th></tr>'+e.map(({q,want,prev,now,newOk},i)=>'<tr><td><button class="link" onclick="testDetail('+i+')">'+q+'</button></td><td>'+(want.join(', ')||'空')+'</td><td>'+(prev.join(', ')||'空')+'</td><td>'+(now.join(', ')||'空')+'</td><td><span class="tag '+(newOk?'正面':'负面')+'">'+(newOk?'通过':'待改进')+'</span></td></tr>').join('')+'</table></div>'
}
function testDetail(i){
 let r=evaluate(demoBase.rows)[i]
 $('casebody').innerHTML='<h2>'+r.q+'</h2>'+[...new Set([...r.now,...r.want,...r.prev])].map(id=>line(demoBase.rows[id-1])).join('')+(!r.now.length?'新版无结果':'')
 $('casebox').showModal()
}
function toast(msg){$('toast').textContent=msg;$('toast').hidden=false;setTimeout(()=>$('toast').hidden=true,3500)}
function saveWork(){
 storeDraft();let data={map64:[...mapping64],catalog6,usage6,meter62,found62,themes5:snapshot5(),rows:all,skip,name,drafts:projectDrafts,prefs4,arch4:isArchive(),period4:$('period').value}
 download('InsightFlow-project.json',JSON.stringify(data))
}
async function restore(file){
 try{
 let data=JSON.parse((await file.text()).replace(/^\uFEFF/,''))
 let allowed5=parseConfig5(data).labels
 if(!Array.isArray(data.rows)||!data.rows.length||data.rows.length>10000||!data.rows.every(x=>[x.text,x.product,x.version,x.day].every(t=>typeof t==='string'&&t.length<=3000)&&(!x.day||/^\d{4}-\d\d-\d\d$/.test(x.day))&&(x.mood==='待分析'||moods.includes(x.mood))&&allowed5.includes(x.topic)&&Number.isInteger(x.score)&&x.score>=0&&x.score<=5))throw Error()
 if(!data.drafts||typeof data.drafts!=="object"||Array.isArray(data.drafts)||!Object.values(data.drafts).every(s=>typeof s==="string"))data.drafts={};data.rows.forEach((x,i)=>x.id=i+1);data.skip=Number(data.skip)||0;init(data,String(data.name||file.name))
 }catch{ $('err').textContent='项目文件格式不正确。请使用本应用保存的 JSON。'}
}
function exportReport(){if(currentPage===6)return exportBoard();if(currentPage===5)return exportPRD();
 download('InsightFlow.md',report+($('result').textContent?'\n\n## 问答分析\n\n'+$('result').textContent+'\n\n'+lastTrace+'\n\n'+lastEvidence.map(x=>'#'+x.id+' '+x.text).join('\n\n'):''))
}
