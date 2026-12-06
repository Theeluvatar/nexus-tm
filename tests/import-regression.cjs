// Run: node tests/import-regression.cjs
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const scripts=[...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const window={};
for(let i=0;i<2;i++)new Function('window','module',scripts[i])(window,undefined);
for(let i=2;i<scripts.length;i++)new Function(scripts[i]);
const N=window.Nexus,I=window.NexusIntel;
const chat=(id,title,messages,source='ChatGPT')=>N.normalize({id,title,source,messages})[0];
const m=(text,date='2026-11-01')=>({role:'user',text,date});
const old=chat('a','Orchard reader',[m('We need to test document imports.')]);
const ext=chat('a','Orchard reader',[m('We need to test document imports.'),m('We tested document imports.','2026-11-02')]);
const branch=chat('a','Orchard reader',[m('We need to fix a different parser.')]);
let t=N.mergeImports([], [old]);assert.equal(t.report.added,1);
t=N.mergeImports([old],[old]);assert.ok(t.report.unchanged===1&&t.chats[0]===old);
t=N.mergeImports([old],[ext]);assert.ok(t.report.extended===1&&t.chats[0].messages.length===2);
assert.equal(I.projectSummary(N.group(t.chats)[0]).resolved,1);
assert.notEqual(I.job(N.group(t.chats)[0]).fingerprint,I.job(N.group([old])[0]).fingerprint);
t=N.mergeImports([ext],[old]);assert.ok(t.report.older===1&&t.chats[0]===ext);
t=N.mergeImports([old],[branch]);assert.ok(t.report.conflicts.length===1&&t.chats[0]===old);
const other=chat('a','Orchard reader',[m('We need to test document imports.')],'Claude');
assert.equal(N.mergeImports([old],[other]).chats.length,2);
const x=chat('x','Orchard reader Android build',[m('Orchard reader uses an EPUB parser and document imports.')]);
const y=chat('y','Orchard reader accessibility review',[m('Orchard reader EPUB parser document imports need checks.')],'Claude');
const gs=N.group([x,y],{[x.id]:'Orchard reader Android',[y.id]:'Orchard reader accessibility'});
const links=N.linkSuggestions(gs);assert.equal(links.length,1);
assert.equal(N.linkSuggestions(gs,{[links[0].id]:true}).length,0);
const z=chat('z','Orchard reader accessibility review',[m('Unrelated finance accounting spreadsheet.')],'Other');
assert.equal(N.linkSuggestions(N.group([x,z],{[x.id]:'Orchard reader Android',[z.id]:'Orchard reader accessibility'})).length,0);
console.log('11 import regression assertions and script syntax checks passed');

const multi=N.normalize({id:'lang',title:'Language test',source:'Other',messages:[
m('À faire : vérifier le dossier technique.\nالخطوات التالية: مراجعة تقرير المشروع'),
{role:'assistant',text:'Terminé : vérifier le dossier technique.',date:'2026-11-02'},
m('تم الإنجاز: مراجعة تقرير المشروع\nDécision : conserver les fichiers locaux.','2026-11-03')
]})[0];
const mg=N.group([multi])[0], mr=I.assess(mg);
assert.equal(mr.length,2);
assert.ok(mr.some(r=>r.status==='review'));
assert.ok(mr.some(r=>r.status==='reconciled'));
assert.ok(mg.events.some(e=>e.kind==='decision'));
const oldProject=N.group([old])[0], job=I.job(oldProject);
const q=I.reviewQueue([oldProject],{},{},{},'2026-12-06');
assert.ok(q[0].stalled);
assert.equal(I.batchJob(q).jobs[0].fingerprint,job.fingerprint);
const good={schema:'nexus.assessment.v1',project:job.project,fingerprint:job.fingerprint,findings:[{kind:'pending',text:'Test document imports',evidence:[job.messages[0].id]}]};
assert.equal(I.validateBatch([oldProject],JSON.stringify({schema:'nexus.batch.assessment.v1',assessments:[good]}))[oldProject.id].findings.length,1);
assert.throws(()=>I.validateBatch([oldProject],JSON.stringify({schema:'nexus.batch.assessment.v1',assessments:[{...good,fingerprint:'stale'}]})));
assert.ok(src.includes('rel="manifest"'));
assert.ok(src.includes('serviceWorker.register'));
console.log('10 additional multilingual, review and installation assertions passed');

const big=N.normalize({id:'long',title:'Long project',source:'Other',messages:[m('We need to test the parser. '+'a'.repeat(3500)),{role:'assistant',text:'Please check imports.',date:'2026-11-02'}]})[0];
const bj=I.job(N.group([big])[0]),segs=I.planLocalSegments(bj),requests=I.segmentRequests(bj);
assert.ok(segs.length>1);
assert.equal(segs.flatMap(x=>x.messages).filter(m=>m.id===bj.messages[0].id).map(m=>m.text.replace(/^\[Message excerpt; not the entire message\] /,'')).join(''),bj.messages[0].text);
assert.ok(requests.every(x=>Buffer.byteLength(x.prompt,'utf8')<=2600));
assert.ok(requests.every(x=>x.prompt.includes('at most 3 objects')));
const raws=segs.map((seg,i)=>JSON.stringify({findings:[{kind:'pending',text:'Finding '+i,refs:[1]}]}));
const combined=I.combineSegmentResults(bj,raws);
assert.equal(combined.findings.length,segs.length);
assert.ok(combined.findings.every(f=>bj.messages.some(m=>m.id===f.evidence[0])));
assert.throws(()=>I.combineSegmentResults(bj,raws.slice(1)));
assert.throws(()=>I.combineSegmentResults(bj,raws.map((x,i)=>i?x:JSON.stringify({findings:[{kind:'pending',text:'invalid',refs:[999]}]}))));
assert.throws(()=>I.planLocalSegments({...bj,messages:[{...bj.messages[0],text:'x'.repeat(50000)}]}));
console.log('9 segmented inference adapter assertions passed');
