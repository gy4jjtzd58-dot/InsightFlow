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
 return {rows:fieldSample.data.map((x,i)=>({id:i+1,product:x.product,text:x.text,score:0,version:'',day:'',mood:x.mood,topic:intents[intentOf(x.text)]?.[1]||topicOf(x.text),publicId:i+1})),skip:0}
}
function source(x){
 let ref=fieldSample.data[Number(x.publicId)-1]
 return ref&&x.text===ref.text&&x.product===ref.product?{url:fieldSample.sources[ref.product],date:ref.when}:null
}
function attribution(x){
 let ref=source(x)
 return ref?'　<a href="'+ref.url+'" target="_blank" rel="noopener">App Store · '+ref.date+' ·  摘要 ↗</a>':''
}
function openPublic(){init(publicData(),'公开评论摘要 · 4 款应用');page(5)}
let corpus=[],embedding=null,modelWorker=null,sets=[],chosen=[],activeSet=0,projectDrafts={},epoch=0,engineVersion=0
const draftKey=()=>chosen.map(x=>x.id).sort((a,b)=>a-b).join(',')
function storeDraft(){
 if(chosen.length)projectDrafts[draftKey()]=$('prd').value
}
function invalidate(){
 storeDraft();epoch++;engineVersion++;embedding=null;modelWorker?.stop();modelWorker=null;corpus=[];chosen=[];sets=[]
 $('prd').value='';$('ranked').innerHTML='';$('semanticQuery').value='';$('actionMsg').textContent='';$('modelMsg').textContent='';$('deep').disabled=false;$('enrich').disabled=false
}
function studio(){
 if(embedding)return
 corpus=rs.slice(0,400)
 embedding=latent(corpus)
 regroup()
}
function regroup(){
 storeDraft()
 let threshold=Number($('similarity').value||.50)
 sets=clusters(corpus,embedding,threshold)
 $('modelMsg').textContent=embedding.kind+' · '+embedding.dim+' 维 · '+corpus.length+' 条'+(rs.length>400?'（仅取筛选后的前 400 条）':'')+' · '+sets.length+' 组'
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
 chosen=[...document.querySelectorAll('#members input:checked')].map(el=>all[+el.value-1])
 refreshDraft()
}
function refreshDraft(){
 $('prd').value=projectDrafts[draftKey()]||'';$('prd').disabled=!chosen.length
 $('actionMsg').textContent='已选 '+chosen.length+' 条。可取消与需求无关的证据。'
 $('makePrd').disabled=!chosen.length
 $('enrich').disabled=!chosen.length
}
function brief(evidence,title,intent){
 const recipes={
  0:['使用中文输入法撰写长问题时，选字前的拼音可能残留或被提交。','输入法组合期间不触发发送和自动补全。选字确认后只保留最终文本；用户再次按回车才发送。','覆盖标点后选字、中英混排、连续输入、撤销、粘贴和按 Esc 取消组合。逐项检查预期文本与实际发出的内容。','无误输入率','文本与预期完全一致的用例数','完成的输入回归用例数','英文回车发送成功率','不要采集用户键入的原文，测试使用合成文本。'],
  1:['在授权与客户端返回之间，用户可能无法判断登录是否完成。','显示待扫码、待授权、已过期和已登录状态。失败时保留当前内容，允许刷新二维码。','分别模拟过期、拒绝授权、断网重试和重复回调。确认错误状态可恢复且没有重复登录。','登录完成率','成功建立会话的登录尝试数','有效发起登录的尝试数','重复授权次数','不记录验证码、令牌或二维码。'],
  2:['用户在领取或使用权益时对状态变化缺乏解释。','明确当前账户、权益状态和无法使用的原因，提供核查入口。','覆盖切换账户、活动结束、重复领取和网络超时。','权益核验完成率','成功返回有效权益状态的请求数','发起的核验请求数','重复核销数','不在界面明示完整账户。'],
  3:['用户追问时需要保持主题，同时应能控制是否沿用前文。','允许用户查看和取消本次沿用的上下文。信息不充分时先确认指代。','用带省略的追问、话题切换和关闭上下文三个场景回放。','追问承接准确率','人工判定正确承接的追问数','标注过的追问总数','错误沿用率','跨会话信息应由用户选择。'],
  5:['文件处理失败可能导致用户重新选取材料。','展示失败阶段及原因，文件仍有效时允许重试，并避免重复提交。','覆盖断网、格式不支持、过大文件和重试成功。','文件处理成功率','完成处理的独立任务数','有效发起的独立任务数','重复处理率','避免记录原文件。'],
  6:['用户需要确认回答中的事实能否复核。','为关键事实展示可访问的证据；证据不足时说明缺口。','准备有答案、答案冲突和查无资料的题目逐条核对。','事实支持率','有证据支持的事实条数','核验的事实总条数','无依据断言率','核查出处是否支持结论。']
 }
 const set=recipes[intent]||['结合下面的反馈复现「'+title+'」涉及的任务，确认最主要的阻碍。','先针对所选反馈中的首个场景做可交互原型，提供清晰的操作反馈和可撤销的下一步。','以证据中的任务为测试脚本，分别验证正常操作、中途取消和异常恢复。','任务完成率','按预期完成任务的次数','有效任务尝试次数','中途退出率','先验证用户是否愿意采用改动。']
 let [issue,change,test,metric,num,den,guard,risk]=set
 let product=[...new Set(evidence.map(x=>x.product||'未标产品'))].join('、')
 return ['# '+product+'｜'+title+' · 产品需求草案','## 背景与范围','来源批次：'+name+'。本次选取 '+evidence.length+' 条反馈，其中 '+neg(evidence)+' 条负面。选样仅用于发现问题，不能代表用户总体或当前版本。','## 证据',evidence.map(x=>{let ref=source(x);return '- [#'+x.id+'] '+x.product+' · '+(ref?'公开评论摘要 '+ref.date:'导入内容')+'　'+x.text.replace(/\s+/g,' ').slice(0,380)}).join('\n'),...([...new Set(evidence.filter(source).map(x=>x.product))].length?['## 来源',...[...new Set(evidence.filter(source).map(x=>x.product))].map(k=>'['+k+' 评论页]('+fieldSample.sources[k]+')')]:[]),'## 待验证的问题',issue,'## 最小改动建议',change,'## 验收场景',test,'## 衡量方式',metric+' = '+num+' ÷ '+den+'。用同样的任务和样本比较新旧方案，先测基线，再确定目标。同步观察'+guard+'。','## 上线前验证',risk+' 若新流程损害核心任务，回退到旧方案。优先级待评估影响面与实现成本。'].join('\n\n')
}
function writePRD(){
 if(!chosen.length)return
 if($('prd').value&&!confirm('用新的本地草案替换当前编辑内容？'))return
 $('prd').value=brief(chosen,sets[activeSet].title,sets[activeSet].intent)
 storeDraft();$('actionMsg').textContent='本地规则草案已生成，可直接编辑。'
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
  if(/^\s*(\{|```)/.test(res)||[...res.matchAll(/\[#(\d+)\]/g)].some(m=>!sel.slice(0,8).some(x=>x.id===+m[1])))throw Error('输出格式或证据编号异常，已保留原稿。')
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
