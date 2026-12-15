
// Optional neural embeddings run outside the main page. The worker never receives session keys.
async function encoderWorker(){
 let encode
 self.onmessage=async e=>{
  try{
   if(!encode){
    const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js')
    env.allowLocalModels=false
    env.backends.onnx.wasm.numThreads=1
    env.backends.onnx.wasm.proxy=false
    encode=await pipeline('feature-extraction','Xenova/bge-small-zh-v1.5',{device:'wasm',dtype:'q8',progress_callback:p=>{
     if(p.status==='progress'&&p.total>1000000)self.postMessage({progress:Math.floor(p.progress)+'% · 下载模型'})
    }})
   }
   let out=[]
   for(let text of e.data.texts){
    let t=await encode(text.slice(0,280),{pooling:'cls',normalize:true})
    out.push(Array.from(t.data))
    if(e.data.texts.length>1)self.postMessage({progress:'编码 '+out.length+' / '+e.data.texts.length})
   }
   self.postMessage({out})
  }catch(e){self.postMessage({error:String(e.message).slice(0,130)})}
 }
}
function makeEncoder(){
 let path=URL.createObjectURL(new Blob(['('+encoderWorker.toString()+')()'],{type:'text/javascript'}))
 let worker=new Worker(path)
 URL.revokeObjectURL(path)
 let lock=false
 function run(texts,progress=()=>{}){
  if(lock)return Promise.reject(Error('当前模型正忙'))
  lock=true
  return new Promise((resolve,reject)=>{
   let timer=setTimeout(()=>fail('模型下载或运行超时'),150000)
   function fail(s){clearTimeout(timer);lock=false;worker.terminate();reject(Error(s))}
   worker.onerror=e=>fail(e.message||'模型运行环境无法载入')
   worker.onmessage=ev=>{
    let {progress:p,error,out}=ev.data
    if(p)return progress(p)
    if(error)return fail(error)
    clearTimeout(timer);lock=false;resolve(out)
   }
   worker.postMessage({texts})
  })
 }
 return {run,stop:()=>worker.terminate()}
}


