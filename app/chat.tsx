'use client';
import dynamic from 'next/dynamic';
export default dynamic(()=>import('./wallet'),{ssr:false,loading:()=> <p role="status">Opening assistant…</p>});
