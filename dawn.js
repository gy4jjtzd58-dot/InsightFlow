/* Adapted from DawnUI (csuyincs-creator/dawnui @ adbee9041d7f74d7f44da250656eef1cdcaa86be)
Required Notice: Copyright 2026 清晨方白晓 (Fang Baixiao in the morning)
https://polyformproject.org/licenses/noncommercial/1.0.0
*/
// The curves are decorative. Only the text and the table represent scores.
document.querySelector('.focus4').insertAdjacentHTML('afterbegin','<svg aria-hidden="true" class="waves" viewBox="0 0 570 140" preserveAspectRatio="none">'+Array.from({length:26},(_,i)=>'<path d="M0 '+(140+i*2)+' C170 '+(110-i*2)+' 178 '+(5+i*6)+' 325 '+(63+i*2)+' S465 '+(125-i*5)+' 600 '+(-45+i*5)+'"/>').join('')+'</svg>')
const one=(sel,root=document)=>root.querySelector(sel), many=(sel,root=document)=>[...root.querySelectorAll(sel)]
const make=(tag,cls='',html='')=>{const node=document.createElement(tag);node.className=cls;node.innerHTML=html;return node}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const button=(label,html,fn,cls='')=>{let b=make('button',cls,html);b.title=label;b.setAttribute('aria-label',label);b.onclick=fn;return b}
const wrap=(el,cls)=>{const w=make('div',cls);el.before(w);w.append(el);return w}
const watch=(el,fn,options={childList:true})=>{new MutationObserver(fn).observe(el,options);fn()}
const head=one('header'),navItems=many('nav button'), labels=navItems.map(b=>b.textContent)
for(const [k,path] of Object.entries({
  dash:'M3 3h7v10H3zM14 3h7v6h-7zM3 17h7v4H3zM14 13h7v8h-7z',
  chat:'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 3v-3a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM7 9h10M7 13h6',
  ai:'M10 3q1 9 9 10-8 1-9 9-1-8-8-9 7-1 8-10zM19 2v6M16 5h6',
  compare:'M5 5h14l-3-3M19 19H5l3 3M4 15v-4M10 15V9M16 15v-3',
  test:'M9 3h6M10 3v6l-6 10q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8',
  desk:'M4 4h16v16H4zM9 4v16M13 9h4M13 13h3',
  rank:'M4 6h16M4 12h11M4 18h6',
  save:'M5 3h12l4 4v14H3V3zM8 3v6h8V3M8 21v-7h8v7',
  tune:'M3 7h3m4 0h11M3 17h10m4 0h4M6 5h4v4H6zM13 15h4v4h-4z',
  box:'M4 6l8-4 8 4v12l-8 4-8-4zM4 6l8 5 8-5m-8 5v11',
  flag:'M12 4L2 20h20zM12 10v4m0 3v.2',
  goal:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5m0 5 9-9m-4 0h4v4',
  time:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
  undo:'M3 10a9 9 0 1 1 2 8M3 4v6h6'
}))ICONS[k]='<path d="'+path+'"/>'
const glyphs=['dash','chat','rank','ai','desk'],ico=k=>icon(k,18,{sw:1.75})
const decorate=(b,k)=>{if(!one('svg',b))b.insertAdjacentHTML('afterbegin',ico(k))}
navItems.forEach((b,i)=>{b.title=labels[i];b.setAttribute('aria-label',labels[i]);decorate(b,glyphs[i])})
head.classList.add('e8-sb')
const logo=one('.logo')
logo.innerHTML='<svg width="34" height="34" viewBox="0 0 34 34"><rect width="34" height="34" rx="11" fill="#6053eb"/><path d="M7 22Q10 11 15 16T27 9M7 27Q10 16 15 21T27 14" fill="none" stroke="white" stroke-width="2.6" stroke-linecap="round"/><circle cx="10" cy="9" r="2.6" fill="#ffcb85"/></svg><span>InsightFlow</span>'
const toggle=button('收起或展开侧栏','<b><i></i></b>',()=>{head.classList.toggle('mini');document.body.classList.toggle('compact');toggle.setAttribute('aria-expanded',String(!head.classList.contains('mini')))},'e8-sb-top')
toggle.setAttribute('aria-expanded','true')
logo.append(toggle)
watch($('config'),()=>decorate($('config'),'cloud'))
$('config').title='配置 Dify 工作流'
decorate($('themeEntry'),'tune');decorate(one('main>.split button[onclick="saveWork()"]'),'save')
decorate(one('main>.split .primary'),'plus')
watch($('export'),()=>decorate($('export'),'download'))
// Set 11 Command Search
const commands=[0,1,6,2,5].map((i,j)=>[labels[j],glyphs[j],()=>page(i)])
commands.push(['AI 分析','ai',open6],['管理主题','tune',()=>openThemes()],['导入反馈','up',()=>$('upload').showModal()],['保存项目','save',saveWork],['导出当前结果','download',exportReport],['连接 Dify','cloud',()=>$('settings').showModal()])
const palette=make('dialog','w11-command','<label>'+ico('search')+'<input aria-label="搜索命令" autocomplete="off" placeholder="搜索页面或操作"><kbd>Esc</kbd></label><div></div><small>↑ ↓ 选择　 Enter 执行</small>')
palette.setAttribute('aria-label','快捷操作');document.body.append(palette)
const input=one('input',palette),list=one('div',palette)
let selected=0,results=[]
function run(i){if(i===undefined)return;palette.close();commands[i][2]()}
function filter(){
 results=commands.map((_,i)=>i).filter(i=>commands[i][0].toLowerCase().includes(input.value.trim().toLowerCase()))
 selected=0;list.replaceChildren(...results.map(i=>button(commands[i][0],ico(commands[i][1])+commands[i][0],()=>run(i))))
 if(!results.length)list.textContent='没有匹配的页面或操作'
 select(list,'button',selected)
}
input.oninput=filter
input.onkeydown=e=>{
 if(e.isComposing)return
 if(e.key==='Enter'){e.preventDefault();run(results[selected])}
 if(results.length&&['ArrowUp','ArrowDown'].includes(e.key)){
 e.preventDefault();selected=(selected+(e.key==='ArrowDown'?1:-1)+results.length)%results.length;select(list,'button',selected)
 list.children[selected].scrollIntoView({block:'nearest'})
 }}
