'use client';
import {AiConnect,McpToolSource} from '@tensorpass/aiconnect';
import {AiConnectProvider,AiChatInline} from '@tensorpass/aiconnect-react';
const client = new AiConnect({siteKey:process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY,signInCallback:'/aiconnect/callback'});
const tools = new McpToolSource('/api/mcp','FellAkte product guide',{announce:false});
export default function Wallet(){
  return <AiConnectProvider client={client} locale="en"><AiChatInline title="Product assistant" intro="What would you like to know?" system="Answer questions about FellAkte using only the public catalog tools. Cite their source URLs. If information is missing, say so. Do not provide veterinary advice." tools={tools} suggestions={['Which plans are available?','How do medication reminders work?']} /></AiConnectProvider>;
}
