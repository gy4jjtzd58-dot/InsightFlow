const archive4=__HISTORY__
const methods4={tfidf:'TF-IDF 余弦',bm25:'BM25',hybrid:'BM25 + 主题词'}
let prefs4={},board,sourceText=null,openJ=0,proofPage=0
function validParams(a){
 return Array.isArray(a)&&a.length===3&&a.every(Number.isInteger)&&a[0]>=1&&a[0]<=5&&a[1]>=0&&a[1]<=100&&a[2]>=1&&a[2]<=100
}
function readPrefs(data){
 let safe={}
 for(let [k,v] of Object.entries(data||{})){
  if(/^[ah](?:[0-9]|[12][0-9])$/.test(k)&&Array.isArray(v)&&validParams(v.map((n,i)=>n===null&&k[0]==='a'?[3,70,3][i]:n)))safe[k]=v
  if(/^[ah](?:[0-9]|[12][0-9])-\d{1,5}$/.test(k)&&v===true)safe[k]=true
 }
 return safe
}
function isArchive(){return $('boardData').value!=='own'}
function rankFeedback(arch,period,rows,prefs){
 let prefix=arch?'h':'a',names=arch?(schemes5[1]?.map(r=>r.name)||archive4.topics.map(t=>t[0])):topics
 let data=arch?archive4.data.filter(x=>!period||x[1].slice(5,7)===period).map(([id,day,score,tags])=>({id,day,score,tags:historyTags5(id,tags),bad:score<3})):
 rows.filter(x=>ready6(x)&&['具体反馈','主题缺口'].includes(kind6(x))).map(x=>({...x,bad:neg([x])>0,tags:[...new Set(focusPoints6(x).map(p=>topics.indexOf(p.topic)))]}))
 let untagged=data.filter(x=>!x.tags.length),bad=data.filter(x=>x.bad)
 let ranks=names.map((label,j)=>{
  let key=prefix+j,items=data.filter(x=>x.tags.includes(j)).map(x=>arch?x:{...x,bad:focusPoints6(x).some(p=>p.topic===label&&action6(p)),mood:[...new Set(focusPoints6(x).filter(p=>p.topic===label).map(p=>p.mood+' '+p.intent))].join('、')}),use=items.filter(x=>!prefs[key+'-'+x.id]),n=use.filter(x=>x.bad).length
  const stats=arch?{impact:3,trust:70,days:3}:assess64(label,use)
  const auto=[stats.impact,stats.trust,stats.days]
  let [impact,trust,days]=auto.map((v,i)=>prefs[key]?.[i]??v)
  return {...stats,label,j,key,items,use,n,auto,impact,trust,days,score:n*impact*trust/100/days}
 }).filter(g=>g.items.length).sort((a,b)=>b.score-a.score||b.n-a.n||a.j-b.j)
 return {arch,data,bad,untagged,ranks}
}
function changeRank(j,i,val){
 let g=board.ranks.find(r=>r.j===j),arr=[g.impact,g.trust,g.days]
 arr[i]=Number(val)
 if(validParams(arr)){
  if(board.arch)prefs4[g.key]=arr
  else{let v=prefs4[g.key]?.slice()||[null,null,null];v[i]=arr[i];prefs4[g.key]=v}
 }
 else toast('人日请输入 1 至 100 的整数')
 renderBoard()
}
function resetRank(){
 for(let k of Object.keys(prefs4))if(k.startsWith(board.arch?'h':'a')&&!k.includes('-'))delete prefs4[k]
 renderBoard()
}
function param4(g,i,arr,val){
 return '<select aria-label="'+g.label+['严重度','把握度'][i]+'" onchange="changeRank('+g.j+','+i+',this.value)">'+arr.map(x=>'<option value="'+x+'" '+(x===val?'selected':'')+'>'+x+(i?'%':'')+'</option>').join('')+'</select>'
}
function toPrd6(){
 let t=board.ranks[0].label
 $('topic').value=t;refresh();page(5)
 if(chosen.length&&!$('prd').value){if(all[0]?.demo63&&t==='回答质量'&&anchor63.every(id=>chosen.some(x=>x.id===id)))showcase63();else writePRD()}
}
function renderBoard(){
 let arch=isArchive()
 $('toPrd6').hidden=arch;board=rankFeedback(arch,$('period').value,rs,prefs4)
 let {data,bad,untagged,ranks}=board,g=ranks[0],n=data.length,k=untagged.filter(x=>x.bad).length
 $('period').hidden=$('archiveTools').hidden=!arch
 $('origin').href=archive4.source
 document.querySelector('.filters').hidden=arch
 document.querySelector('.dataset').hidden=arch
 $('source').textContent=arch?'ChatGPT 公开评论  /  2023 年历史快照  /  2,058 条原始记录，去重后 2,030 条':name+'  /  工作区共 '+all.length+' 条，跟随当前筛选'
 $('scope4').textContent=arch?'按词表匹配 12 个主题，一条评论可命中多项。低星指 1–2 星，不代表每项都是投诉。关联原始文件后可本地查看正文。':'按主题分别计算负面观点或功能建议，同一评论在同一主题只计一次。排除泛评价、无关、低信息、暂存及失败项。仅统计确认后的结果。'
 if(arch&&schemes5[1])$('scope4').textContent='已应用 '+schemes5[1].length+' 个自定义主题 · 一条可命中多项。低星指 1–2 星。'
 $('kpis').innerHTML=[['样本量',n,arch?'条去重评论':'条可分析记录'],[arch?'低星评论':'负面反馈',bad.length,'占样本 '+pct(bad.length,n)],['主题覆盖率',pct(n-untagged.length,n),'已覆盖 '+(n-untagged.length)+' 条'],['待归类',untagged.length,'其中 '+k+' 条'+(arch?'低星':'负面')]].map(([label,v,note])=>'<article><small>'+label+'</small><strong>'+v+'</strong><small>'+note+'</small></article>').join('')
 $('leading').textContent=g?.n?g.label:'暂无可排序的需求信号'
 $('why4').textContent=g?.n?g.n+' 条'+(arch?'低星':'需求')+' × 严重度 '+g.impact+' × 把握度 '+g.trust+'% ÷ '+g.days+' 人日 = '+g.score.toFixed(2)+' 分。'+(arch&&!schemes5[1]&&g.j===1?'先分开核查验证码收不到和登录页面卡住两类情况。':'先核对原文，再决定是否进入排期。'):'请调整筛选，或检查尚未归类的反馈。'
 if(!arch&&g?.n)$('why4').textContent+=' '+g.top+'。'
 $('jump4').hidden=!g?.n
 $('unclear').disabled=!untagged.length
 $('formula4').textContent='得分 = '+(arch?'低星':'需求')+'条数 × 严重度 × 把握度 ÷ 人日。后三项可手动调整。工作区点击评分依据查看自动估计。点击主题核对并排除误判。'
 $('rankTable').innerHTML=ranks.length?'<table><thead><tr><th>排名</th><th>主题 / 证据</th><th>'+(arch?'低星':'需求')+' / 纳入</th><th>严重度</th><th>把握度</th><th>人日</th><th>得分</th></tr></thead><tbody>'+ranks.map((r,i)=>'<tr><td>'+String(i+1).padStart(2,'0')+'</td><td><button class="link" onclick="showRows('+r.j+')">'+r.label+' ↗</button>'+(arch?'':'<button class="link" onclick="details64('+r.j+')">评分依据</button>')+(r.items.length===r.use.length?'':'<small>已排除 '+(r.items.length-r.use.length)+'</small>')+'</td><td><b>'+r.n+'</b> / '+r.use.length+'</td><td>'+param4(r,0,[1,2,3,4,5],r.impact)+'</td><td>'+param4(r,1,[...new Set([r.trust,30,50,70,90,100])].sort((a,b)=>a-b),r.trust)+'</td><td><input type="number" min="1" max="100" aria-label="'+r.label+'人日" value="'+r.days+'" onchange="changeRank('+r.j+',2,this.value)"></td><td><b>'+r.score.toFixed(2)+'</b><div class="meter4"><div style="width:'+(100*r.score/(g.score||1))+'%"></div></div></td></tr>').join('')+'</tbody></table>':'<p>没有命中主题，可先查看未覆盖明细。</p>'
 window.dawn?.rank()
}
function flag4(id,exclude){
 let key=board.ranks.find(x=>x.j===openJ).key+'-'+id
 if(corpus.length)invalidate();if(exclude)prefs4[key]=true
 else delete prefs4[key]
 renderBoard()
 showRows(openJ,proofPage)
}
function showRows(j,p=0){
 let group=board.ranks.find(r=>r.j===j),a=[...(group?group.items:board.untagged)].sort((x,y)=>y.bad-x.bad||x.id-y.id)
 openJ=j;proofPage=p
 $('proofTitle').textContent=(group?.label||'未覆盖')+' · '+a.length+' 条'
 $('proofNote').textContent=(board.arch?'编号为原 CSV 数据行序号，从 1 开始，不含表头。'+(sourceText?'正文仅在当前页面显示。':'关联同一份 CSV 才会显示正文。'):'反馈明细中可以修改主题和情绪。')+(group?'取消勾选仅从该主题的排序中排除。':'')
 $('proofList').innerHTML=a.slice(10*p,10*p+10).map(x=>{
  let t=board.arch?sourceText?.[x.id]:x.text
  return '<div class="line"><div class="split"><small>#'+x.id+' · '+esc(x.day||'无日期')+' · '+(board.arch?x.score+' 星':esc(x.product)+' · '+x.mood)+'</small>'+(group?'<label><input type="checkbox" '+(prefs4[group.key+'-'+x.id]?'':'checked')+' onchange="flag4('+x.id+',!this.checked)"> 纳入</label>':'')+'</div>'+(t?'<p>'+esc(t)+'</p>':'')+'</div>'
 }).join('')
 $('prev4').disabled=p<=0;$('next4').disabled=(p+1)*10>=a.length;$('proofNum').textContent=(p+1)+' / '+Math.ceil(a.length/10)
 window.dawn?.proof(p,a.length)
 if(!$('proof4').open)$('proof4').showModal()
}
async function verifyArchive(buf){
 let sum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),x=>x.toString(16).padStart(2,'0')).join('')
 if(sum!==archive4.sha256)throw Error('文件与历史快照不一致，请下载原始 CSV，勿另存为。')
 let data=parseCsv(new TextDecoder().decode(buf)),ix=data[0].indexOf('review')
 if(ix<0||!data[archive4.total])throw Error('文件结构错误')
 return data.map(r=>r[ix]||'')
}
async function attachArchive(f){
 if(!f)return
 if(sourceText){sourceText=null;$('bindText').textContent='关联原始 CSV';return}
 try{
  if(f.size>10000000)throw Error('文件过大')
  sourceText=await verifyArchive(await f.arrayBuffer())
  $('bindText').textContent='解除原文关联'
  toast('已校验原文件，点击主题查看正文')
 }catch(e){toast(e.message)}
}
function exportBoard(){
 let lines=['# 需求优先级', $('source').textContent,board.arch?($('period').value?'月份 2023-'+$('period').value:'2023-05-18 至 2023-06-25')+'\n\n'+archive4.source:'筛选 '+filters.concat('kind6','intent6','search').map(k=>$(k).value).filter(Boolean).join(' / '),
 '本次样本 '+board.data.length+' 条，低星或负面 '+board.bad.length+' 条，未覆盖 '+board.untagged.length+' 条。',$('scope4').textContent,
 '按条数 × 严重度 × 把握度 ÷ 人日排序。参数为主观假设，不能推算受影响人数。',$('leading').textContent+' · '+$('why4').textContent,
 '|主题|低星或需求|纳入|严重度|把握度|人日|得分|已排除编号|\n|---|---:|---:|---:|---:|---:|---:|---|',
 ...board.ranks.map(r=>'|'+[r.label,r.n,r.use.length,r.impact,r.trust+'%',r.days,r.score.toFixed(2),r.items.filter(x=>prefs4[r.key+'-'+x.id]).map(x=>x.id).join('、')||'—'].join('|')+'|')]
 download('InsightFlow-需求排序.md',lines.slice(0,7).join('\n\n')+'\n\n'+lines.slice(7).join('\n')+(board.arch?'':'\n\n## 自动估计与人工设置\n'+board.ranks.map(g=>'### '+g.label+'\n'+why64(g)).join('\n\n')))
}
function metrics4(method){
 let tasks=archive4.scores.filter(s=>s.gold.length),empty=archive4.scores.filter(s=>!s.gold.length)
 let rr=tasks.map(s=>{let p=s[method].findIndex(x=>s.gold.includes(x));return p<0?0:1/(p+1)})
 return {hits:rr.filter(Boolean).length,total:tasks.length,mrr:rr.reduce((a,b)=>a+b,0)/tasks.length,rejections:empty.filter(s=>!s[method].length).length,empty:empty.length}
}
function renderHoldout(){
 let methods=Object.keys(methods4)
 $('holdout').innerHTML='<div class="split"><h2>历史样本 · 三种检索策略</h2><span class="tag">固定留出集 / 离线实测</span></div><p>60 条多语种评论，12 个英文查询。按主题相关性标注，其中 10 题有证据、2 题应返回空。结果独立于工作区筛选。</p><div class="scroll"><table><tr><th>检索方式</th><th>前三命中</th><th>MRR@3</th><th>正确拒答</th></tr>'+methods.map(m=>{let x=metrics4(m);return '<tr><td>'+methods4[m]+'</td><td>'+x.hits+' / '+x.total+'</td><td>'+x.mrr.toFixed(2)+'</td><td>'+x.rejections+' / '+x.empty+'</td></tr>'}).join('')+'</table></div><div class="hint">加入主题词后，多命中 4 道题。但“上传图片”和“响应慢”在留出集中没有相关证据，三种方法仍返回了结果。建议先校准拒答阈值，再用于自动答复。</div><details><summary>展开逐题证据与标注规则</summary><p>前 310 条之外，从含连续三个英文字母且不超过 3 星的评论中固定抽样。由 AI 助手按宽主题单次标注，未经第二人复核。前三命中只需一项同主题，MRR 计算首个相关结果排名倒数的均值，未命中计零。相关主题不保证具体诉求相同。无证据题单算。结果不代表生成回答的准确率。</p><div class="scroll"><table><tr><th>查询 / 同主题数</th>'+methods.map(m=>'<th>'+methods4[m]+'</th>').join('')+'</tr>'+archive4.scores.map((s,i)=>'<tr><td><button class="link" onclick="case4('+i+')">'+esc(s.q)+' · '+s.gold.length+'</button></td>'+methods.map(m=>'<td>'+s[m].map(id=>s.gold.includes(id)?'<strong class="tag 正面">#'+id+'</strong>':'#'+id).join(' ' ).concat(s[m].length?'':'空')+'</td>').join('')+'</tr>').join('')+'</table></div></details>'
}
function case4(i){
 let s=archive4.scores[i],ids=new Set([...s.tfidf,...s.bm25,...s.hybrid,...s.gold])
 $('casebody').innerHTML='<h2>'+esc(s.q)+'</h2><p>'+s.topic+' · 同主题编号 '+(s.gold.join('、')||'无')+'</p>'+(sourceText?'':'<small>在需求排序页关联原始 CSV 后可核对原文。</small>')+[...ids].map(id=>'<div class="line"><b>#'+id+'</b> · '+(s.gold.includes(id)?'同主题':'未标为同主题')+'<p>'+esc(sourceText?.[id]||'')+'</p></div>').join('')
 $('casebox').showModal()
}
const plans4=[
 ['在横屏或大字号下，关键操作可能被遮挡。','比较平板横竖屏、大字号和默认字号，逐一走通首屏到发送消息。','成功发出首条消息的会话 / 尝试发送的会话','竖屏布局异常率'],
 ['验证码未送达、验证页卡住或账户限制，可能分别导致登录失败。','按登录渠道和错误码拆分漏斗，优先复现高频失败路径。比较现有流程与明确告知失败原因、允许重试的原型。','5 分钟内登录成功的去重用户 / 发起登录的去重用户','人均验证码发送次数和异常注册率'],
 ['首屏卡住可能阻断核心任务。','按机型、系统和首次启动状态复现卡顿，区分崩溃和界面无响应。','无崩溃会话 / 全部会话','冷启动耗时 P95'],
 ['长对话时设备发热可能加速退出。','在同一机型、亮度与网络下执行固定轮次对话，记录功耗和温度。','固定任务的平均耗电量','任务耗时和中途退出率'],
 ['订阅后权限没有及时恢复，可能增加投诉。','分别核验付款成功、跨端登录和恢复购买路径。','付款后 5 分钟内权益生效笔数 / 成功付款笔数','重复扣款及退款申请率'],
 ['过时或编造的回答可能降低可信度。','建立有来源和日期的事实题，盲评加入来源提示前后的答案。','事实错误题数 / 已核验题数','拒答率及首字延迟'],
 ['语音识别或播报可能影响连续对话。','按环境噪声、语言和口音分组，执行固定语音任务。','无需手动修正的转写次数 / 总转写次数','端到端延迟'],
 ['历史同步延迟可能让用户误以为内容丢失。','在多设备登录、断网恢复等条件下验证对话能否找回。','成功找回指定对话的任务 / 查找任务','误删除率'],
 ['键盘兼容或选区异常可能打断编辑。','按输入法和系统版本复现输入、选字、复制与发送流程。','无异常完成任务次数 / 输入任务次数','误发送率'],
 ['附件上传失败后缺少可恢复的路径。','按格式、大小与网络分层，比对错误提示和重试流程。','上传并可读取的文件数 / 上传文件数','平均重试次数'],
 ['等待时间过长可能导致用户中断。','按网络和输入长度拆分首字延迟，对比不同等待提示。','首字延迟 P95','错误率和回答质量'],
 ['数据删除入口不易找到，或用户不理解删除范围。','以测试账号验证查找、确认和完成反馈，访谈用户对删除范围的理解。','独立完成指定任务人数 / 测试人数','误操作次数']
]
function showPlan4(){
 const r=board.ranks[0]
 const [hypothesis,task,metric,guard]=schemes5[+board.arch]?['「'+r.label+'」相关问题可能影响用户完成任务，请核查负面反馈与主题的关系。','根据关联反馈划分具体场景，复现最常见的阻断点，比较改进前后完成情况。','独立完成任务人数 / 尝试任务人数','误操作率、任务耗时']:plans4[board.arch?r.j:[9,7,5,2,6,4,8][r.j]]
 const ids=r.use.filter(x=>x.bad).slice(0,8).map(x=>'#'+x.id).join('、')
 $('planBody4').value=['# '+r.label+' · 验证计划', $('source').textContent,board.arch?($('period').value?'2023-'+$('period').value:'2023-05-18 至 2023-06-25')+' · '+archive4.source:'筛选 '+filters.concat('kind6','intent6','search').map(k=>$(k).value).filter(Boolean).join(' / '),
 '## 触发信号',r.n+' / '+r.use.length+' 条主题反馈为'+(board.arch?'低星':'需求')+'，本批共 '+board.data.length+' 条。编号示例 '+ids+'。请抽查原文并记录反例，排除无关条目。',
 '暂定优先级 '+r.n+' × '+r.impact+' × '+r.trust+'% ÷ '+r.days+' = '+r.score.toFixed(2)+'。参数有待研发和业务复核。',
 '## 待验证假设',hypothesis,'## 复现与验证',task,'## 主指标',metric,'## 护栏',guard,
 '## 决策条件','补充基线、最小有意义变化和护栏容忍范围。若无法复现或原因分散，先补访谈和日志；确认问题后再小流量验证。主指标达到预设改善且护栏未超限，才考虑扩大范围。'].join('\n\n')
 $('plan4').showModal()
}
