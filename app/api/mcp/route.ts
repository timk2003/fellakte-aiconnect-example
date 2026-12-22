import {createHandler} from '../../../lib/server';
export const runtime='nodejs';
export const POST=createHandler('http://127.0.0.1:3180');
export function GET(){return new Response(null,{status:405,headers:{Allow:'POST'}})}
export const DELETE=GET;
