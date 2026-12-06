// Experimental browser-local inference, using a single model instance for all evidence segments.
const MODELS=new Set(['Qwen2.5-0.5B-Instruct-q4f32_1-MLC','Qwen2.5-1.5B-Instruct-q4f32_1-MLC']);
let busy=false;
self.onmessage=async({data})=>{if(busy)return;busy=true;let engine;try{
if(!MODELS.has(data?.model)||!Array.isArray(data.prompts)||!data.prompts.length||data.prompts.length>12||data.prompts.some(p=>typeof p!=='string'||new TextEncoder().encode(p).length>2600))throw Error('Invalid local model request');
const {CreateMLCEngine,prebuiltAppConfig}=await import('https://esm.run/@mlc-ai/web-llm@0.2.89');
if(!prebuiltAppConfig.model_list.some(m=>m.model_id===data.model))throw Error('Selected model is not registered in this WebLLM version.');
engine=await CreateMLCEngine(data.model,{initProgressCallback:r=>self.postMessage({type:'progress',text:r.text})});
let results=[];for(let i=0;i<data.prompts.length;i++){self.postMessage({type:'progress',text:'Analyzing evidence segment '+(i+1)+' of '+data.prompts.length+'…'});const response=await engine.chat.completions.create({messages:[{role:'user',content:data.prompts[i]}],temperature:0,max_tokens:600,response_format:{type:'json_object'}});let text=response.choices?.[0]?.message?.content;if(typeof text!=='string'||!text.trim())throw Error('Empty model response for segment '+(i+1));results.push(text)}
self.postMessage({type:'result',results});
}catch(e){self.postMessage({type:'error',message:String(e?.message||e)})}finally{try{await engine?.unload()}catch{}busy=false}};
