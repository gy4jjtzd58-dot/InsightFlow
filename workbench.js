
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
function compareInit(){
 let opt=['<option value="">选择产品</option>',...group(all.filter(x=>x.product&&x.version),'product').map(([p])=>'<option>'+esc(p)+'</option>')]
 $('cmpProduct').innerHTML=opt.join('')
 $('cmpProduct').selectedIndex=opt.length>1?1:0
 versionsInit()
}
function versionsInit(){
 let p=$('cmpProduct').value
 let vs=[...new Set(all.filter(x=>x.product===p&&x.version).map(x=>x.version))].sort((a,b)=>a.localeCompare(b,'zh',{numeric:true}))
 $('before').innerHTML=options(vs,vs.at(-2));$('after').innerHTML=options(vs,vs.at(-1));compareVersions()
}
let changeReport=''
function compareVersions(){
 let p=$('cmpProduct').value,u=$('before').value,v=$('after').value
 let a=all.filter(x=>x.product===p&&x.version===u),b=all.filter(x=>x.product===p&&x.version===v)
 changeReport=''
 if(!p||!u||!v||u===v||!a.length||!b.length){$('change').textContent='请选择同一产品的两个不同版本。数据需包含产品和版本列。';return}
 let rate=l=>neg(l)/l.length,delta=z=>(z>0?'+':'')+(100*z).toFixed(1)+' 个百分点'
 let inc=rate(b)-rate(a)
 let data=topics.map(t=>{let aa=a.filter(x=>x.topic===t&&x.mood==='负面'),bb=b.filter(x=>x.topic===t&&x.mood==='负面');return {t,aa,bb,d:bb.length/b.length-aa.length/a.length}}).filter(x=>x.aa.length+x.bb.length).sort((x,y)=>y.d-x.d)
 let title=p+'　'+u+' → '+v+'　负面占比 '+pct(neg(a),a.length)+' → '+pct(neg(b),b.length)+'（'+delta(inc)+'）'
 let explain='每项贡献 = 该主题负面条数 ÷ 该版本全部评论数，再取新旧差。分项之和等于整体变化（显示值取整）。评论构成变化不能证明版本导致问题。'
 let warning=Math.min(a.length,b.length)<30?'样本较少，先复核原话。':''
 changeReport=[title,'样本 '+a.length+' → '+b.length,warning,explain,...data.map(x=>x.t+' '+x.aa.length+' → '+x.bb.length+'　'+delta(x.d))].join('\n')
 $('change').innerHTML='<div class="hint"><b>'+esc(title)+'</b><br>样本 '+a.length+' → '+b.length+' 条。'+warning+'</div><p class="sub">'+explain+'</p><div class="scroll"><table><tr><th>主题</th><th>原版负面</th><th>新版负面</th><th>变化贡献</th><th>新版原话</th></tr>'+data.map(({t,aa,bb,d})=>'<tr><td>'+t+'</td><td>'+aa.length+'</td><td>'+bb.length+'</td><td><span class="tag '+(d>0?'负面':d<0?'正面':'中性')+'">'+delta(d)+'</span></td><td>'+(bb.length?'<button class="link" onclick="drill('+topics.indexOf(t)+')">查看 '+bb.length+' 条 →</button>':'—')+'</td></tr>').join('')+'</table></div>'
}
function drill(i){
 let p=$('cmpProduct').value,v=$('after').value
 $('casebody').innerHTML='<h2>'+esc(p+' · '+v+' · '+topics[i])+'</h2>'+all.filter(x=>x.product===p&&x.version===v&&x.topic===topics[i]&&x.mood==='负面').map(x=>line(x)).join('')
 $('casebox').showModal()
}
function toast(msg){$('toast').textContent=msg;$('toast').hidden=false;setTimeout(()=>$('toast').hidden=true,3500)}
function saveWork(){
 storeDraft();let data={themes5:snapshot5(),rows:all,skip,name,drafts:projectDrafts,prefs4,arch4:isArchive(),period4:$('period').value}
 download('InsightFlow-project.json',JSON.stringify(data))
}
async function restore(file){
 try{
 let data=JSON.parse((await file.text()).replace(/^\uFEFF/,''))
 let allowed5=parseConfig5(data).labels
 if(!Array.isArray(data.rows)||!data.rows.length||data.rows.length>10000||!data.rows.every(x=>[x.text,x.product,x.version,x.day].every(t=>typeof t==='string'&&t.length<=3000)&&(!x.day||/^\d{4}-\d\d-\d\d$/.test(x.day))&&moods.includes(x.mood)&&allowed5.includes(x.topic)&&Number.isInteger(x.score)&&x.score>=0&&x.score<=5))throw Error()
 if(!data.drafts||typeof data.drafts!=="object"||Array.isArray(data.drafts)||!Object.values(data.drafts).every(s=>typeof s==="string"))data.drafts={};data.rows.forEach((x,i)=>x.id=i+1);data.skip=Number(data.skip)||0;init(data,String(data.name||file.name))
 }catch{ $('err').textContent='项目文件格式不正确。请使用本应用保存的 JSON。'}
}
function exportReport(){if(currentPage===6)return exportBoard();if(currentPage===5)return exportPRD();
 if(currentPage===4){download('检索评测.json',JSON.stringify({archive:{source:archive4.source,held:archive4.held,scores:archive4.scores,metrics:Object.fromEntries(Object.keys(methods4).map(k=>[k,metrics4(k)]))},legacy:evaluate(demoBase.rows),lsa:trialResults},null,2));return}
 if(currentPage===3){if(!changeReport)return toast('请选择两个版本');download('版本复盘.md','# 版本复盘\n\n'+changeReport);return}
 download('InsightFlow.md',report+($('result').textContent?'\n\n## 问答分析\n\n'+$('result').textContent+'\n\n'+lastTrace+'\n\n'+lastEvidence.map(x=>'#'+x.id+' '+x.text).join('\n\n'):''))
}
