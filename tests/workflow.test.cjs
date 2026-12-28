// Offline tests against the JavaScript embedded in the exported workflow.
// Run: node --test tests/workflow.test.cjs
// No credentials or external service calls; all fixtures are synthetic.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const workflow=JSON.parse(fs.readFileSync(path.join(__dirname,'..','n8n-workflow-blueprint.json'),'utf8'));
const byName=name=>{const n=workflow.nodes.find(n=>n.name===name);assert.ok(n,name);return n};
const run=(name,json,linked={})=>new Function('$json','$',byName(name).parameters.jsCode)(json,key=>{assert.ok(Object.hasOwn(linked,key),'Missing mock link: '+key);return {item:{json:linked[key]}}}).json;
const targets=name=>(workflow.connections[name]?.main||[]).flat().map(x=>x.node);
test('export inactive, credentials absent, graph references valid',()=>{assert.equal(workflow.active,false);assert.ok(workflow.nodes.every(n=>!n.credentials));const names=new Set(workflow.nodes.map(n=>n.name));assert.equal(names.size,workflow.nodes.length);for(const [name,out] of Object.entries(workflow.connections)){assert.ok(names.has(name));for(const edges of out.main)for(const edge of edges)assert.ok(names.has(edge.node))}});
const route=x=>run('Code in JavaScript',x);
const transcript='This is an original synthetic transcript explaining how automated tests improve reliability.';
const normalize=(source,json={})=>run('Code in JavaScript1',json,{'Code in JavaScript':source});
const output=(text,video_id=null)=>run('Edit Fields',{output:[{content:[{text}]}]},{'Code in JavaScript1':{video_id}});
const drafts={linkedin_draft:'Review this example before publishing.',twitter_draft:'A short synthetic draft.'};
test('no automatic delivery or publishing nodes',()=>{const allowed=new Set(['n8n-nodes-base.formTrigger','n8n-nodes-base.code','n8n-nodes-base.switch','n8n-nodes-base.httpRequest','@n8n/n8n-nodes-langchain.openAi']);assert.ok(workflow.nodes.every(n=>allowed.has(n.type)));assert.deepEqual(targets('Edit Fields'),[]);for(const n of workflow.nodes.filter(n=>n.type.endsWith('.httpRequest')))assert.ok(n.parameters.url.includes('https://www.googleapis.com/youtube/v3/captions'))});
test('manual transcript route and exact text preservation',()=>{const r=route({script:transcript});assert.equal(r.route,'direct_to_ai');assert.equal(r.videoId,null);assert.equal(normalize(r).transcript,transcript)});
for(const url of ['https://youtube.com/watch?v=abcdefghijk','https://www.youtube.com/watch?v=abcdefghijk','https://youtu.be/abcdefghijk','https://m.youtube.com/shorts/abcdefghijk','https://youtube.com/embed/abcdefghijk'])test('supported URL format '+url,()=>{let r=route({url});assert.equal(r.videoId,'abcdefghijk');assert.equal(r.route,'youtube_api')});
for(const url of ['http://youtube.com/watch?v=abcdefghijk','https://youtube.com.example.org/watch?v=abcdefghijk','https://user:pass@youtube.com/watch?v=abcdefghijk','https://youtube.com:8443/watch?v=abcdefghijk','https://youtu.be/short','not a URL'])test('reject unsupported URL '+url,()=>assert.throws(()=>route({url})));
test('manual input preferred when URL is also given',()=>assert.equal(route({url:'https://youtu.be/abcdefghijk',script:transcript}).route,'direct_to_ai'));
test('empty or too-large input rejected',()=>{assert.throws(()=>route({}));assert.throws(()=>route({script:'x'.repeat(40001)}));assert.throws(()=>normalize(route({script:'short'})))});
test('caption selection requires exactly one non-draft track',()=>{assert.equal(run('Validate Caption Selection',{items:[{id:'caption_A',snippet:{isDraft:false}}]}).caption_id,'caption_A');for(const items of [[],[{id:'x',snippet:{isDraft:true}}],[{id:'a'},{id:'b'}],[{id:'../bad'}]])assert.throws(()=>run('Validate Caption Selection',{items}))});
test('caption response strips WebVTT timestamp and tags',()=>{const r=normalize(route({url:'https://youtu.be/abcdefghijk'}),{data:'WEBVTT\n00:00:02.000 --> 00:00:03.000\n<b>'+transcript+'</b>'});assert.equal(r.video_id,'abcdefghijk');assert.equal(r.transcript,transcript)});
test('missing or oversized caption response rejected',()=>{const r=route({url:'https://youtu.be/abcdefghijk'});for(const data of [undefined,'WEBVTT','x'.repeat(40001),{}])assert.throws(()=>normalize(r,{data}))});
test('draft structure and review status enforced',()=>{const r=output(JSON.stringify(drafts));assert.equal(r.linkedin_draft,drafts.linkedin_draft);assert.equal(r.twitter_draft,drafts.twitter_draft);assert.equal(r.status,'Needs human review');assert.equal(r.video_id,null)});
test('model cannot override review status',()=>assert.equal(output(JSON.stringify({...drafts,status:'Published'})).status,'Needs human review'));
for(const x of [null,[],{}, {...drafts,linkedin_draft:' '},{...drafts,twitter_draft:'x'.repeat(281)},{...drafts,linkedin_draft:'x'.repeat(3001)}])test('reject invalid model draft '+(x===null?'null':Array.isArray(x)?'array':Object.keys(x).join(','))+' '+JSON.stringify(x).length,()=>assert.throws(()=>output(JSON.stringify(x))));
test('reject malformed model JSON',()=>assert.throws(()=>output('not JSON')));
test('accepts 280 character short-form draft',()=>assert.equal(output(JSON.stringify({...drafts,twitter_draft:'x'.repeat(280)})).twitter_draft.length,280));
