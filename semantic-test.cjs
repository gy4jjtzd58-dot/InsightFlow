const assert=require('node:assert/strict'),fs=require('fs'),path=require('path')
const {JSDOM}=require('jsdom')
const dom=new JSDOM(fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),{url:'http://127.0.0.1:5678',runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){
 Object.assign(w,{AbortSignal,AbortController,Blob,Response,DecompressionStream,TextEncoder,TextDecoder,structuredClone,scrollTo(){},matchMedia:()=>({matches:true}),ResizeObserver:class{observe(){}}})
 w.HTMLElement.prototype.scrollIntoView=()=>{}
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
 w.HTMLDialogElement.prototype.close=function(){this.open=false}
}})
const w=dom.window,$=id=>w.document.getElementById(id),ev=s=>w.eval(s),rows=()=>ev('all')
async function run(){
 assert.equal(w.document.querySelectorAll('nav button').length,5)
 assert.equal(rows().length,1941)
 assert.equal(rows().filter(w.ready6).length,1763)
 assert.equal(ev('todo62().length'),0);w.audit64();w.inspect64('AI 补判');assert.equal(ev('rs.length'),38);w.reset()
 assert.equal(rows().filter(x=>x.match64).length,7)
 assert.equal(rows().filter(x=>x.pending6).length,178)
 assert.equal(rows().filter(x=>x.recovery64).length,38)
 w.page(6)
 console.log('Ranking',ev('board.ranks.slice(0,3).map(g=>[g.label,g.n,g.impact,g.trust,g.days,g.score])'))
 const before=ev('board.ranks.find(x=>x.label==="回答质量")')
 assert.equal(before.n,new Set(before.use.filter(x=>x.bad).map(x=>x.id)).size)
 w.details64(before.j);assert($('casebody').textContent.includes('引文'));$('casebox').close()
 w.changeRank(before.j,2,9);assert.equal(ev('prefs4.a2[0]'),null)
 w.resetRank();w.openThemes()
 $('from64').value='回答质量';$('into64').value='准确性与幻觉';w.merge64()
 assert(!ev('board.ranks.some(x=>x.label==="回答质量")'))
 let merged=ev('board.ranks.find(x=>x.label==="准确性与幻觉")')
 assert(merged.n>=before.n);assert.equal(new Set(merged.items.map(x=>x.id)).size,merged.items.length)
 let project;w.download=(n,t)=>project=t;w.saveWork();$('themeBox').close()
 await w.restore({text:async()=>project});assert.equal(ev('mapping64.size'),1)
 w.merge64(true);w.page(0)

 w.showcase63();assert.equal(ev('chosen.length'),4)
 assert($('prd').value.includes('[#1384]'))
 const sampleDoc=$('prd').value
 if(process.env.IF_PRD)fs.writeFileSync(process.env.IF_PRD,sampleDoc)
 w.confirm=()=>true
 $('ds62').value='sk-simulationonly';w.remember62()
 let sampleId=99
 w.fetch=async(url,opts)=>{
  const body=JSON.parse(opts.body)
  assert.equal(body.model,'deepseek-v4-pro')
  assert.equal(JSON.parse(body.messages[1].content).evidence.length,4)
  const obj={title:'测试',ids:[sampleId],problem:'问题 [#165]',scope:'边界',flow:'流程',exceptions:'异常',metrics:'指标',release:'发布',unknowns:'假设',tests:[1,2,3].map(i=>({given:'条件'+i,when:'操作',then:'结果'+i}))}
  return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify(obj)}}]}))
 }
 await w.generate63();assert.equal($('prd').value,sampleDoc)
 sampleId=165;await w.generate63();assert($('prd').value.startsWith('# 测试'))
 w.undo63();assert.equal($('prd').value,sampleDoc);w.forget62();w.page(0)
 let d=w.table([['说明'],['发表时间','评级','评论内容'],['2026-12-11',4,'语音自然，但是经常闪退，闪退影响工作'],['',1,'很好用'],['',3,'希望增加语音'],['',1,'好评'],['',5,'垃圾软件'],['',1,'哈哈哈']])
 w.init(d,'模拟回归')
 assert.equal(rows()[0].score,4);assert.equal(rows()[0].day,'2026-12-11')
 const point=(topic,aspect,mood,intent,quote)=>({topic,aspect,mood,intent,quote})
 let data=[
 ['具体反馈','混合',[point('语音交互','音色','正面','功能认可','语音自然'),point('速度与稳定性','闪退','负面','故障反馈','经常闪退'),point('速度与稳定性','闪退','负面','体验抱怨','闪退影响工作')]],
 ['泛好评','正面',[]],['具体反馈','中性',[point('语音交互','语音','中性','功能建议','希望增加语音')]],['泛好评','正面',[]],['泛差评','负面',[]],['低信息','中性',[]]
 ].map(([type,mood,points],i)=>({id:i+1,type,mood,points,confidence:i===5?.55:.95}))
 let calls=0,saved
 w.download=(n,t)=>saved=t
 let pro=[],wrong=false,count=0,max=0
 w.fetch=async(url,o)=>{
  assert.equal(url,'/deepseek')
  assert.equal(o.headers.Authorization,'Bearer sk-simulationonly')
  const {model,messages}=JSON.parse(o.body)
  let {sample,comments}=JSON.parse(messages[1].content)
  calls++;count++;max=Math.max(count,max)
  await new Promise(r=>setTimeout(r,2));count--
  if(model==='deepseek-v4-pro')pro.push(...comments.map(r=>r[0]))
  let items=sample?[{name:'视频生成',definition:'视频制作'}]:comments.map(([id])=>{
   if(rows().length>10)return {...data[1],id}
   if(model==='deepseek-v4-pro'&&id===4)return {...data[4],id}
   return data[id-1]
  })
  return new Response(JSON.stringify({usage:{prompt_tokens:120,completion_tokens:80},choices:[{message:{content:JSON.stringify({items})}}]}))
 }
 w.open6();assert.equal(calls,0);$('ds62').value='sk-simulationonly'
 await w.start6()
 assert.equal(calls,3);assert.deepEqual(pro,[2,4,5,6]);assert.equal(ev('meter62.input'),360)
 assert.equal(rows().filter(w.ready6).length,4);assert(rows()[3].pending6.reason.includes('分歧'))
 assert.equal(ev('topics.includes("视频生成")'),true)
 w.saveWork();assert(!saved.includes('sk-simulationonly'))
 await w.restore({text:async()=>saved})
 assert.equal(rows()[0].mood,'混合')
 const testRow={...rows()[0]}
 const adjusted=w.validate6(testRow,{...data[0],mood:'中性'})
 assert.equal(adjusted.mood,'混合');assert(testRow.adjusted64)
 w.settle62(testRow,adjusted,false);assert(testRow.cache6)
 const same=structuredClone(data[0]);same.points[0].aspect='数学正确性'
 const alias=structuredClone(same);alias.points[0].aspect='数学准确性'
 assert(w.equivalent64(same,alias));alias.points[0].quote='不同证据';assert(!w.equivalent64(same,alias))

 w.page(6)
 let board=ev('board')
 assert.equal(board.ranks.find(r=>r.label==='语音交互').n,1)
 assert.equal(board.ranks.find(r=>r.label==='速度与稳定性').n,1)
 assert.equal(board.data.length,2)
 $('toPrd6').click();assert.equal(w.eval('currentPage'),5);assert($('prd').value);w.reset()
 assert.match($('prd').value,/\[#(1|3)\]/);assert(!/语音自然/.test($('prd').value))
 w.page(1);w.edit6(4);w.manual6();assert.equal(rows()[3].sem6.source,'人工')
 w.saveWork();await w.restore({text:async()=>saved});assert.equal(rows()[0].sem6.points.length,3)
 assert.throws(()=>w.validate6(rows()[0],{...data[0],points:[{...data[0].points[0],quote:'不存在'}]}))
 assert.throws(()=>w.validate6(rows()[0],{...data[0],points:[{...data[0].points[0],topic:'非法'}]}))
 let disagreement=structuredClone(data[0])
 disagreement.points[0].aspect='自然度'
 w.stage6(rows()[0],data[0],disagreement)
 assert.match(rows()[0].pending6.reason,/两轮分歧/)
 w.preview6([['评论内容'],...Array.from({length:1941},(_,i)=>['模拟好评'+i])],'bulk')
 let c=calls
 await w.commit6()
 assert.equal(max,3);assert.equal(calls-c,131)
 assert.equal(rows().filter(w.ready6).length,1941);assert.equal($('run6').open,false)
 assert.equal(ev('currentPage'),0)
 w.init(w.table([['评论内容','评级'],['一点也不卡',1],['希望增加导出',3]]),'故障')
 let attempts=[]
 w.fetch=async(url,opts)=>{
   const {comments,sample,errors}=JSON.parse(JSON.parse(opts.body).messages[1].content)
   let items=[]
   if(!sample){
    attempts.push(comments.length)
    items=comments.map(([id,text])=>({id,type:'具体反馈',mood:'中性',confidence:.9,points:[{topic:'文件处理',aspect:'导出',intent:'功能建议',mood:'中性',impact:4,days:7,quote:text}]}))
    if(attempts.length===1)items.pop()
    if(attempts.length===2)assert.equal(errors.length,1)
   }
   return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({items})}}]}))
 }
 w.open6();await w.start6();assert.deepEqual(attempts,[2,1]);w.page(6)
 assert.equal(ev('board.ranks[0].days'),7);assert.equal(ev('board.ranks[0].impact'),4)
 w.init(w.table([['评论内容'],['模拟故障']]),'连接失败')
 w.fetch=async()=>new Response('{}',{status:401})
 w.open6();await w.start6()
 assert.equal(ev('deepKey62'),'');assert(!rows().some(w.ready6));$('run6').close()
 w.page(6);assert.equal(ev('board.data.length'),0)
 w.page(5);assert.equal(ev('chosen.length'),0)
 w.page(0)
 w.example6();$('topic').value='语音交互';w.refresh();w.page(6)
 assert.equal(ev('board.ranks.length'),1);assert.equal(ev('board.ranks[0].n'),0)
 w.reset();w.page(6)
 assert.equal(ev('board.ranks[0].label'),'速度与稳定性')
 assert.equal(ev('board.ranks[0].n'),2)
 assert.equal(ev('board.data.length'),5)
 assert.equal(ev('board.ranks.find(g=>g.label==="语音交互").n'),0)
 $('toPrd6').click();assert($('prd').value.includes('相册'));assert(!$('prd').value.includes('语音很自然'))
 w.page(0);w.reset()
 console.log('SEMANTIC OK')
 for(let file of process.argv.slice(2)){
  let b=fs.readFileSync(file)
  let a=await w.xlsx(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))
  w.preview6(a,'本地验证');console.log('Header', $('row6').value,$('quality6').textContent)
  w.commit6();assert($('run6').open);$('run6').close();let r=rows();assert(r.every(x=>x.mood==='待分析'&&!w.ready6(x)));w.page(6);assert.equal(ev('board.data.length'),0)
  console.log('rows,ratings,dates,negative,covered',r.length,r.filter(x=>x.score).length,r.filter(x=>x.day).length,w.eval('neg(all)'),r.filter(x=>x.topic!=='其他').length)
  if(process.env.IF_SAMPLE){
   fs.writeFileSync(process.env.IF_SAMPLE,JSON.stringify(r.map(({id,text,score,mood,topic})=>({id,text,score,mood,topic}))))
  }
 }
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>w.close())
