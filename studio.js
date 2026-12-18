const fieldSample=__PUBLIC__
let retrieved=[],retrievedQuestion=''
async function answerMatches(){
 if(!sessionKey){$('settings').showModal();return}
 const node=$('matchAnswer'),a=retrieved
 if(!node||!a.length||node.dataset.busy)return
 node.dataset.busy='1';node.textContent='正在分析…'
 try{
 let payload=JSON.stringify({question:mask(retrievedQuestion)+'。按编号总结相关问题，并说明改进验证方法。仅复述已给证据，摘要不能当作逐字原话。',stats:'按相似度取样 '+a.length+' 条，不能推断总体。',evidence:a.map(x=>[x.id,mask(x.text.slice(0,420))])})
 let res=await generate(payload)
 if(/^[{]/.test(res.trim())||[...res.matchAll(/\[#(\d+)\]/g)].some(m=>!a.some(x=>x.id===+m[1])))throw Error('返回的引用或格式需复核，请重试。')
 node.textContent=res
 }catch(e){node.textContent=e.message}finally{delete node.dataset.busy}
}
function publicData(){
 return {rows:fieldSample.data.map((x,i)=>({id:i+1,product:x.product,text:x.text,score:0,version:'',day:'',mood:'待分析',topic:'其他',publicId:i+1})),skip:0}
}
function source(x){
 let ref=fieldSample.data[Number(x.publicId)-1]
 return ref&&x.text===ref.text&&x.product===ref.product?{url:fieldSample.sources[ref.product],date:ref.when}:null
}
function attribution(x){
 let ref=source(x)
 return ref?'　<a href="'+ref.url+'" target="_blank" rel="noopener">App Store · '+ref.date+' ·  摘要 ↗</a>':''
}
function openPublic(){init(publicData(),'公开评论摘要 · 4 款应用');page(0)}
let corpus=[],embedding=null,modelWorker=null,sets=[],chosen=[],activeSet=0,projectDrafts={},epoch=0,engineVersion=0
const draftKey=()=> (chosen[0]?.focus6?'v6/'+chosen[0].focus6+'/':'')+chosen.map(x=>x.id).sort((a,b)=>a-b).join(',')
function storeDraft(){
 if(chosen.length)projectDrafts[draftKey()]=$('prd').value
}
function invalidate(){
 storeDraft();epoch++;engineVersion++;embedding=null;modelWorker?.stop();modelWorker=null;corpus=[];chosen=[];sets=[]
 $('prd').value='';$('ranked').innerHTML='';$('semanticQuery').value='';$('actionMsg').textContent='';$('modelMsg').textContent='';$('deep').disabled=false;$('enrich').disabled=false
}
function studio(){
 if(embedding)return
 corpus=pool6(rs).slice(0,400)
 embedding=latent(corpus)
 regroup()
}
function regroup(){
 storeDraft()
 let threshold=Number($('similarity').value||.50)
 let semantic=sets6(pool6(rs));$('similarity').hidden=!!semantic;sets=semantic||[]
 $('modelMsg').textContent=embedding.kind+' · '+embedding.dim+' 维 · '+corpus.length+' 条'+(rs.length>400?'（向量检索限前 400 条，需求分组统计全部）':'')+' · '+sets.length+' 组'
 $('clusterList').innerHTML=sets.map((g,i)=>'<button class="cluster" onclick="focusSet('+i+')"><b>'+esc(g.title)+'</b><small>'+g.items.length+' 条反馈　'+g.n+' 条负面</small></button>').join('')||'当前筛选没有反馈。'
 focusSet(0)
}
function focusSet(i){
 storeDraft();activeSet=i;chosen=sets[i]?.items.slice()||[]
 document.querySelectorAll('.cluster').forEach((b,j)=>b.classList.toggle('picked',j===i))
 $('evidenceTitle').textContent=sets[i]?.title||'暂无反馈'
 $('members').innerHTML=chosen.map(x=>'<label class="member"><input type="checkbox" checked value="'+x.id+'" onchange="selectEvidence()"><span><small>#'+x.id+'　'+esc(x.product)+'　'+x.mood+attribution(x)+'</small><br>'+esc(x.text)+'</span></label>').join('')
 refreshDraft()
}
function selectEvidence(){
 storeDraft()
 chosen=[...document.querySelectorAll('#members input:checked')].map(el=>sets[activeSet].items.find(x=>x.id===+el.value))
 refreshDraft()
}
function refreshDraft(){
 window.dawn?.evidence()
 $('prd').value=projectDrafts[draftKey()]||'';$('prd').disabled=!chosen.length
 $('actionMsg').textContent='已选 '+chosen.length+' 条。可取消与需求无关的证据。'
 $('pro63').disabled=!chosen.length||writing63;$('undo63').hidden=previous63?.key!==draftKey()||previous63.e!==epoch
 $('makePrd').disabled=!chosen.length
 $('enrich').disabled=!chosen.length
}
function writePRD(){
 if(!chosen.length)return
 if($('prd').value&&!confirm('用新的本地草案替换当前编辑内容？'))return
 $('prd').value=brief(chosen,sets[activeSet].title,sets[activeSet].intent)
 storeDraft();$('actionMsg').textContent='已根据所选证据生成草案，可直接编辑。'
}
async function enrichPRD(){
 if(!chosen.length)return
 if(!sessionKey){$('settings').showModal();return}
 let sel=chosen.slice(),n=epoch,k=draftKey()
 let payload=JSON.stringify({question:'根据所选反馈，补充一个可复现的任务、一个待验证原因及一个可执行的产品验收场景。评论可能是摘要，请引用编号，勿把摘要作为逐字原话。',stats:'选中 '+sel.length+' 条，负面 '+neg(sel)+' 条。仅为线索。',evidence:sel.slice(0,8).map(x=>[x.id,mask(x.text.slice(0,420))])})
 $('enrich').disabled=true;$('actionMsg').textContent='正在请求 Dify 补充建议…'
 try{
  let res=await generate(payload)
  if(n!==epoch||k!==draftKey())return
  if(!/\[#\d+\]/.test(res)||/^\s*(\{|```)/.test(res)||[...res.matchAll(/\[#(\d+)\]/g)].some(m=>!sel.slice(0,8).some(x=>x.id===+m[1])))throw Error('输出格式或证据编号异常，已保留原稿。')
  $('prd').value=($('prd').value||brief(sel,sets[activeSet].title,sets[activeSet].intent))+'\n\n## Dify 补充建议（待复核）\n\n'+res
  storeDraft();$('actionMsg').textContent='已追加云端建议，原有编辑内容已保留。'
 }catch(e){if(n===epoch)$('actionMsg').textContent=e.message}
 finally{$('enrich').disabled=!chosen.length}
}
function exportPRD(){
 if(!$('prd').value)return toast('请先生成或填写草案')
 download('InsightFlow-PRD.md',$('prd').value)
}
async function neural(){
 let ver=++engineVersion
 if(!corpus.length)return toast('请先选择有反馈的数据');$('deep').disabled=true
 let msg=s=>{if(ver===engineVersion)$('modelMsg').textContent=s}
 msg('正在加载 BGE 中文向量模型…')
 modelWorker?.stop()
 try{
  modelWorker=makeEncoder()
  let vectors=await modelWorker.run(corpus.map(x=>x.text),msg)
  if(ver!==engineVersion)return
  if(!vectors.length||!vectors[0].length)throw Error('无数据')
  embedding={kind:'BGE',vectors,dim:vectors[0].length,query:async t=>(await modelWorker.run([t]))[0]}
  $('ranked').innerHTML='';regroup()
 }catch(e){if(ver===engineVersion){embedding=latent(corpus);regroup();msg('已使用本地 LSA。BGE 未载入：'+e.message)}}
 finally{if(ver===engineVersion)$('deep').disabled=false}
}
async function findSimilar(){
 let q=$('semanticQuery').value.trim(),n=epoch
 if(!q||!corpus.length)return toast('请输入检索词并确保有评论')
 $('ranked').textContent='正在匹配…';let model=embedding
 try{
  let a=await denseSearch(q,corpus,embedding)
  if(n!==epoch||embedding!==model)return
  retrieved=a.slice(0,5).map(r=>r.x);retrievedQuestion=q
  $('ranked').innerHTML='<h2>'+esc(embedding.kind)+' · 前五条相关反馈</h2><small>余弦相似度只用于排序，不是概率。点击编号可切换到所属分组。</small>'+a.slice(0,5).map(({x,sim})=>'<p><button class="link" onclick="focusSet('+sets.findIndex(g=>g.items.includes(x))+')">#'+x.id+'</button> '+esc(x.text.slice(0,115))+' <small>余弦 '+sim.toFixed(2)+'</small></p>').join('') +(!a.length?'<p>未命中，试试更具体的场景。</p>':'<button class="link" onclick="answerMatches()">用 Dify 解读这些反馈 ↗</button> <small>发送检索词和上述最多 5 条摘录，可能消耗额度。</small><div id="matchAnswer" style="white-space:pre-wrap"></div>')
 }catch(e){if(n===epoch)$('ranked').textContent=e.message}
}
