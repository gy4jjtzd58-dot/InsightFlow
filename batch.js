// Structured classification. Only allow topic names drawn from the current project.
let busy6=false,stop6=false,runId6=0,samplePayload6='',ideas6=[]
function validate6(x,a,human=false){
 if(!a||x.id!==a.id||!types6.includes(a.type)||!moods.includes(a.mood)||(!Number.isFinite(a.confidence)&&!(x.recovery64&&a.confidence===null))||a.confidence<0||a.confidence>1||!Array.isArray(a.points)||a.points.length>16)throw Error('编号、类型、情绪或置信度无效')
 if((a.type==='具体反馈')!==!!a.points.length)throw Error('具体反馈需至少一个观点，其他类型不能带观点')
 const points=a.points.map(({topic,aspect,mood,intent,quote,impact,days})=>{
  if(!topics.slice(0,-1).includes(topic)||typeof aspect!=='string'||!aspect.trim()||aspect.length>40||!moods.slice(0,3).includes(mood)||!intents6.includes(intent))throw Error('请检查主题、二级主题、情绪和意图')
  if(typeof quote!=='string'||!quote.trim()||!x.text.includes(quote)||!human&&!mask(x.text).includes(quote))throw Error('证据必须是原文中的连续片段')
  return {topic,aspect,mood,intent,quote,...(Number.isInteger(impact)&&impact>=1&&impact<=5?{impact}:{}),...(Number.isInteger(days)&&days>=1&&days<=100?{days}:{})}
 })
 let ms=new Set(points.map(p=>p.mood))
 let mood=a.type==='泛好评'?'正面':a.type==='泛差评'?'负面':['无关','低信息'].includes(a.type)?'中性':ms.has('负面')&&ms.has('正面')?'混合':ms.has('负面')?'负面':ms.has('正面')?'正面':points.length?'中性':a.mood
 if(!human&&mood!==a.mood)x.adjusted64=true
 return {id:x.id,type:a.type,mood,confidence:a.confidence,points}
}
function signature6(a){return JSON.stringify([a.type,a.mood,a.points.map(p=>[p.topic,p.aspect,p.mood,p.intent]).sort()])}
function stage6(x,a,b){
 let reasons=[]
 if(b&&!equivalent64(a,b))reasons.push('两轮分歧')
 if(Math.min(a.confidence,b?.confidence??1)<.8)reasons.push('低置信度')
 if(x.score&&(x.score<=2&&a.mood==='正面'||x.score>=4&&a.mood==='负面'))reasons.push('星级冲突')
 if(a.type==='具体反馈'&&a.points.some(p=>p.quote.trim().length<2))reasons.push('证据过短')
 if(x.adjusted64)reasons.push('情绪汇总修正')
 if(a.type==='主题缺口')reasons.push('主题缺口')
 if(a.points.some(p=>p.intent==='功能认可'&&p.mood!=='正面'||p.intent==='体验抱怨'&&p.mood!=='负面'))reasons.push('意图冲突')
 x.pending6={...a,second:b||null,reason:reasons.join('、')};delete x.fail6;delete x.cache6
}
function clear6(x){delete x.pending6;delete x.fail6;delete x.cache6;delete x.adjusted64}
function apply6(x,a,source){
 x.sem6={...validate6(x,a,source==='人工'),source};x.topic=a.points[0]?.topic||'其他';x.mood=a.mood;clear6(x)
}
const definitions6=['文件上传、解析、导出，不含一般问答','历史检索、上下文记忆和遗忘','回答正确性、相关性、完整性，不含耗时','应用速度、崩溃或卡顿，专属功能速度优先专属主题','语音识别、朗读、音色和通话','登录、使用权益、额度或收费','界面、操作、广告和布局']
function labels6(){
 return topics.slice(0,-1).map((name,i)=>[name,mask((name==='准确性与幻觉'?'可核验的事实错误、捏造和计算错误，不含泛化抱怨、指令执行、表达风格。':'')||catalog6.find(r=>r.name===name)?.definition||(name==='回答质量'&&topics.includes('准确性与幻觉')?'只含结构、相关性、逻辑与详略。事实错误和计算错误归准确性与幻觉，不遵守明确要求归指令理解。':definitions6[originalTopics.indexOf(name)])||schemes5[0]?.[i]?.keys.slice(0,6).join('、')||name)])
}
function add6(i){
 let r=ideas6[i]
 if(!r||topics.includes(r.name))return
 if(all.some(x=>x.cache6))return toast('请先完成已开始的复核')
 try{
  schemes5[0]=normalize5([...(schemes5[0]||defaults5(false)),{name:r.name,keys:[r.name],base:[]}],false)
  topics.splice(-1,0,r.name);catalog6.push({name:r.name,definition:r.definition})
  $('topic').innerHTML='<option value="">全部主题</option>'+options(topics,$('topic').value)
  if(!busy6)refresh();$('status6').textContent='已添加 '+r.name+'，如需更新已分析结果请选择重算。'
 }catch(e){$('status6').textContent=e.message}
}
