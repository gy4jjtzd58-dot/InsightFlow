// A scheme is a list of plain, editable rules. Never run user-supplied regexes.
const originalTopics=topics.slice()
const clone5=x=>JSON.parse(JSON.stringify(x))
let schemes5=[null,null],extra5={},draft5=[],hist5=false,stage5=0,previewTimer5,epoch5=0,aiBatch5=[],sendBatch5=null
function defaults5(h){
 return (h?archive4.topics.map(x=>x[0]):originalTopics.slice(0,-1)).map((name,i)=>({name,keys:[],base:[i]}))
}
function validName5(n){return typeof n==='string'&&/^[\p{L}\p{N}][\p{L}\p{N} ._、（）()\/+-]{0,23}$/u.test(n)&&n===n.trim()&&n!=='其他'}
function normalize5(list,h){
 if(!Array.isArray(list)||!list.length||list.length>30)throw Error('请保留 1–30 个主题。')
 let seen=new Set(),bases=new Set()
 return list.map(r=>{
  if(!validName5(r?.name))throw Error('请填写主题名（最多 24 字，以文字或数字开头，「其他」为保留项）。')
  if(seen.has(r.name.toLowerCase()))throw Error('主题名称重复，请改名或合并。')
  seen.add(r.name.toLowerCase())
  if(!Array.isArray(r.base)||!Array.isArray(r.keys)||r.keys.length>32||r.keys.some(x=>typeof x!=='string'||!x.trim()||x.length>32||/[,，、;\n；]/.test(x)))throw Error('每个主题最多 32 个关键词，每词 1–32 字，用逗号分隔。')
  for(let i of r.base){
   if(!Number.isInteger(i)||i<0||i>=(h?12:7)||bases.has(i))throw Error('原始分组编号无效。')
   bases.add(i)
  }
  if(!r.base.length&&!r.keys.length)throw Error('请为「'+r.name+'」添加关键词。')
  return {name:r.name,base:r.base.slice(),keys:[...new Set(r.keys.map(x=>x.trim().toLowerCase()))]}
 })
}
function parseConfig5(data){
 let raw=data.themes5||{}
 let own=raw.own?normalize5(raw.own,false):null,hist=raw.hist?normalize5(raw.hist,true):null
 let labels=own?own.map(x=>x.name).concat('其他'):originalTopics.slice(),extra={}
 if(hist)for(let [id,a] of Object.entries(raw.matches||{})){
  if(!/^\d{1,4}$/.test(id)||!Array.isArray(a)||a.length>30||a.some(i=>!Number.isInteger(i)||!hist[i]?.keys.length))throw Error('无效匹配记录')
  extra[id]=[...new Set(a)]
 }
 return {own,hist,labels,extra}
}
function loadConfig5(data){
 let {own,hist,labels,extra}=parseConfig5(data)
 schemes5=[own,hist];extra5=extra
 topics.splice(0,topics.length,...labels)
 for(let x of data.rows){
  delete x.origin5
  x.fixed5=x.fixed5===true
 }
 epoch5++
}
function snapshot5(){return {own:schemes5[0],hist:schemes5[1],matches:extra5}}
function historyTags5(id,tags,rules=schemes5[1],extras=extra5){
 if(!rules)return tags
 return rules.flatMap((r,j)=>r.base.some(i=>tags.includes(i))||extras[id]?.includes(j)?[j]:[])
}

function openThemes(){
 $('definitions61').textContent=labels6().map(([t,d])=>t+' · '+d).join('\n')
 manage64();$('themeBox').showModal()
}
function add61(){
 let name=$('new61').value.trim(),definition=$('definition61').value.trim()
 if(!validName5(name)||!definition||topics.includes(name))return $('notice61').textContent='请填写未使用的主题名和分类边界。'
 ideas6=[{name,definition}];add6(0)
 if(!topics.includes(name))return $('notice61').textContent='最多 30 个主题，请先完成进行中的复核。'
 $('notice61').textContent='已加入模型候选主题。';$('new61').value=$('definition61').value=''
 $('definitions61').textContent=labels6().map(([t,d])=>t+' · '+d).join('\n');manage64()
}
