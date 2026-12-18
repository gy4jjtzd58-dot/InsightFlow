const check=require("node:assert/strict")
module.exports=async w=>{
const q=s=>w.document.querySelector(s),click=s=>q(s).click(),text=s=>q(s).textContent
check.equal(w.document.querySelectorAll(".gear").length,12)
click('#rankTable th:last-child button')
check.equal(text('#rankTable tbody td'),'12')
let md;w.download=(name,content)=>md=content
click('#export')
check(md.includes('登录与验证')&&md.indexOf('登录与验证')<md.indexOf('设备兼容与横屏'))
click('#rankTable th:last-child button');click('#rankTable th:last-child button')
check.equal(text('#rankTable tbody td'),'01')
click('.gear button:last-child');check.equal(q('.gear input').value,'4')
click('.resetDot');check.equal(q('.gear input').value,'3')
click('#jump4 button');click('#proofNum button:nth-child(2)');check.equal(text('#proofNum button[aria-current]'),'2')
q('#proof4').close()
click('#themeEntry');check(text('#definitions61').includes('文件处理'));q('#themeBox').close()
click('#config');q('#token').value='dummy';click('.er-eye');q('#settings').close();check.equal(q('#token').value,'')
click('.quick');click('.w11-command button:first-child')
click('.legend button');check(text('.chart output').includes('正面'))
q('#mood').value='负面';w.refresh();click('.activeFilters button');click('.undoChip');check.equal(q('#mood').value,'负面')
click('.filters .link');w.openPublic();w.page(1);click('#num button:last-child');check.equal(text('#num button[aria-current]'),'2')
w.page(2);q('#question').value='中文输入有什么问题';await w.ask();check(text('#result').length>0)
w.example6();w.page(5);click('#members input');click('.master');click('.master');click('.master')
check.equal(w.document.querySelectorAll('#members input:checked').length,1)
click('#makePrd');check(q('#prd').value.length>10)
const draft=q('#prd').value;click('#members input');click('#members input');check.equal(q('#prd').value,draft)
Object.assign(w,{Blob,Response,DecompressionStream})
for(const ext of ['csv','xlsx']){
 const name="sample."+ext
 const file=new File([require("fs").readFileSync(require("path").join(__dirname,name))],name)
 Object.defineProperty(q('#file'),'files',{configurable:true,writable:true,value:[]})
 q('#upload').showModal()
 q('.e8-dz').ondrop({preventDefault(){},dataTransfer:{files:[file]}})
 check.equal(text('.e8-dz b'),name)
 await w.loadFile();click('#import6');check(q('#run6').open);check(q('#start6').disabled);q('#run6').close()
 check.equal(text('#err'),'')
 check.equal(w.eval('all.length'),ext==='csv'?32:2)
 console.log(name,'OK')
}
console.log('INTERACTION OK')
}

