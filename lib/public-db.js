import {createPublicPageLoader} from './public-page-cache';
import {validatePage} from './model';

export function publicDbConfigured(){
 return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
async function rpc(name,args){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return {kind:'unavailable',retryable:false};
 let response;
 try{
  const headers={'Content-Type':'application/json',apikey:key};
  if(key.startsWith('eyJ'))headers.Authorization='Bearer '+key;
  response=await fetch(new URL('/rest/v1/rpc/'+name,url),{method:'POST',headers,body:JSON.stringify(args),cache:'no-store',signal:AbortSignal.timeout(5000)});
 }catch{return {kind:'unavailable',retryable:true};}
 if(!response.ok)return {kind:'unavailable',retryable:response.status===429||response.status>=500};
 try{return {kind:'ok',data:await response.json()};}catch{return {kind:'unavailable',retryable:false};}
}
async function fetchPage(slug){
 const result=await rpc('public_page',{p_slug:slug});
 if(result.kind!=='ok')return result;
 if(result.data===null)return {kind:'missing'};
 try{if(validatePage(result.data))return {kind:'found',page:result.data};}catch{}
 return {kind:'unavailable',retryable:false};
}
export const loadPublicPage=createPublicPageLoader({fetchPage});
export async function checkPublicDatabase(){
 const result=await rpc('icelinq_health',{});
 return result.kind==='ok'&&result.data===true;
}
