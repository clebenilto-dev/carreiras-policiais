const ENGINE='https://esm.run/@mlc-ai/web-llm@0.2.89';
const MODEL='Qwen2.5-0.5B-Instruct-q4f16_1-MLC';
const CPU_ENGINE='./runtime/mentor-engine.mjs';
const CPU_MODEL='onnx-community/Qwen2.5-0.5B-Instruct';
const CPU_REVISION='22942cb7d7ba4cc81bb4673549ca4d4614469b5e';
let engine,cpu;
async function startCpu(progress){
  const {pipeline,env}=await import(CPU_ENGINE);
  env.allowLocalModels=false;
  env.backends.onnx.wasm.numThreads=1;
  env.backends.onnx.wasm.wasmPaths='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/';
  return pipeline('text-generation',CPU_MODEL,{device:'wasm',dtype:'q4',revision:CPU_REVISION,progress_callback:progress});
}
async function cpuAnswer(messages){
  const result=await cpu(messages,{max_new_tokens:96,do_sample:false,return_full_text:false});
  const generated=result?.[0]?.generated_text;
  return (typeof generated==='string'?generated:generated?.at(-1)?.content)?.trim();
}
self.onmessage=async ({data})=>{
  const id=data?.id;
  try{
    if(data.op==='init'){
      if(data.mode==='cpu'){
        cpu=await startCpu(()=>self.postMessage({id,progress:true}));
        self.postMessage({id,ok:true,mode:'cpu'});return;
      }
      if(!navigator.gpu||!(await navigator.gpu.requestAdapter()))throw Object.assign(new Error(),{code:'gpu'});
      const {CreateMLCEngine}=await import(ENGINE);
      engine=await CreateMLCEngine(MODEL,{initProgressCallback:()=>self.postMessage({id,progress:true})});
      self.postMessage({id,ok:true});return;
    }
    if(data.op!=='ask'||(!engine&&!cpu)||!Array.isArray(data.messages)||data.messages.length>8)throw Object.assign(new Error(),{code:'input'});
    const messages=data.messages.filter(x=>['system','user','assistant'].includes(x?.role)&&typeof x.content==='string'&&x.content.length<=2500);
    if(messages.length!==data.messages.length)throw Object.assign(new Error(),{code:'input'});
    const answer=cpu?await cpuAnswer(messages):(await engine.chat.completions.create({messages,max_tokens:320,temperature:0.3})).choices?.[0]?.message?.content?.trim();
    if(!answer)throw Object.assign(new Error(),{code:'empty'});
    self.postMessage({id,ok:true,answer:answer.slice(0,4000)});
  }catch(e){self.postMessage({id,ok:false,code:e?.code==='gpu'?'gpu':e?.code==='empty'?'empty':'runtime'})}
};
