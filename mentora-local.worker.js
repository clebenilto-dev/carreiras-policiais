const ENGINE='https://esm.run/@mlc-ai/web-llm@0.2.89';
const MODEL='Qwen2.5-0.5B-Instruct-q4f16_1-MLC';
let engine;
self.onmessage=async ({data})=>{
  const id=data?.id;
  try{
    if(data.op==='init'){
      if(!navigator.gpu||!(await navigator.gpu.requestAdapter()))throw Object.assign(new Error(),{code:'gpu'});
      const {CreateMLCEngine}=await import(ENGINE);
      engine=await CreateMLCEngine(MODEL,{initProgressCallback:()=>self.postMessage({id,progress:true})});
      self.postMessage({id,ok:true});return;
    }
    if(data.op!=='ask'||!engine||!Array.isArray(data.messages)||data.messages.length>8)throw Object.assign(new Error(),{code:'input'});
    const messages=data.messages.filter(x=>['system','user','assistant'].includes(x?.role)&&typeof x.content==='string'&&x.content.length<=2500);
    if(messages.length!==data.messages.length)throw Object.assign(new Error(),{code:'input'});
    const completion=await engine.chat.completions.create({messages,max_tokens:320,temperature:0.3});
    const answer=completion.choices?.[0]?.message?.content?.trim();
    if(!answer)throw Object.assign(new Error(),{code:'empty'});
    self.postMessage({id,ok:true,answer:answer.slice(0,4000)});
  }catch(e){self.postMessage({id,ok:false,code:e?.code==='gpu'?'gpu':e?.code==='empty'?'empty':'runtime'})}
};
