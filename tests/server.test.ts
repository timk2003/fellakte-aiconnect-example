import test from 'node:test';
import assert from 'node:assert/strict';
import {createHandler} from '../lib/server.ts';
const origin='http://127.0.0.1:3180';
const headers={host:'127.0.0.1:3180',origin,'content-type':'application/json',accept:'application/json, text/event-stream'};
function request(body:unknown, overrides:Record<string,string>={}){
 return new Request(origin+'/api/mcp',{method:'POST',headers:{...headers,...overrides},body:JSON.stringify(body)});
}
async function rpc(method:string,params:unknown){
 const response=await createHandler(origin)(request({jsonrpc:'2.0',id:1,method,params}));
 assert.equal(response.status,200);
 const raw=await response.text();
 assert.ok(Buffer.byteLength(raw)<32768);
 const line=raw.split('\n').find(line=>line.startsWith('data:'));
 assert.ok(line,raw);
 return JSON.parse(line.slice(5));
}
test('initialize and discover four read-only tools',async()=>{
 const hello=await rpc('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'probe',version:'1'}});
 assert.equal(hello.result.serverInfo.name,'fellakte-public-guide');
 const list=await rpc('tools/list',{});
 assert.deepEqual(list.result.tools.map((t:{name:string})=>t.name).sort(),['get_product_links','get_subscription_plans','search_features','search_help_articles']);
 assert.ok(list.result.tools.every((t:{annotations:{readOnlyHint:boolean}})=>t.annotations.readOnlyHint));
});
for(const [name,args,title] of [
 ['search_features',{query:'Vaccination'},'Vaccination record'],
 ['search_help_articles',{query:'Android'},'Platform availability'],
 ['get_subscription_plans',{},'Free'],['get_product_links',{},'Help and common questions']
] as const) test(name,async()=>{
 const {result}=await rpc('tools/call',{name,arguments:args});
 const items=result.structuredContent.items;
 assert.equal(items[0].title,title);
 assert.ok(items.length<=4 && items.every((x:{url:string})=>new URL(x.url).hostname==='fellakte.de'));
 assert.deepEqual(JSON.parse(result.content[0].text),{items});
});
test('unknown, empty, oversized and unexpected arguments',async()=>{
 for(const [name,args] of [['absent',{}],['search_features',{query:' '}],['search_features',{query:'a'.repeat(101)}],['get_product_links',{extra:1}]]){
 const r=await rpc('tools/call',{name,arguments:args});assert.ok(r.error||r.result?.isError);
 }
 const miss=await rpc('tools/call',{name:'search_features',arguments:{query:'unlisted'}});
 assert.deepEqual(miss.result.structuredContent.items,[]);
});
test('origin, host, byte and rate boundaries',async()=>{
 const post=createHandler(origin,2);
 for(const mismatch of [{origin:'null'},{host:'example.org'}] as Record<string,string>[]) assert.equal((await post(request({},mismatch))).status,403);
 assert.equal((await post(request('x'.repeat(8193)))).status,413);
 assert.equal((await post(request({}, {'content-type':'text/plain'}))).status,415);
 assert.equal((await post(request({}))).status,429);
});
test('published TensorPass client negotiates and reads a plan from the real handler',async()=>{
 const {McpToolSource}=await import('@tensorpass/aiconnect');
 const handler=createHandler(origin);
 const source=new McpToolSource(origin+'/api/mcp','integration-test',{announce:false,fetch:async(url,init)=>{
   const req=new Request(url,init);
   req.headers.set('host',new URL(origin).host);
   return req.method==='POST'?handler(req):new Response(null,{status:405});
 }});
 assert.equal((await source.listTools()).length,4);
 assert.match(String(await source.callTool('get_subscription_plans',{})),/Lifetime/);
});
test('published client reports connection failure',async()=>{
 const {McpToolSource}=await import('@tensorpass/aiconnect');
 const source=new McpToolSource(origin+'/api/mcp','offline',{announce:false,fetch:async()=>{throw new TypeError('Fixture offline')}});
 await assert.rejects(source.listTools());
});
