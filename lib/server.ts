import {McpServer} from '@modelcontextprotocol/sdk/server/mcp.js';
import {WebStandardStreamableHTTPServerTransport} from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import {z} from 'zod';
import {features,plans,help,links} from './catalog.ts';

const resultSchema = {items:z.array(z.object({title:z.string(),summary:z.string(),url:z.url()})).max(4)};
const annotations = {readOnlyHint:true,openWorldHint:false,destructiveHint:false,idempotentHint:true};
function result(items:typeof features){
  const payload = {items:items.slice(0,4)};
  return {content:[{type:'text' as const,text:JSON.stringify(payload)}],structuredContent:payload};
}
function createServer(){
  const server = new McpServer({name:'fellakte-public-guide',version:'1.0.0'});
  for(const [name,description,entries] of [
    ['search_features','Find public product features by keyword.',features],
    ['search_help_articles','Find help with platforms, reminders or public FAQs by keyword.',help]
  ] as const){
    server.registerTool(name,{description,inputSchema:z.strictObject({query:z.string().trim().min(1).max(100)}),outputSchema:resultSchema,annotations},({query})=>
      result(entries.filter(e=>(e.title+' '+e.summary).toLowerCase().includes(query.toLowerCase()))));
  }
  for(const [name,description,entries] of [
    ['get_subscription_plans','List public plan summaries and their pricing reference.',plans],
    ['get_product_links','List canonical public product, pricing and help destinations.',links]
  ] as const){
    server.registerTool(name,{description,inputSchema:z.strictObject({}),outputSchema:resultSchema,annotations},()=>result(entries));
  }
  return server;
}
const MAX_BYTES = 8192;
export function createHandler(origin:string, limit=120){
  let until=0, count=0;
  return async function post(req:Request){
    const fail=(status:number,message:string)=>Response.json({error:message},{status});
    if(req.headers.get('host')!==new URL(origin).host || (req.headers.has('origin') && req.headers.get('origin')!==origin)) return fail(403,'Origin refused');
    const now=Date.now();
    if(now>=until){until=now+60000;count=0}
    if(++count>limit) return fail(429,'Request limit reached');
    if(req.headers.get('content-type')?.split(';')[0].trim()!=='application/json') return fail(415,'Expected application/json');
    const reader=req.body?.getReader();
    if(!reader) return fail(400,'Missing request body');
    const chunks:Uint8Array[]=[];
    let size=0;
    try{
      while(true){
        const {done,value}=await reader.read();
        if(done) break;
        size+=value.byteLength;
        if(size>MAX_BYTES){await reader.cancel();return fail(413,'Request too large')}
        chunks.push(value);
      }
      const parsed:unknown=JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if(!parsed || typeof parsed!=='object' || Array.isArray(parsed)) return fail(400,'Expected one JSON-RPC object');
      const server=createServer();
      const transport=new WebStandardStreamableHTTPServerTransport({sessionIdGenerator:undefined});
      await server.connect(transport);
      try{
        const response=await transport.handleRequest(req,{parsedBody:parsed});
        // Only short, synchronous catalog operations. Buffer the finished SSE exchange before cleanup.
        const data=await response.arrayBuffer();
        if(data.byteLength>32768) return fail(500,'Response limit exceeded');
        return new Response(data.byteLength?data:null,{status:response.status,headers:response.headers});
      }finally{await server.close()}
    }catch(error){return error instanceof SyntaxError?fail(400,'Invalid JSON'):fail(500,'Request failed')}
  };
}
