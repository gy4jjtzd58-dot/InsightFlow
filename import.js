const mapWords={"文件处理": "文件 附件 上传 下载 pdf 文档 导入 导出 表格", "记忆与历史": "记忆 历史 上下文 记不住 忘 记录 记得 聊天窗口", "回答质量": "回答 幻觉 编造 胡说 出错 乱编 准确 错误 答案 数学 事实 计算", "速度与稳定性": "速度 慢 卡顿 闪退 延迟 转圈 崩溃 卡死 流畅 响应 快", "语音交互": "语音 朗读 口音 听写 音色 录音 麦克风", "账号与付费": "登录 会员 收费 价格 付费 额度 退款 订阅 账号 扣费 充值 广告", "界面体验": "界面 按钮 颜色 操作 布局 广告 字体 夜间 搜索", "其他": ""},suggestions=["按文件格式和大小复现，增加失败原因与重试入口，跟踪上传成功率。", "区分跨会话记忆与历史检索，验证用户能否找回上次对话。", "抽取争议回答建立回归题集，对比修复前后的事实错误率。", "按机型和版本核查日志，观察首字延迟和崩溃率。", "按口音和噪声分组复测，跟踪转写错误率。", "逐步复核登录或订阅流程，确认费用提示与恢复入口清晰。", "邀请用户复走高频任务，记录误触和完成时间。", "人工复核原话，判断是否需要新增分类。"]
function categories(t){return Object.keys(mapWords).filter(k=>mapWords[k]&&mapWords[k].split(' ').some(z=>t.toLowerCase().includes(z)))}
function guess(t,s){return s?s<3?'负面':s>3?'正面':'中性':/失败|无法|不能|不了|卡顿|太慢|闪退|崩溃|乱编|错误|丢失|不准|差劲|垃圾|失望|难用|不好|很慢|没法|太贵|糟糕|不行|忘了|记不住|找不到|扣错|不满意|太多|出错|卡死|不稳定|打不开|报错|bad|fail/i.test(t)?'负面':/满意|喜欢|好用|不错|方便|准确|优秀|清晰|流畅|自然|很快|太棒|赞|很棒|稳定|good|love/i.test(t)?'正面':'中性'}
function parseCsv(t){
let a=[],r=[],s='',quote=false,sep=t.split('\n')[0].includes('\t')?'\t':','
for(let i=0;i<=t.length;i++){let c=t[i]??'\n'
if(c==='"'){if(quote&&t[i+1]==='"'){s+='"';i++}else quote=!quote}
else if(!quote&&(c===sep||c==='\n')){r.push(s.trim());s='';if(c==='\n'){a.push(r);r=[]}}
else s+=c}return a}
async function xlsx(buf){
const view=new DataView(buf),u=i=>view.getUint16(i,true),v=i=>view.getUint32(i,true),str=(i,n)=>new TextDecoder().decode(new Uint8Array(buf,i,n))
let end=buf.byteLength-22;while(end>=0&&v(end)!==0x06054b50)end--
if(end<0)throw Error('无效 Excel 文件')
let xml={},j=v(end+16),total=0
for(let i=0;i<u(end+10);i++){
let path=str(j+46,u(j+28)),p=v(j+42),size=v(j+20),method=u(j+10);total+=v(j+24)
if(total>40000000)throw Error('Excel 超过 40 MB')
j+=46+u(j+28)+u(j+30)+u(j+32)
if(path!=='xl/sharedStrings.xml'&&!/^xl\/worksheets\/sheet\d+\.xml$/.test(path))continue
if(path!=='xl/sharedStrings.xml'&&xml.sheet)continue
let src=new Blob([buf.slice(p+30+u(p+26)+u(p+28),p+30+u(p+26)+u(p+28)+size)]).stream()
if(method===8)src=src.pipeThrough(new DecompressionStream('deflate-raw'))
xml[path.includes('sharedStrings')?'dict':'sheet']=new DOMParser().parseFromString(await new Response(src).text(),'application/xml')
}
let dict=Array.from(xml.dict?.querySelectorAll('si')||[],s=>s.textContent)
return Array.from(xml.sheet.querySelectorAll('row'),row=>{let a=[]
for(let c of row.querySelectorAll('c')){let col=0;for(let l of c.getAttribute('r').match(/[A-Z]+/)[0])col=col*26+l.charCodeAt(0)-64
let t=c.querySelector('v')?.textContent??c.querySelector('is')?.textContent??''
a[col-1]=c.getAttribute('t')==='s'?dict[+t]:t}return a})}
function table(a){
let head=Array.from(a.shift()||[],s=>String(s||'').toLowerCase().trim()),rows=[],skip=0,seen=new Set
let index=s=>head.findIndex(h=>s.split(' ').includes(h))
let cols=['评论 评论内容 内容 用户评论 反馈 反馈内容 评价 评价内容 text content review comment feedback','评分 星级 分数 score rating stars','时间 日期 评论时间 date time','版本 版本号 version','产品 应用 product app','主题','情绪'].map(index)
if(cols[0]<0)throw Error('请将评论列命名为「评论内容」')
for(let row of a){let [t,s,d,v,p,tag,m]=cols.map(i=>String(row[i]??'').trim().slice(0,3000));if(!t)continue
if(rows.length>=10000)throw Error('每次限 1 万条')
let id=JSON.stringify([t.toLowerCase().replace(/\s/g,''),v,p,d]);if(seen.has(id)){skip++;continue}seen.add(id)
if(/^\d{5}(\.\d+)?$/.test(d))d=new Date((Math.floor(+d)-25569)*86400000).toISOString().slice(0,10)
d=d.split(/[ T]/)[0].replaceAll('/','-');if(!/^\d{4}-\d\d?-\d\d?$/.test(d))d=''
else d=d.split('-').map(z=>z.padStart(2,'0')).join('-')
s=/^[1-5](\.0)?星?$/.test(s)?+s[0]:0
rows.push({id:rows.length+1,text:t,score:s,day:d,version:v,product:p,topic:originalTopics.includes(tag)?tag:topicOf(t),mood:moods.includes(m)?m:moodOf(t,s)})}
if(!rows.length)throw Error('没有有效评论');return {rows,skip}}
let currentPayload=''
async function api(path,b){
if(path==='status')return {connected:false}
if(path==='demo')return table(parseCsv(sampleText))
if(path==='paste')return table([['评论内容'],...b.text.split('\n').map(t=>[t])])
if(path==='upload'){if(b.size>24000000)throw Error('限 24 MB');let data=await b.arrayBuffer()
if(b.name.toLowerCase().endsWith('.xlsx'))return table(await xlsx(data))
let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(data)}catch{t=new TextDecoder('gb18030').decode(data)}return table(parseCsv(t))}
if(path==='ask')return investigate(b.rows,b.q)
}
const demoBase={"rows": [{"id": 1, "text": "上传PDF到一半就失败了", "score": 1, "day": "2026-11-01", "version": "2.1", "product": "小舟", "topic": "文件处理", "mood": "负面"}, {"id": 2, "text": "语音听起来很自然", "score": 5, "day": "2026-11-01", "version": "2.1", "product": "小舟", "topic": "语音交互", "mood": "正面"}, {"id": 3, "text": "回答很清晰", "score": 5, "day": "2026-11-01", "version": "2.1", "product": "小舟", "topic": "回答质量", "mood": "正面"}, {"id": 4, "text": "希望可以搜索历史对话", "score": 3, "day": "2026-11-02", "version": "2.1", "product": "小舟", "topic": "记忆与历史", "mood": "中性"}, {"id": 5, "text": "登录收不到验证码", "score": 2, "day": "2026-11-02", "version": "2.1", "product": "小舟", "topic": "账号与付费", "mood": "负面"}, {"id": 6, "text": "界面改得很清爽", "score": 5, "day": "2026-11-02", "version": "2.1", "product": "小舟", "topic": "界面体验", "mood": "正面"}, {"id": 7, "text": "响应速度很快", "score": 5, "day": "2026-11-03", "version": "2.1", "product": "小舟", "topic": "速度与稳定性", "mood": "正面"}, {"id": 8, "text": "导入文件很方便", "score": 4, "day": "2026-11-03", "version": "2.1", "product": "小舟", "topic": "文件处理", "mood": "正面"}, {"id": 9, "text": "长对话总是忘了之前的要求", "score": 2, "day": "2026-11-03", "version": "2.1", "product": "小舟", "topic": "记忆与历史", "mood": "负面"}, {"id": 10, "text": "数学答案准确", "score": 4, "day": "2026-11-04", "version": "2.1", "product": "小舟", "topic": "回答质量", "mood": "正面"}, {"id": 11, "text": "上传文件以后总是转圈", "score": 2, "day": "2026-11-04", "version": "2.1", "product": "小舟", "topic": "文件处理", "mood": "负面"}, {"id": 12, "text": "想要更多音色", "score": 3, "day": "2026-11-04", "version": "2.1", "product": "小舟", "topic": "语音交互", "mood": "中性"}, {"id": 13, "text": "升级后上传不了大文件", "score": 1, "day": "2026-11-05", "version": "2.2", "product": "小舟", "topic": "文件处理", "mood": "负面"}, {"id": 14, "text": "希望下载能支持更多格式", "score": 3, "day": "2026-11-05", "version": "2.2", "product": "小舟", "topic": "文件处理", "mood": "中性"}, {"id": 15, "text": "语音输入识别很准", "score": 5, "day": "2026-11-05", "version": "2.2", "product": "小舟", "topic": "语音交互", "mood": "正面"}, {"id": 16, "text": "历史记录突然找不到了", "score": 1, "day": "2026-11-06", "version": "2.2", "product": "小舟", "topic": "记忆与历史", "mood": "负面"}, {"id": 17, "text": "切到新窗口就记不住我了", "score": 2, "day": "2026-11-06", "version": "2.2", "product": "小舟", "topic": "记忆与历史", "mood": "负面"}, {"id": 18, "text": "文档解析失败没有原因提示", "score": 1, "day": "2026-11-06", "version": "2.2", "product": "小舟", "topic": "文件处理", "mood": "负面"}, {"id": 19, "text": "希望增加夜间模式", "score": 3, "day": "2026-11-07", "version": "2.2", "product": "小舟", "topic": "界面体验", "mood": "中性"}, {"id": 20, "text": "处理表格比之前好用", "score": 4, "day": "2026-11-07", "version": "2.2", "product": "小舟", "topic": "文件处理", "mood": "正面"}, {"id": 21, "text": "回答里面的论文是编造的", "score": 1, "day": "2026-11-07", "version": "2.2", "product": "小舟", "topic": "回答质量", "mood": "负面"}, {"id": 22, "text": "语音朗读很流畅", "score": 5, "day": "2026-11-08", "version": "2.2", "product": "小舟", "topic": "速度与稳定性", "mood": "正面"}, {"id": 23, "text": "附件超过十兆就打不开", "score": 1, "day": "2026-11-08", "version": "2.2", "product": "小舟", "topic": "文件处理", "mood": "负面"}, {"id": 24, "text": "PDF上传失败还要重新选", "score": 2, "day": "2026-11-08", "version": "2.2", "product": "小舟", "topic": "文件处理", "mood": "负面"}, {"id": 25, "text": "账号登录很方便", "score": 4, "day": "2026-11-01", "version": "1.8", "product": "星笺", "topic": "账号与付费", "mood": "正面"}, {"id": 26, "text": "回答经常有事实错误", "score": 2, "day": "2026-11-02", "version": "1.8", "product": "星笺", "topic": "回答质量", "mood": "负面"}, {"id": 27, "text": "记录同步很快", "score": 4, "day": "2026-11-03", "version": "1.8", "product": "星笺", "topic": "记忆与历史", "mood": "正面"}, {"id": 28, "text": "希望能调整字体", "score": 3, "day": "2026-11-04", "version": "1.8", "product": "星笺", "topic": "界面体验", "mood": "中性"}, {"id": 29, "text": "语音转写有时候不准", "score": 2, "day": "2026-11-05", "version": "1.9", "product": "星笺", "topic": "语音交互", "mood": "负面"}, {"id": 30, "text": "响应太慢了", "score": 2, "day": "2026-11-06", "version": "1.9", "product": "星笺", "topic": "速度与稳定性", "mood": "负面"}, {"id": 31, "text": "文件预览很清晰", "score": 5, "day": "2026-11-07", "version": "1.9", "product": "星笺", "topic": "文件处理", "mood": "正面"}, {"id": 32, "text": "回答详细很有帮助", "score": 5, "day": "2026-11-08", "version": "1.9", "product": "星笺", "topic": "回答质量", "mood": "正面"}], "skip": 0}
const sampleText="评论内容,评分,日期,版本,产品\n上传PDF到一半就失败了,1,2026-11-01,2.1,小舟\n语音听起来很自然,5,2026-11-01,2.1,小舟\n回答很清晰,5,2026-11-01,2.1,小舟\n希望可以搜索历史对话,3,2026-11-02,2.1,小舟\n登录收不到验证码,2,2026-11-02,2.1,小舟\n界面改得很清爽,5,2026-11-02,2.1,小舟\n响应速度很快,5,2026-11-03,2.1,小舟\n导入文件很方便,4,2026-11-03,2.1,小舟\n长对话总是忘了之前的要求,2,2026-11-03,2.1,小舟\n数学答案准确,4,2026-11-04,2.1,小舟\n上传文件以后总是转圈,2,2026-11-04,2.1,小舟\n想要更多音色,3,2026-11-04,2.1,小舟\n升级后上传不了大文件,1,2026-11-05,2.2,小舟\n希望下载能支持更多格式,3,2026-11-05,2.2,小舟\n语音输入识别很准,5,2026-11-05,2.2,小舟\n历史记录突然找不到了,1,2026-11-06,2.2,小舟\n切到新窗口就记不住我了,2,2026-11-06,2.2,小舟\n文档解析失败没有原因提示,1,2026-11-06,2.2,小舟\n希望增加夜间模式,3,2026-11-07,2.2,小舟\n处理表格比之前好用,4,2026-11-07,2.2,小舟\n回答里面的论文是编造的,1,2026-11-07,2.2,小舟\n语音朗读很流畅,5,2026-11-08,2.2,小舟\n附件超过十兆就打不开,1,2026-11-08,2.2,小舟\nPDF上传失败还要重新选,2,2026-11-08,2.2,小舟\n账号登录很方便,4,2026-11-01,1.8,星笺\n回答经常有事实错误,2,2026-11-02,1.8,星笺\n记录同步很快,4,2026-11-03,1.8,星笺\n希望能调整字体,3,2026-11-04,1.8,星笺\n语音转写有时候不准,2,2026-11-05,1.9,星笺\n响应太慢了,2,2026-11-06,1.9,星笺\n文件预览很清晰,5,2026-11-07,1.9,星笺\n回答详细很有帮助,5,2026-11-08,1.9,星笺\n"
