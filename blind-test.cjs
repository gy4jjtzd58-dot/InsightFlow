const {JSDOM}=require('jsdom'),fs=require('fs'),assert=require('assert/strict')
const w=new JSDOM(fs.readFileSync('InsightFlow-Blind-Review.html','utf8'),{runScripts:'dangerously',beforeParse(w){w.TextEncoder=TextEncoder;Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto})}}).window
async function test(){
 const el=id=>w.document.getElementById(id)
 const json=fs.readFileSync(process.argv[2],'utf8')
 await el('input').onchange({target:{files:[{text:async()=>json.replace(/^\uFEFF/,'')}]}})
 assert(!el('panel').hidden,el('msg').textContent)
 assert.equal(w.eval('new Set([...plan.dev,...plan.test]).size'),300)
 assert(el('check').disabled)
 el('kind').value='泛好评';el('mood').value='正面';el('next').click()
 assert.equal(w.eval('index'),1)
 for(const v of ['dev','test']){
  el('part').value=v;el('part').onchange()
  w.eval("for(let i of ids())answers[i]={type:'泛好评',mood:'正面',tags:{}};show()")
  el('check').click();assert(el('results').textContent.includes(v==='dev'?'123/150':'150/150'))
 }
 console.log('BLIND UI OK');w.close()
}
test().catch(e=>{console.error(e);process.exitCode=1;w.close()})
