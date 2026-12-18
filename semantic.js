// Import mapping is shared by the interactive preview and automatic imports.
const tagsFor6=q=>[...categories(q),...concepts(q).map(i=>conceptSets[i][0])]
const fields6=['评论内容','评分','日期','版本','产品']
const aliases6=['评论 评论内容 内容 用户评论 反馈 反馈内容 评价 评价内容 text content review comment feedback','评分 评级 星级 分数 score rating stars','时间 日期 评论时间 发表时间 发布时间 date time','版本 版本号 应用版本 version','产品 应用 应用名称 product app']
function headers6(a,row){
 let best={row:0,cols:aliases6.map(()=>-1),score:-1}
 a.slice(0,20).forEach((r,i)=>{
  if(row!=null&&row!==i)return
  let cols=aliases6.map(names=>r.findIndex(h=>names.split(' ').includes(String(h??'').toLowerCase().trim())))
  let score=(cols[0]>=0?10:0)+cols.filter(k=>k>=0).length
  if(score>best.score)best={row:i,cols,score}
 })
 return best
}
let sheet6,filename6,parsed6
function preview6(a,n){
 sheet6=a;filename6=n
 $('row6').innerHTML=options(a.slice(0,20).map((_,i)=>String(i+1)),String(headers6(a).row+1))
 map6Fields();$('map6').showModal()
}
function map6Fields(){
 const i=+$('row6').value-1,h=sheet6[i]||[],{cols}=headers6(sheet6,i)
 $('fields6').innerHTML=fields6.map((t,j)=>'<label>'+t+' <select id="col6'+j+'" onchange="check6()"><option value="-1">忽略</option>'+Array.from(h,(v,k)=>'<option value="'+k+'" '+(cols[j]===k?'selected':'')+'>'+(k+1)+' · '+esc(v||'空列')+'</option>').join('')+'</select></label>').join('')
 check6()
}
function check6(){
 parsed6=null;$('samples6').innerHTML=''
 try{
  let cols=fields6.map((_,i)=>+$('col6'+i).value),used=cols.filter(k=>k>=0)
  if(new Set(used).size!==used.length)throw Error('请勿重复选择同一列')
  let d=table(sheet6.slice(+$('row6').value-1),cols)
  $('quality6').textContent='保留 '+d.rows.length+' 条 · 重复 '+d.skip+' · 空白 '+d.blank+' · 截断 '+d.truncated+' · 异常评分 '+d.invalid+' · 有日期 '+d.rows.filter(x=>x.day).length+' · 有星级 '+d.rows.filter(x=>x.score).length+'。按正文、产品、版本、日期原值去重。'
  $('samples6').innerHTML='<table><tr><th>评论</th><th>评分</th><th>日期</th><th>产品</th><th>版本</th></tr>'+d.rows.slice(0,5).map(x=>'<tr>'+[x.text.slice(0,95),x.score||'—',x.day,x.product,x.version].map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</table>'
  parsed6=d
 }catch(e){$('quality6').textContent=e.message}
 $('import6').disabled=!parsed6
}
function commit6(){
 if(!parsed6)return
 $('map6').close();init(parsed6,filename6);sheet6=parsed6=null;page(0);return open6(true)
}
const types6=['具体反馈','泛好评','泛差评','无关','低信息','主题缺口']
const intents6=['功能建议','故障反馈','体验抱怨','功能认可','使用咨询','体验描述']
let catalog6=[],usage6=0,undoList6=[],editing6
function init6(d){
 mappingInit64(d)
 catalog6=Array.isArray(d.catalog6)?d.catalog6.filter(r=>topics.includes(r?.name)&&typeof r.definition==='string'&&r.definition.length<=160).map(({name,definition})=>({name,definition})):[]
 usage6=Number.isSafeInteger(d.usage6)?d.usage6:0
 undoList6=[];stop6=true;runId6++
 for(let x of all){
  if(!x.sem6){x.topic='其他';x.mood='待分析';x.fixed5=false}
  if(x.sem6&&!['模型','人工'].includes(x.sem6.source))throw Error('标注来源无效')
  if(x.sem6){let a=validate6(x,x.sem6,true);if(a.mood!==x.mood||(a.points[0]?.topic||'其他')!==x.topic)throw Error('标注与主主题不符');x.sem6={...a,source:x.sem6.source==='人工'?'人工':'模型'}}
  if(x.match64){let a=x.match64;x.match64={...validate6(x,a),second:validate6(x,a.second)}}
  if(x.pending6){let p=x.pending6;x.pending6={...validate6(x,p),reason:String(p.reason||''),second:p.second?validate6(x,p.second):null}}
  agreement64(x)
  if(x.cache6)try{x.cache6=validate6(x,x.cache6)}catch{delete x.cache6}
 }
 $('kind6').innerHTML='<option value="">全部类型</option>'+options(['已确认','AI 补判','同义复核','待复核','待应用','待分析','待二轮','失败',...types6])
 $('intent6').innerHTML='<option value="">全部意图</option>'+options(intents6)
 meter62={input:0,output:0,flash:0,pro:0,unreported:0}
 for(let k in meter62)if(Number.isSafeInteger(d.meter62?.[k]))meter62[k]=d.meter62[k]
 found62=d.found62===true;notice62=usage6?bill62():'';$('status6').textContent=''
}
function ready6(x){return !!x.sem6&&!x.pending6&&!x.fail6&&!x.cache6}
function kind6(x){
 if(x.pending6)return x.pending6.reason?'待复核':'待应用'
 if(x.fail6)return '失败'
 if(x.cache6)return '待二轮'
 return x.sem6?.type||'待分析'
}
function points6(x){return ready6(x)?x.sem6.points.map(view64):[]}
function has6(x,t,m){return points6(x).some(p=>p.topic===t&&(!m||p.mood===m))}
function focusPoints6(x){
 let t=$('topic').value,i=$('intent6').value,m=$('mood').value
 return points6(x).filter(p=>(!t||t===p.topic)&&(!i||i===p.intent)&&(!(i||t)||!m||m==='混合'||m===p.mood))
}
const action6=p=>p.mood==='负面'||p.intent==='功能建议'
function actions6(x){
 if(x.pending6||x.fail6||x.cache6)return []
 return focusPoints6(x).filter(p=>action6(p)&&!prefs4['a'+topics.indexOf(p.topic)+'-'+x.id])
}
function pool6(rows){return rows.filter(x=>actions6(x).length)}
function sets6(rows){
 return topics.slice(0,-1).filter(t=>!$('topic').value||$('topic').value===t).map(t=>{
  let items=[]
  for(let x of rows){
   const pts=actions6(x).filter(p=>p.topic===t)
   if(!pts.length)continue
   let mood=pts.some(p=>p.mood==='负面')?'负面':'中性'
   items.push({...x,topic:t,focus6:t,mood,text:pts.map(p=>(p.aspect||t)+' · '+p.intent+'「'+p.quote+'」').join('；')})
  }
  return {title:t,items,n:neg(items),intent:-1}
 }).filter(g=>g.items.length).sort((a,b)=>b.items.length-a.items.length)
}
function matches6(x){
 let type=$('kind6').value,t=$('topic').value,m=$('mood').value,intent=$('intent6').value
 if(type&&(type==='已确认'?!ready6(x):type==='AI 补判'?!x.recovery64:type==='同义复核'?!x.match64:kind6(x)!==type))return false
 if((t||m||intent)&&!ready6(x))return false
 if(!['product','version'].every(k=>!$(k).value||$(k).value===(x[k]||'未标注'))||!x.text.toLowerCase().includes($('search').value.trim().toLowerCase()))return false
 let ps=points6(x)
 if(t==='其他'&&ps.length)return false
 if(intent||t&&t!=='其他')return ps.some(p=>(!t||p.topic===t)&&(!intent||p.intent===intent)&&(!m||m==='混合'&&x.mood===m||p.mood===m))
 return !m||m===x.mood
}
function groups6(rows,m){
 const map=new Map()
 for(let x of rows)for(let t of new Set(focusPoints6(x).filter(p=>!m||p.mood===m).map(p=>p.topic))){
  if(!map.has(t))map.set(t,[])
  map.get(t).push(x)
 }
 return [...map].sort((a,b)=>b[1].length-a[1].length)
}
function summary6(){
 const count=f=>rs.filter(f).length
 $('summary6').innerHTML=(all[0]?.demo63?'<button onclick="audit64()">查看补判与复核变化</button>':'')+'<strong>'+esc(notice62)+'</strong>工作区 '+all.length+' 条 · 已标注 '+count(ready6)+' / '+rs.length+' 条筛选结果 · 仅统计已确认项 '+['待分析','待应用','待复核','失败',...types6].map(k=>'<button onclick="$(\'kind6\').value=\''+k+'\';refresh();page(1)">'+k+' '+count(x=>k==='待复核'?x.pending6?.reason:kind6(x)===k)+'</button>').join('')
}
function markup6(x,edit){
 if(!x.pending6&&!x.sem6)return '<div class="note6">'+esc(x.fail6?'失败 · '+x.fail6:kind6(x))+'</div>'
 let a=x.pending6||x.sem6
 let label=x.pending6?(x.pending6.reason?'待复核 · '+x.pending6.reason:'待应用'):x.fail6?'失败 · '+x.fail6:x.sem6?.source||'待分析'
 return '<div class="note6">'+esc(label)+(x.recovery64?' · AI 补判（原失败项）':x.match64?' · 同义复核通过':'')+' · '+esc(a?.type||kind6(x))+(a&&!x.recovery64&&a.source!=='人工'?' · 模型自评 '+Math.round(a.confidence*100)+'%':'')+esc((a?.points||[]).map(p=>'\n'+p.topic+' / '+p.aspect+' · '+p.mood+' · '+p.intent+'　「'+p.quote+'」').join(''))+'</div>'+(edit?'<button class="link" onclick="edit6('+x.id+')">核对观点</button> ':'')
}
function edit6(id){
 const x=editing6=all[id-1],a=x.pending6||x.sem6
 if(!a){editing6=null;return}
 $('raw6').textContent='#'+id+' · '+(x.score?x.score+' 星':'无评分')+' '+x.text
 $('why6').textContent=(x.recovery64?'原失败原因 · '+x.recovery64+'。':'')+(x.match64?.second?.points&&Array.isArray(x.match64.points)?'原两轮二级主题 · '+[x.match64,x.match64.second].map(a=>a.points.map(p=>p.aspect).join('、')).join(' / '):'')+(x.pending6?.reason||'')+(a?.second?'\n第二轮 '+a.second.type+' · '+a.second.mood+' '+a.second.points.map(p=>[p.topic,p.aspect,p.mood,p.intent,p.quote].join(' / ')).join('；'):'')
 $('warn6').textContent=''
 $('type6').innerHTML=options(types6,a?.type||kind6(x))
 $('sent6').innerHTML=options(moods,a?.mood||x.mood)
 $('points6').innerHTML='';(a?.points||points6(x)).forEach(point6);toggle6();$('edit6').showModal()
}
function toggle6(){
 let specific=$('type6').value==='具体反馈'
 $('plus6').hidden=$('points6').hidden=!specific;$('sent6').hidden=specific
 if(specific&&!$('points6').children.length)point6()
}
function point6(p={}){
 let el=document.createElement('div');el.className='point6'
 el.innerHTML='<div class="row"><select>'+options(topics.slice(0,-1),p.topic)+'</select><input placeholder="二级主题" maxlength="40" value="'+esc(p.aspect||p.topic||'')+'"><select>'+options(moods.slice(0,3),p.mood)+'</select><select>'+options(intents6,p.intent||'体验描述')+'</select><button onclick="this.parentElement.parentElement.remove()">移除</button></div><input class="quote6" placeholder="从原文复制连续证据" value="'+esc(p.quote||'')+'">'
 $('points6').append(el)
}
function manual6(){
 try{
  let x=editing6,type=$('type6').value,points=type!=='具体反馈'?[]:[...$('points6').children].map(e=>{
   let [topic,aspect,mood,intent,quote]=[...e.querySelectorAll('input,select')].map(v=>v.value.trim())
   return {topic,aspect,mood,intent,quote}
  })
  let a=validate6(x,{id:x.id,type,mood:$('sent6').value,confidence:1,points},true)
  apply6(x,a,'人工');x.fixed5=true;delete x.match64;delete x.pro64;$('edit6').close();refresh()
 }catch(e){$('warn6').textContent=e.message}
}
function reject6(){clear6(editing6);$('edit6').close();refresh()}

// Authored reference examples, never included in performance measurements.
function example6(){
 const examples=[
 ['语音很自然，但每次切到后台就闪退。',3,'具体反馈','混合',[['语音交互','音色','正面','功能认可','语音很自然'],['速度与稳定性','后台闪退','负面','故障反馈','每次切到后台就闪退']]],
 ['一打开相册就闪退，已经试了三次。',1,'具体反馈','负面',[['速度与稳定性','相册闪退','负面','故障反馈','一打开相册就闪退']]],
 ['真聪明，十道题错九道。',5,'具体反馈','负面',[['回答质量','解题准确性','负面','体验抱怨','真聪明，十道题错九道']]],
 ['希望支持批量导出 PDF。',4,'具体反馈','中性',[['文件处理','批量导出','中性','功能建议','希望支持批量导出 PDF']]],
 ['以前经常闪退，现在修好了。',5,'具体反馈','正面',[['速度与稳定性','闪退修复','正面','功能认可','以前经常闪退，现在修好了']]],
 ['太好用了！',5,'泛好评','正面',[]],
 ['太难用了！',1,'泛差评','负面',[]],
 ['哈哈哈哈',0,'低信息','中性',[]],
 ['有人一起去打球吗？',0,'无关','中性',[]]
 ]
 const rows=examples.map(([text,score,type,mood,pts],i)=>{
  let points=pts.map(([topic,aspect,mood,intent,quote])=>({topic,aspect,mood,intent,quote}))
  return {id:i+1,text,product:'模拟助手',version:'',day:'',score,topic:points[0]?.topic||'其他',mood,fixed5:true,sem6:{id:i+1,source:'人工',confidence:1,type,mood,points}}
 })
 init({rows,skip:0},'人工示例 · 9 条虚构评论');page(0)
 $('sampleNote').textContent='人工预标注，仅演示计算逻辑。试跑模型请导入未标注评论。'
}