function quick(){input.value='';filter();palette.showModal();input.focus()}
const shortcut=button('快捷操作 Ctrl K',ico('search')+'<span>快捷操作</span><kbd>Ctrl K</kbd>',quick,'quick')
logo.after(shortcut)
document.addEventListener('keydown',e=>{
 if(e.isComposing||one('dialog[open]'))return
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();quick()}
})
// Set 08 drop zone
const file=$('file'),zone=wrap(file,'e8-dz')
zone.insertAdjacentHTML('afterbegin',dropSVG+'<span>'+ico('up')+'<b>拖放文件到这里，或点击选择</b><small>CSV · XLSX · JSON</small></span>')
file.setAttribute('aria-label','选择反馈文件')
function fileState(){
 const f=file.files[0];zone.classList.toggle('done',!!f)
 one('b',zone).textContent=f?.name||'拖放文件到这里，或点击选择'
 one('small',zone).textContent=f?'点击重新选择':'CSV · XLSX · JSON'
 $('err').textContent=''
}
file.addEventListener('change',fileState);$('paste').addEventListener('input',fileState)
zone.ondragover=e=>{e.preventDefault();zone.classList.add('in')}
zone.ondragleave=()=>zone.classList.remove('in')
zone.ondrop=e=>{
 e.preventDefault();zone.classList.remove('in')
 const a=e.dataTransfer.files
 if(a.length!==1||!/[.](csv|xlsx|json)$/i.test(a[0].name)){file.value='';fileState();$('err').textContent='请一次拖入一个 CSV、XLSX 或 JSON 文件。';return}
 file.files=a;file.dispatchEvent(new Event('change'))
}
$('upload').addEventListener('close',fileState)
// Eye Reveal, Copy Done
const secret=$('token'),er=wrap(secret,'er')
const eye=button('显示密钥',eyeSVG,()=>{
 const show=secret.type==='password'
 if(!reduced())one('svg',eye).animate([{transform:'scaleY(1)'},{transform:'scaleY(.1)'},{transform:'scaleY(1)'}],{duration:260})
 secret.type=show?'text':'password';er.classList.toggle('show',show)
 eye.title=show?'隐藏密钥':'显示密钥';eye.setAttribute('aria-label',eye.title)
},'er-eye')
er.append(eye)
$('settings').addEventListener('close',()=>{secret.value='';if(secret.type==='text')eye.click()})
for(const id of ['prd','planBody4','result','evidence']){
 const target=$(id), holder=make('span','cpy')
 const b=button('复制内容','<span class="ic"><span class="a">'+icon('copy',15)+'</span><span class="b">'+icon('check',15)+'</span></span><span class="tx"><span class="a">复制</span><span class="b">已复制</span></span>',async()=>{
 const value=target.value??target.innerText
 if(!value.trim())return
 try{await navigator.clipboard.writeText(value);holder.removeAttribute('data-tip');b.title='复制内容';holder.classList.add('done');clearTimeout(b.timer);b.timer=setTimeout(()=>holder.classList.remove('done'),1600)}
 catch{if(target.select)target.select();else{let r=document.createRange();r.selectNodeContents(target);getSelection().removeAllRanges();getSelection().addRange(r)}b.title='请按 Ctrl+C 复制';holder.setAttribute('data-tip','请按 Ctrl+C 复制')}
 },'cpy-btn')
 holder.append(b)
 if(id==='result'){one('#trace').after(holder);watch(target,()=>holder.hidden=!target.textContent)}
 if(id==='evidence')target.nextElementSibling.prepend(holder)
 if(id==='prd')target.nextElementSibling.append(holder)
 if(id==='planBody4')target.nextElementSibling.after(holder)
}
// Count ring, driven by the field's actual maxlength
const q=$('semanticQuery'),counter=make('output','countRing')
q.after(counter)
function countRing(){
 const left=q.maxLength-q.value.length;counter.textContent=left<=15?String(left):''
 counter.style.setProperty('--used',100*q.value.length/q.maxLength+'%')
 counter.title='还可输入 '+left+' 字符';counter.classList.toggle('near',left<=15)
}
q.addEventListener('input',countRing);countRing()
const up=button('返回顶部',topSVG,()=>window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'}),'e8-bt-b')
document.body.append(up)
function scrollTopState(){up.hidden=scrollY<240;one('.p',up).style.strokeDashoffset=1-Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))}
window.addEventListener('scroll',scrollTopState,{passive:true});scrollTopState()
// Set 11 Spending Donut, with real sentiment counts.
function donut(m,n){
 const c=$('ring');c.className='w11-donut'
 let pos=0
 const rings=m.map((count,i)=>{
  const v=n?100*count/n:0
  const arc='<circle cx="36" cy="36" r="27" fill="none" stroke="'+colors[i]+'" pathLength="100" stroke-dasharray="'+Math.max(0,v-Math.min(v*.12,1))+' 100" stroke-dashoffset="'+(-pos)+'" transform="rotate(-90 36 36)"/>'
  pos+=v;return arc
 }).join('')
 c.innerHTML='<div class="chart"><svg viewBox="0 0 72 72">'+rings+'</svg><output></output></div><div class="legend"></div>'
 const center=one('output',c),legend=one('.legend',c)
 let active=-1
 function show(i){
  select(c,'button',i)
  center.innerHTML=i<0?'<b>'+n+'</b>条反馈':'<b>'+pct(m[i],n)+'</b>'+moods[i]
  many('circle',c).forEach((r,j)=>{r.style.strokeWidth=i===j?13:9;r.style.opacity=i<0||i===j?1:.52})
 }
 moods.forEach((t,i)=>{
  const b=button(t+' '+m[i]+' 条','<span style="--dot:'+colors[i]+'">'+t+'</span><span>'+m[i]+' 条</span><b>'+pct(m[i],n)+'</b>',null)
  legend.append(b)
  for(const el of [b,many('circle',c)[i]]){
   el.onmouseenter=()=>show(i);el.onmouseleave=()=>show(active)
   el.onclick=()=>{active=active===i?-1:i;show(active)}
  }
 })
 show(-1)
}
// Set 07 tri-state selection, scoped to the current group.
const master=button('切换全部证据','',null,'master')
$('members').before(master)
let savedSelection=[],firstBox
function evidence(){
 const boxes=many('#members input'),on=boxes.map(b=>b.checked),n=on.filter(Boolean).length
 if(boxes[0]!==firstBox){firstBox=boxes[0];savedSelection=[]}
 if(n&&n<on.length)savedSelection=on.slice()
 const restore=!n&&savedSelection.some(Boolean)
 master.hidden=!on.length;master.textContent=(restore?'恢复上次勾选':n===on.length?'取消全选':'全部勾选')+'  ·  '+n+' / '+on.length
 master.setAttribute('aria-label',master.textContent)
 master.style.setProperty('--mix',100*n/(on.length||1)+'%')
 master.onclick=()=>{boxes.forEach((b,i)=>b.checked=restore?savedSelection[i]:n!==on.length);selectEvidence()}
}
// Ellipsis Pager: the gap jumps five pages.
function pager(el,cur,N,go){
 const a=el.previousElementSibling,b=el.nextElementSibling
 a.disabled=cur===1;b.disabled=cur===N;el.className='pages'
 el.replaceChildren(...pageSlots(cur,N).map(k=>{
  let page=k==='a'?Math.min(N,cur+5):k==='b'?Math.max(1,cur-5):k
  let b=button('第 '+page+' 页',typeof k==='number'?String(k):'…',()=>go(page))
  if(page===cur)b.setAttribute('aria-current','page')
  return b
 }))
}
function proof(p,n){
 pager($('proofNum'),p+1,Math.max(1,Math.ceil(n/10)),j=>{showRows(openJ,j-1);$('proofList').scrollTop=0})
}
// Sort Header: stable two-key view sort, separate from the score and exports.
function bindTable(table){
 if(table.dataset.dawn||table.rows.length<3)return
 const rows=[...table.rows].slice(1),th=[...table.rows[0].cells]
 if(th.some(x=>x.tagName!=='TH')||rows.some(x=>x.cells.length!==th.length))return
 table.dataset.dawn='1'
 const hit=orderState(),ranked=table.closest('#rankTable')
 const val=(row,c)=>{
  let td=row.cells[c],ctl=one('select,input',td)
  let t=ctl?ctl.value:td.textContent.trim()
  if(ranked&&c===0)t=td.firstChild.textContent
  const v=parseFloat(t.replace('−','-'))
  return isFinite(v)&&/^[+−\d.-]+(?:\s*(?:%|\/|条|pp|$))/.test(t)?v:t
 }
 function cmp(a,b,key){
  if(!key)return 0
  const x=val(a,key.c),y=val(b,key.c)
  return key.d*(typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),'zh',{numeric:true}))
 }
 th.forEach((el,i)=>{
  const text=el.textContent
  const b=button('按'+text+'排序',esc(text)+'<span>↕</span>',()=>{
   const [pri,sec]=hit(i)
   th.forEach((t,j)=>{
    t.setAttribute('aria-sort',pri?.c===j?pri.d>0?'ascending':'descending':'none')
    one('span',t).textContent=pri?.c===j?pri.d>0?'↑':'↓':sec?.c===j?sec.d>0?'↑₂':'↓₂':'↕'
   })
   const parent=rows[0].parentNode
   const visible=rows.slice().sort((a,b)=>cmp(a,b,pri)||cmp(a,b,sec))
   parent.append(...visible)
   reveal(parent)
   if(ranked)$('sortNote').hidden=!pri
  },'sortHeader')
  el.replaceChildren(b)
 })
}
const sortNote=make('small','','当前仅调整表格显示顺序，排名、首要建议和导出仍按得分计算。')
sortNote.id='sortNote';sortNote.hidden=true;$('rankTable').before(sortNote)
for(const id of ['compare','priority']){
 watch($(id),()=>many('table',$(id)).forEach(bindTable))
}
// Detent Stepper + Reset Dot. Recalculate once on release, keeping the row under the pointer.
function stepper(row,g){
 const field=one('input',row),w=wrap(field,'gear')
 field.type='text';field.inputMode='numeric';field.maxLength=3
 for(const d of [-1,1]){
  let hold,timer
  const b=button((d<0?'减少':'增加')+g.label+'人日',icon(d<0?'minus':'plus',13),e=>{if(!e.detail&&!hold){tick(0);apply()}},'step')
  function tick(t){field.value=nextDay(Number(field.value)||g.days,d,t)}
  function apply(){if(+field.value!==g.days)changeRank(g.j,2,field.value)}
  function stop(){if(!hold)return;hold=null;clearTimeout(timer);apply()}
  b.onpointerdown=e=>{
   if(e.button!==0||hold)return
   b.setPointerCapture(e.pointerId);hold=performance.now();tick(0)
   const repeat=()=>{if(!hold)return;tick((performance.now()-hold)/1000);timer=setTimeout(repeat,130)}
   timer=setTimeout(repeat,380)
  }
  b.onlostpointercapture=b.onpointerup=b.onpointercancel=stop
  d<0?w.prepend(b):w.append(b)
 }
 field.onkeydown=e=>{
  if(e.key==='Enter')field.blur()
  if(e.key==='Escape'){field.value=g.days;field.blur()}
  if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();field.value=nextDay(+field.value,e.key==='ArrowUp'?1:-1,0)}
 }
 if(g.impact!==3||g.days!==3||g.trust!==70){
  row.cells[1].append(button('恢复本行默认参数',icon('undo',14),()=>{delete prefs4[g.key];renderBoard()},'resetDot'))
 }
}
const lastCards={}
function metrics(id){
 many('article',$(id)).forEach((card,i)=>{
  const num=one('strong',card),key=id+i,value=num.textContent,prev=lastCards[key]
  const k=(id==='kpis'?['box','flag','goal','time']:['chat','flag','tune','star'])[i]
  if(!one('.metricIcon',card))card.prepend(make('span','metricIcon',ico(k)))
  const box=make('span','d9-roll')
  box.append(make('span','',esc(value)));num.replaceChildren(box)
  if(prev!=null&&prev!==value&&!reduced()&&card.offsetWidth){
   box.firstChild.textContent=prev;roll(box,value,parseFloat(value)<parseFloat(prev)?-1:1)
  }
  lastCards[key]=value
 })
}
function rank(){
 metrics('kpis');sortNote.hidden=true
 const table=one('#rankTable table')
 if(!table)return
 many('tbody tr',table).forEach((row,i)=>stepper(row,board.ranks[i]))
 bindTable(table)
}
// Active filter chips with undo.
const chips=make('div','activeFilters');one('.filters').after(chips)
let removed=null,expiry
function filterChips(){
 chips.hidden=one('.filters').hidden;chips.replaceChildren()
 if(removed&&removed.batch!==all)removed=null
 for(const k of [...filters,'kind6','intent6','search']){
  const el=$(k),v=el.value,undo=removed?.key===k&&!v
  if(!v&&!undo)continue
  const text=undo?'撤销移除':v
  const b=button(undo?'恢复 '+removed.value:'移除 '+v,esc(text.slice(0,40))+icon(undo?'undo':'close',13),()=>{
   clearTimeout(expiry)
   if(undo){el.value=removed.value;removed=null}
   else{removed={key:k,value:v,batch:all};el.value='';expiry=setTimeout(()=>{removed=null;filterChips()},4000)}
   refresh()
  },undo?'undoChip':'')
  chips.append(b)
 }
}
function drawDawn(m,ratedCount,n){
 donut(m,ratedCount);metrics('cards');filterChips()
 pager($('num'),1+offset/20,Math.max(1,Math.ceil(n/20)),j=>{offset=(j-1)*20;draw();$('count').scrollIntoView()})
 many('.bar').forEach(el=>{el.tabIndex=0;el.setAttribute('role','button');el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();el.click()}}})
}
const filtersBox=one('.filters')
watch(filtersBox,()=>chips.hidden=filtersBox.hidden,{attributes:true,attributeFilter:['hidden']})
function pageDawn(){
 navItems.forEach((b,i)=>b.setAttribute('aria-current',[0,1,6,2,5][i]===currentPage?'page':'false'))
 filterChips();countRing();reveal(one('main>section:not([hidden])'))
}
for(const id of ['cloud','agent'])$(id).classList.add('dawnSwitch')
for(const id of ['go','enrich','deep'])watch($(id),()=>$(id).classList.toggle('pending',$(id).disabled&&!(id==='enrich'&&!chosen.length)),{attributes:true,attributeFilter:['disabled']})
window.dawn={page:pageDawn,draw:drawDawn,rank,proof,evidence}
