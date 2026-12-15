// A scheme is a list of plain, editable rules. Never run user-supplied regexes.
const originalTopics=topics.slice()
const catalogs={
 'AI 助手':['回答可信度:幻觉 编造 乱答 答错 不准 事实错误 错误回答','文件解析:文档 上传 文件 附件 PDF 发不上','会话记忆:历史 记忆 忘了 记不住 上下文','语音交互:语音 听写 朗读 方言','输入体验:拼音 选字 输入 字母 打字 汉字','性能问题:太慢 卡顿 闪退 响应 转圈','账号登录:登录 验证码 微信 授权','订阅付费:会员 扣费 订阅 退款'],
 '社交媒体':['内容推荐:推荐 信息流 刷到 重复内容','消息通知:私信 消息 通知 提醒','互动体验:点赞 评论 转发 关注','隐私保护:隐私 拉黑 屏蔽 骚扰','发帖体验:发布 发帖 草稿 笔记','搜索体验:搜索 搜不到 关键词'],
 '短视频':['播放体验:播放 卡顿 画质 清晰度 缓冲','内容推荐:推荐 重复 刷到 不感兴趣','广告体验:广告 开屏 弹窗 营销','拍摄剪辑:拍摄 剪辑 滤镜 特效','直播体验:直播 主播 直播间','互动体验:评论 弹幕 点赞'],
 '电商购物':['物流配送:快递 发货 物流 配送 到货 派送','退款售后:退款 退货 换货 售后 返修','商品质量:质量 破损 假货 色差 瑕疵','价格优惠:优惠券 价格 涨价 降价 促销 满减','支付结算:支付 付款 结算 扣款','客服响应:客服 人工服务 没人回'],
 '本地生活':['配送时效:骑手 送达 超时 配送 外卖','商家服务:商家 服务态度 店员','餐品质量:口味 餐品 卫生 不新鲜 漏餐','退款售后:退款 售后 补偿 取消订单','团购核销:团购 核销 兑换 券','地址定位:定位 地址 导航'],
 '教育学习':['课程内容:讲解 课程 讲义 知识点','学习进度:进度 打卡 学习记录','练习测验:作业 刷题 测验 错题 题库','课堂体验:直播 回放 字幕 音频','答疑服务:答疑 老师 辅导','付费退课:退课 学费 续费'],
 '办公效率':['协同编辑:协作 协同 编辑 共享 权限','同步存储:同步 丢失 保存 备份 云端','文档导出:导出 格式 打印 PDF','任务管理:待办 任务 提醒 日历 日程','输入体验:输入法 拼音 输入框 键盘 选字','稳定性:闪退 卡死 崩溃 响应慢']
}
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
  if(!originalTopics.includes(x.origin5))x.origin5=originalTopics.includes(x.topic)?x.topic:topicOf(x.text)
  x.fixed5=x.fixed5===true
 }
 epoch5++
}
function snapshot5(){return {own:schemes5[0],hist:schemes5[1],matches:extra5}}
function manual5(x,rules,keep){
 if(!keep||!x.fixed5)return null
 if(x.topic==='其他')return '其他'
 let j=draft5.findIndex(r=>r.from5?.includes(x.topic))
 return rules[j]?.name||rules.find(r=>r.name===x.topic)?.name
}
function classify5(x,rules,keep){
 let manual=manual5(x,rules,keep)
 if(manual)return manual
 let text=x.text.toLowerCase(),base=originalTopics.indexOf(x.origin5)
 return (rules.find(r=>r.keys.some(k=>text.includes(k)))||rules.find(r=>r.base.includes(base)))?.name||'其他'
}
function historyTags5(id,tags,rules=schemes5[1],extras=extra5){
 if(!rules)return tags
 return rules.flatMap((r,j)=>r.base.some(i=>tags.includes(i))||extras[id]?.includes(j)?[j]:[])
}
function calc5(rules,h,keep){
 let counts=rules.map(()=>0),examples=rules.map(()=>[]),missing=0,extra={},assigned=[]
 let add=(id,list)=>{
  if(!list.length)missing++
  for(let i of list){counts[i]++;if(examples[i].length<3)examples[i].push('#'+id)}
 }
 if(h){
  let map=rules.map(r=>schemes5[1]?.findIndex(p=>p.keys.length&&p.keys.join(',')===r.keys.join(','))??-1)
  if(!sourceText&&rules.some((r,i)=>r.keys.length&&map[i]<0))throw Error('新关键词需要正文。请先关联原始 CSV，或改用工作区反馈。')
  for(let [id,,,tags] of archive4.data){
   let t=sourceText?.[id]?.toLowerCase()
   let a=rules.flatMap((r,j)=>(t!=null?r.keys.some(k=>t.includes(k)):extra5[id]?.includes(map[j]))?[j]:[])
   if(a.length)extra[id]=a
   add(id,historyTags5(id,tags,rules,extra))
  }
 }else{
  let labels=rules.map(r=>r.name)
  for(let x of all){
   let v=classify5(x,rules,keep),i=labels.indexOf(v)
   assigned.push(v);add(x.id,i<0?[]:[i])
  }
 }
 return {assigned,counts,examples,missing,extra}
}
function closeThemes(){epoch5++;clearTimeout(previewTimer5);$('themeBox').close()}
function openThemes(h=currentPage===6&&isArchive()){
 epoch5++;hist5=h;aiBatch5=[];draft5=clone5(schemes5[+h]||defaults5(h))
 draft5.forEach(r=>r.from5=[r.name])
 $('themeScope').textContent=h?'历史样本 · 2,030 条 · 多标签，修改仅影响历史排序':'工作区 · '+name+' · 全部 '+all.length+' 条，应用后清除主题筛选'
 $('rawLink').href=archive4.source
 $('themeGate').hidden=!(h&&!sourceText)
 $('tKeep').hidden=h;$('keep5').checked=true
 $('matchNote').textContent=h?'原分组保留已有命中，可补充关键词。多个关键词用逗号隔开。':'逗号分隔关键词，命中任意一词即可。按列表顺序取第一个匹配，优先于原分组。无匹配归入「其他」。'
 $('themeMsg').textContent=''
 $('newTopic').disabled=h&&!sourceText
 $('sendBtn5').disabled=false
 themeTab(0);drawRules5()
 if(!$('themeBox').open)$('themeBox').showModal()
}
function themeTab(i){
 stage5=i
 for(let j=0;j<3;j++)$('tab'+j).className=i===j?'on':''
 $('tp1').hidden=i!==1;$('tp2').hidden=i!==2
 $('industryGrid').innerHTML=Object.entries(catalogs).map(([n,a],j)=>'<button '+(hist5&&!sourceText?'disabled':'')+' onclick="chooseIndustry('+j+')">'+n+'<small>'+a.slice(0,2).map(x=>x.split(':')[0]).join(' · ')+'</small></button>').join('')
 $('tp2').querySelector('button').disabled=hist5&&!sourceText
 $('consent5').hidden=true
}
function chooseIndustry(j){
 let k=Object.keys(catalogs)[j]
 draft5=catalogs[k].map(s=>{let [name,w]=s.split(':');return {name,keys:w.split(' '),base:[]}})
 drawRules5();$('themeMsg').textContent='已预览「'+k+'」，尚未应用。'
}
function resetDraft(){draft5=defaults5(hist5);drawRules5()}
function appendTheme(){
 if(draft5.length>=30)return $('themeMsg').textContent='最多 30 个主题。'
 draft5.push({name:'',keys:[],base:[]});drawRules5()
 $('fields5').lastElementChild.querySelector('input').focus()
}
function dropRule5(i){draft5.splice(i,1);drawRules5()}
function merge5(i,j){
 if(j===''||i===+j)return
 let to=draft5[j],from=draft5[i]
 to.from5=[...(to.from5||[]),...(from.from5||[])]
 to.keys=[...new Set([...to.keys,...from.keys])];to.base.push(...from.base)
 dropRule5(i)
}
function updateRule5(i,k,v){
 draft5[i][k]=k==='keys'?v.split(/[,，、;；\n]+/).map(s=>s.trim()).filter(Boolean):v.trim()
 invalidateAI5()
 clearTimeout(previewTimer5);previewTimer5=setTimeout(preview5,240)
}
function invalidateAI5(){
 epoch5++;$('consent5').hidden=true;$('rename5').disabled=true;$('sendBtn5').disabled=false
}
function drawRules5(){
 invalidateAI5()
 $('draftTitle').textContent='主题草稿 · '+draft5.length
 $('fields5').innerHTML=draft5.map((r,i)=>{
  let origin=r.base.map(k=>defaults5(hist5)[k].name).join('、')
  return '<div class="rule5"><input aria-label="主题名 '+(i+1)+'" placeholder="主题名称" maxlength="24" value="'+esc(r.name)+'" oninput="updateRule5('+i+',\'name\',this.value)" onchange="syncMerges5()"><input aria-label="关键词 '+(i+1)+'" placeholder="'+(origin?'原分组：'+esc(origin)+'（可补充词）':'关键词，如：物流，快递，发货')+'" '+(hist5&&!sourceText?'disabled':'')+' value="'+esc(r.keys.join('，'))+'" oninput="updateRule5('+i+',\'keys\',this.value)"><button class="link" id="hits5-'+i+'" onclick="showExample5('+i+')">—</button><select aria-label="合并主题 '+(i+1)+'" id="merge5-'+i+'" onchange="merge5('+i+',this.value)"></select><button class="link" onclick="dropRule5('+i+')">删除</button><small id="example5-'+i+'"></small></div>'
 }).join('')
 syncMerges5();preview5()
}
function syncMerges5(){
 draft5.forEach((r,i)=>$('merge5-'+i).innerHTML='<option value="">合并到</option>'+draft5.map((x,j)=>j===i?'':'<option value="'+j+'">'+esc(x.name)+'</option>').join(''))
}
function preview5(){
 clearTimeout(previewTimer5)
 $('apply5').disabled=true;$('themeMsg').textContent=''
 try{
  let rules=normalize5(draft5,hist5),result=calc5(rules,hist5,$('keep5').checked),n=hist5?archive4.data.length:all.length
  let prior=hist5?archive4.data.filter(([id,,,tags])=>!historyTags5(id,tags).length).length:all.filter(x=>x.topic==='其他').length
  result.counts.forEach((v,i)=>{
   $('hits5-'+i).textContent=v+' 条';$('hits5-'+i).title=result.examples[i].join('、')||'未命中'
   $('example5-'+i).textContent=''
  })
  $('metrics5').textContent='覆盖率 '+pct(n-prior,n)+' → '+pct(n-result.missing,n)+'　·　待归类 '+prior+' → '+result.missing+' 条　·　点击条数查看样例'
  $('apply5').disabled=false
  return {rules,result}
 }catch(e){$('metrics5').textContent=e.message;draft5.forEach((r,i)=>$('hits5-'+i).textContent='—')}
}
function showExample5(i){
 let el=$('example5-'+i)
 if(el.textContent){el.textContent='';return}
 let preview=preview5();if(!preview)return
 el.textContent=preview.result.examples[i].map(k=>{
  let id=Number(k.slice(1))
  return k+' '+((hist5?sourceText?.[id]:all[id-1].text)||'关联原始 CSV 后查看正文').slice(0,85)
 }).join('　')||'暂无匹配，请检查关键词。'
}
function applyThemes(){
 let preview=preview5();if(!preview)return
 let {rules,result}=preview,h=hist5,old=schemes5[+h]||defaults5(h),prefix=h?'h':'a'
 let prev=prefs4
 prefs4=Object.fromEntries(Object.entries(prev).filter(([k])=>!k.startsWith(prefix)))
 rules.forEach((r,j)=>{
  let i=old.findIndex(o=>JSON.stringify(o.base)===JSON.stringify(r.base)&&o.keys.join(',')===r.keys.join(','))
  if(i<0)return
  for(let [k,v] of Object.entries(prev))if(k.split('-')[0]===prefix+i)prefs4[prefix+j+k.slice((prefix+i).length)]=v
 })
 schemes5[+h]=JSON.stringify(rules)===JSON.stringify(defaults5(h))?null:rules
 if(h)extra5=result.extra
 else{
  topics.splice(0,topics.length,...rules.map(x=>x.name),'其他')
  all.forEach((x,i)=>{x.fixed5=!!manual5(x,rules,$('keep5').checked);x.topic=result.assigned[i]})
  $('topic').innerHTML='<option value="">全部主题</option>'+options(topics);$('topic').value=''
 }
 closeThemes();$('boardData').value=h?'archive':'own'
 if(!h){refresh();compareVersions()}
 page(6);toast('已应用 '+rules.length+' 个主题。规则有变的主题使用默认评分参数。')
}
