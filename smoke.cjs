const {JSDOM}=require('jsdom')
const d=new JSDOM(require('fs').readFileSync(require('node:path').join(__dirname,'index.html'),'utf8'),{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){
 w.scrollTo=()=>{};w.matchMedia=()=>({matches:true});w.ResizeObserver=class{observe(){}}
 w.HTMLElement.prototype.scrollIntoView=()=>{};w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
 w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event("close"))}
 w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.structuredClone=structuredClone
}})
const w=d.window
console.log('InsightFlow v6.4',Object.keys(w.dawn||{}))
if(w.dawn) for (const i of [6,0,1,2,5,6]){w.page(i);console.log(i,w.document.querySelector("h1").textContent)}
w.document.getElementById('boardData').value='archive';w.page(6);require('./interaction.cjs')(w).finally(()=>setTimeout(()=>w.close(),1200))




