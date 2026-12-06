// Experimental WebLLM runtime. No credentials or remote inference endpoint.
const MODELS=new Set(['Qwen2.5-0.5B-Instruct-q4f32_1-MLC','Qwen2.5-1.5B-Instruct-q4f32_1-MLC']);
let busy=false;
self.onmessage=async({data})=>{if(busy)return;busy=true;let engine;try{if(!MODELS.has(data?.model)||typeof data.prompt!=='string'||new TextEncoder().encode(data.prompt).length>2600)throw Error('Invalid local model request');
const {CreateMLCEngine}=await import('https://esm.run/@mlc-ai/web-llm@0.2.89');
engine=await CreateMLCEngine(data.model,{initProgressCallback:r=>self.postMessage({type:'progress',text:r.text})});
self.postMessage({type:'progress',text:'Analyzing conversation evidence…'});
const response=await engine.chat.completions.create({messages:[{role:'user',content:data.prompt}],temperature:0,max_tokens:1000,response_format:{type:'json_object'}});
let text=response.choices?.[0]?.message?.content;if(typeof text!=='string'||!text.trim())throw Error('Empty model response');self.postMessage({type:'result',text});
}catch(e){self.postMessage({type:'error',message:String(e?.message||e)})}finally{try{await engine?.unload()}catch{}busy=false}};
