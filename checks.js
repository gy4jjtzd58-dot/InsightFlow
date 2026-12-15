const sampleChecks=[
 ['打中文时夹杂英文字母',[1,2,3,5,6,7]],
 ['还没按空格就自动提交',[2]],
 ['微信授权没有反应',[4,8,10]],
 ['对话说着说着忘了之前谈什么',[14,17]],
 ['系统更新后怎么选专家模式',[16]],
 ['反复编辑提示有次数上限',[15]],
 ['游戏人物资料不准确',[12]],
 ['领到的免单卡不见了',[21]],
 ['手机蓝牙连接音箱',[]],
 ['PDF 上传卡死',[]],
 ['修改头像',[]],
 ['订阅重复扣款',[]]
]
async function sampleEval(){
 const records=publicData().rows,index=latent(records),out=[]
 for(const [q,goal] of sampleChecks){
  let a=(await denseSearch(q,records,index)).slice(0,3).map(r=>r.x.id)
  let ok=goal.length?a.some(i=>goal.includes(i)):!a.length
  out.push({q,goal,a,ok})
 }
 return out
}
let trialResults=[]
async function trial(){
 trialResults=await sampleEval()
 let a=trialResults.filter(r=>r.goal.length),b=trialResults.filter(r=>!r.goal.length)
 $('trial').innerHTML='<div class="split"><h2>3.0 · 公开评论摘要检索测试</h2><button class="link" onclick="download(\'LSA-evaluation.json\',JSON.stringify(trialResults,null,2))">下载逐题结果</button></div><p>离线 LSA 混合检索，固定 21 条公开评论摘要。前 3 条命中 '+a.filter(x=>x.ok).length+' / '+a.length+'，无相关证据时正确返回空结果 '+b.filter(x=>x.ok).length+' / '+b.length+'。手工选题，非独立盲测，不与下方不同题库比较。</p><div class="scroll"><table><tr><th>检索表达</th><th>目标编号</th><th>前三条</th><th>结果</th></tr>'+trialResults.map(({q,goal,a,ok},i)=>'<tr><td><button class="link" onclick="inspectTrial('+i+')">'+q+'</button></td><td>'+(goal.join('、')||'空')+'</td><td>'+(a.join('、')||'空')+'</td><td><span class="tag '+(ok?'正面':'负面')+'">'+(ok?'命中':'需复核')+'</span></td></tr>').join('')+'</table></div>'
}
function inspectTrial(i){
 let {q,goal,a}=trialResults[i]
 let r=publicData().rows
 $('casebody').innerHTML='<h2>'+q+'</h2>'+[...new Set([...a,...goal])].map(k=>line(r[k-1])).join('')+(a.length?'':'无相关结果')
 $('casebox').showModal()
}
