
// Domain features are explainable priors. The latent basis is fitted on the active corpus only.
const intents=[
 ['中文输入异常','界面体验',/输入法|拼音|打字|汉字|中英文|候选词|混入.*字母|上屏|选字|键盘|英文混|敲字|码字|多出字母|输入框|夹杂.*字母|英文.*字母/],
 ['登录与授权','账号与付费',/微信|登录|登陆|扫码|验证码|登不上|进不去账号/],
 ['优惠领取与核销','账号与付费',/优惠|免单|抵扣|活动券|领券/],
 ['多轮对话连续性','记忆与历史',/前文|上下文|忘了|记忆|记不住|新会话|追问|健忘|重复介绍/],
 ['历史记录找回','记忆与历史',/历史|旧对话|记录|找回聊天/],
 ['文件上传与解析','文件处理',/文件|文档|附件|上传|PDF|传不上|发不上|传不了|导入/i],
 ['回答可信度','回答质量',/幻觉|编造|虚构|不真实|事实错误|答错|错误回答|瞎编|乱答|胡说|造假|不靠谱/],
 ['语音识别与朗读','语音交互',/听不懂|语音|音色|方言|转写|朗读|口音|听写/],
 ['响应速度','速度与稳定性',/响应|慢|迟缓|加载|卡顿|转圈|延迟|一直等|半天/],
 ['客户端稳定性','速度与稳定性',/闪退|崩溃|白屏|自动退出|强退/],
 ['模型选择','回答质量',/专家模式|切换模型|手选|模式合并|思考模式/],
 ['创作迭代限制','其他',/修改次数|修改限制|限制修改|多次修改|反复修改/],
 ['订阅与扣款','账号与付费',/会员|扣款|扣费|扣钱|订阅|退款|退钱|续费/],
 ['阅读与显示','界面体验',/字体|字号|暗色|夜间|深色|护眼/],
 ['智能体管理','其他',/智能体|agent/i]
]
const intentOf=t=>intents.findIndex(x=>x[2].test(t))
const dot=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s}
function unit(a){let d=Math.sqrt(dot(a,a))||1;for(let i=0;i<a.length;i++)a[i]/=d;return a}
function features(s){
 let t=s.toLowerCase().slice(0,420).replace(/[^\u3400-\u9fffa-z0-9]/g,'')
 let f=new Map
 for(let g of grams(t))if(g&&!/^(希望|不能|还是|可以|用户|时候|出现|感觉|没有|问题|使用|无法|完成|需要|正常|已经|总是|不了|遇到|一个|这个|非常|只能|之后|真的)$/.test(g))f.set(g,1)
 const id=intentOf(s)
 if(id>=0)f.set('@'+id,Math.max(3,Math.sqrt(f.size)*1.2))
 return f
}
function latent(rows){
 // Seeded block power iteration for the right singular subspace of normalized feature rows.
 let freq=new Map
 for(let x of rows)for(let k of features(x.text).keys())freq.set(k,1+(freq.get(k)||0))
 let keys=[...freq.keys()].sort((a,b)=>freq.get(b)-freq.get(a)).slice(0,10000),m=keys.length
 let ix=new Map(keys.map((k,i)=>[k,i]))
 function sparse(t){
  let a=[],n=0
  for(let [k,v] of features(t))if(ix.has(k)){
   let z=v*(1+Math.log((rows.length+1)/(1+freq.get(k))))*(k.startsWith('@')?1.55:1)
   n+=z*z;a.push([ix.get(k),z])
  }
  for(let p of a)p[1]/=Math.sqrt(n)||1
  return a
 }
 let x=rows.map(r=>sparse(r.text)),d=Math.min(24,Math.max(2,Math.ceil(rows.length*.65)),m,rows.length)
 let seed=827
 let rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5
 let basis=[]
 for(let j=0;j<d;j++){
  let b=Float64Array.from({length:m},rnd)
  for(let iter=0;iter<5;iter++){
   let c=new Float64Array(m)
   for(let a of x){
    let s=0;for(let [i,w] of a)s+=b[i]*w
    for(let [i,w] of a)c[i]+=s*w
   }
   for(let v of basis){let alpha=dot(v,c);for(let k=0;k<m;k++)c[k]-=alpha*v[k]}
   if(dot(c,c)<1e-15){b=null;break}
   b=unit(c)
  }
  if(b)basis.push(b)
 }
 function project(a){return unit(Float64Array.from(basis,v=>a.reduce((s,[i,w])=>s+v[i]*w,0)))}
 return {kind:'LSA',vectors:x.map(project),query:t=>project(sparse(t)),dim:basis.length}
}
function clusters(rows,model,threshold=.5){
 let groups=[],vs=model.vectors
 if(!vs.length)return []
 for(let i=0;i<rows.length;i++){
  let v=vs[i],id=intentOf(rows[i].text),best=-1,match=null
  for(let g of groups){
   let sim=dot(v,g.center)
   if(id>=0&&id===g.intent)sim=.6*sim+.4
   else if(id!==g.intent)continue
   else if(model.kind==='BGE')sim-=.18
   if(sim>best){best=sim;match=g}
  }
  if(!match||best<threshold){
   match={items:[],intent:id,sum:new Float64Array(v.length),center:v}
   groups.push(match)
  }
  match.items.push(rows[i])
  for(let j=0;j<v.length;j++)match.sum[j]+=v[j]
  match.center=unit(match.sum.slice())
 }
 for(let g of groups){
  let counts=new Map
  for(let x of g.items)for(let w of features(x.text).keys())if(!w.startsWith('@'))counts.set(w,1+(counts.get(w)||0))
  let common=[...counts].sort((a,b)=>b[1]-a[1]).filter(a=>a[1]>1).slice(0,3).map(a=>a[0])
  g.title=intents[g.intent]?.[0]||common.join(' / ')||g.items[0].text.slice(0,15)
  g.n=neg(g.items)
 }
 return groups.sort((a,b)=>b.n-a.n||b.items.length-a.items.length)
}
async function denseSearch(q,rows,model){
 let v=await model.query(q),sparse=new Map(searchDocs(rows,q).map(o=>[o.x.id,o.score]))
 let queryIntent=intentOf(q),pieces=[...grams(q)].filter(g=>!['修改','设置','如何','打开','反馈','无法','没有','不能','问题','为什么','失败','使用','出现','希望','还有','需要','用户','这个','重复'].includes(g))
 let order=rows.map((x,i)=>{
  let sim=dot(v,model.vectors[i]),kw=Math.min(1,sparse.get(x.id)||0)
  let boost=queryIntent>=0&&queryIntent===intentOf(x.text)
  let score=.65*sim+.35*kw+(boost ? .25 : 0)
  let lexical=pieces.some(w=>x.text.toLowerCase().includes(w))
  let allowed=boost||(queryIntent>=0 ? lexical&&sim>.65 : lexical||model.kind==='BGE'&&sim>.65)
  return {x,sim,score,kw,allowed,boost}
 })
 return order.filter(a=>a.allowed&&(a.boost||a.sim>=(model.kind==='BGE'?.46:.32)||a.kw>.12)).sort((a,b)=>b.score-a.score).slice(0,8)
}
