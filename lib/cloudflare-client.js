import {supabase} from './supabase';
export function publicOrigin(){const value=process.env.NEXT_PUBLIC_ICELINQ_PUBLIC_URL;try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.origin:'';}catch{return '';}}
export async function cloudRequest(path,pageId,options={},query={}){
 const origin=publicOrigin();if(!origin)throw Error('Cloudflare public hosting is not configured.');
 const {data:{session}}=await supabase.auth.getSession();if(!session)throw Error('Sign in again.');
 const url=new URL(path,origin);url.searchParams.set('pageId',pageId);for(const [k,v] of Object.entries(query))url.searchParams.set(k,v);
 const res=await fetch(url,{...options,headers:{...options.headers,Authorization:'Bearer '+session.access_token},signal:AbortSignal.timeout(25000),cache:'no-store'});
 const data=await res.json().catch(()=>({}));if(!res.ok)throw Error(data.error||'Cloudflare request failed');return data;
}
