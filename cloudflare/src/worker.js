import {renderPage,slugOK,ownedMedia,mediaRefs,imageType} from './render.js';
import {validatePage,activeBlock} from '../../lib/model.js';
const MAX=2*1024*1024;
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const clientScript=`(()=>{const slug=document.body.dataset.slug;function schedules(){const now=Date.now();document.querySelectorAll('[data-start]').forEach(e=>{e.hidden=!!((e.dataset.start&&Number(e.dataset.start)>now)||(e.dataset.end&&Number(e.dataset.end)<=now));});}schedules();setInterval(schedules,15000);const source=(()=>{try{return new URL(document.referrer).hostname}catch{return 'direct'}})();function event(kind,blockId=''){const body=JSON.stringify({slug,kind,blockId,source,device:/tablet|ipad/i.test(navigator.userAgent)?'tablet':/mobile|android|iphone/i.test(navigator.userAgent)?'mobile':'desktop',qr:new URLSearchParams(location.search).get('src')==='qr'});fetch('/api/event',{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:true}).catch(()=>{});}event('view');document.addEventListener('click',e=>{const a=e.target.closest('a[data-link]');if(a)event('click',a.dataset.link);});})();`;
async function bounded(req,max){if(Number(req.headers.get('content-length')||0)>max)throw Error('Too large');const reader=req.body?.getReader();if(!reader)return new Uint8Array();let n=0,parts=[];try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>max)throw Error('Too large');parts.push(value);}}finally{await reader.cancel().catch(()=>{});}const result=new Uint8Array(n);let off=0;for(const p of parts){result.set(p,off);off+=p.length;}return result;}
async function bodyJSON(req,max=4096){return JSON.parse(new TextDecoder().decode(await bounded(req,max)));}
async function authPage(req,env,id){
 const bearer=req.headers.get('authorization');if(!/^Bearer [^\s]+$/.test(bearer||'')||!/^[0-9a-f-]{36}$/i.test(id))return null;
 const headers={apikey:env.SUPABASE_PUBLISHABLE_KEY,Authorization:bearer};
 const auth=await fetch(env.SUPABASE_URL+'/auth/v1/user',{headers,signal:AbortSignal.timeout(5000)});
 if(!auth.ok)return null;const user=await auth.json();if(user.app_metadata?.must_change_password===true)return null;
 const res=await fetch(env.SUPABASE_URL+'/rest/v1/pages?id=eq.'+encodeURIComponent(id)+'&select=id,slug,draft,updated_at',{headers,signal:AbortSignal.timeout(5000)});
 if(!res.ok)return null;const rows=await res.json();return rows.length===1&&slugOK(rows[0].slug)?{row:rows[0],headers}:null;
}
function cors(req,env,res){const origin=req.headers.get('origin');if(origin!==env.DASHBOARD_ORIGIN)return res;const headers=new Headers(res.headers);headers.set('Access-Control-Allow-Origin',origin);headers.set('Access-Control-Allow-Headers','Authorization, Content-Type');headers.set('Access-Control-Allow-Methods','GET, POST, OPTIONS');headers.set('Vary','Origin');return new Response(res.body,{status:res.status,headers});}
async function manage(req,env,url){
 if(req.headers.get('origin')!==env.DASHBOARD_ORIGIN)return json({error:'Forbidden origin'},403);
 if(req.method==='OPTIONS')return new Response(null,{status:204});
 const id=url.searchParams.get('pageId')||'',auth=await authPage(req,env,id);if(!auth)return json({error:'Workspace access denied or authentication unavailable'},403);
 const {row,headers}=auth,slug=row.slug,origin=url.origin;
 if(url.pathname==='/api/media'&&req.method==='POST'){
  const bytes=await bounded(req,MAX),type=imageType(bytes);if(!type||type!==req.headers.get('content-type'))return json({error:'Unsupported image format'},400);
  const key=slug+'/'+crypto.randomUUID();await env.MEDIA.put(key,bytes,{metadata:{type}});return json({url:origin+'/media/'+key});
 }
 if(url.pathname==='/api/publish'&&req.method==='POST'){
  const b=await bodyJSON(req);if(b.updatedAt!==row.updated_at&&Date.parse(b.updatedAt)!==Date.parse(row.updated_at))return json({error:'Draft changed; reload and publish again'},409);
  const doc=row.draft;if(!validatePage(doc))return json({error:'Invalid draft'},400);
  const refs=new Set(mediaRefs(doc));if(refs.size>30)return json({error:'Maximum 30 distinct images per published page'},400);
  for(const ref of refs){
   if(!ownedMedia(ref,origin,slug))return json({error:'For independent hosting, upload all images through IceLinq before publishing.'},400);
   const key=new URL(ref).pathname.slice(7);
   if(!await env.MEDIA.get(key,{type:'stream'}))return json({error:'An uploaded image is missing; re-upload it.'},400);
  }
  const html=renderPage(doc,slug);const snapshot={html,blocks:doc.blocks.filter(b=>['link','card','social','video'].includes(b.type)).map(({id,type,enabled,starts,ends,url})=>({id,type,enabled,starts,ends,url})),publishedAt:new Date().toISOString()};
  // No TTL. A failed write leaves the previous public snapshot intact.
  await env.PAGES.put(slug,JSON.stringify(snapshot));
  const updated=await fetch(env.SUPABASE_URL+'/rest/v1/pages?id=eq.'+encodeURIComponent(id)+'&updated_at=eq.'+encodeURIComponent(row.updated_at),{method:'PATCH',headers:{...headers,'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify({published:doc,published_at:snapshot.publishedAt}),signal:AbortSignal.timeout(5000)}).then(async r=>r.ok&&(await r.json()).length===1).catch(()=>false);
  return json({publishedAt:snapshot.publishedAt,metadataSynced:updated,url:origin+'/'+slug});
 }
 if(url.pathname==='/api/unpublish'&&req.method==='POST'){
  await env.PAGES.delete(slug);
  const updated=await fetch(env.SUPABASE_URL+'/rest/v1/pages?id=eq.'+encodeURIComponent(id),{method:'PATCH',headers:{...headers,'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify({published:null,published_at:null}),signal:AbortSignal.timeout(5000)}).then(async r=>r.ok&&(await r.json()).length===1).catch(()=>false);
  return json({ok:true,metadataSynced:updated});
 }
 if(url.pathname==='/api/stats'&&req.method==='GET'){
  const days=Number(url.searchParams.get('days'));if(![7,30,90].includes(days))return json({error:'Invalid period'},400);
  const since=new Date(Date.now()-(days-1)*86400000).toISOString().slice(0,10);
  const {results}=await env.ANALYTICS.prepare('SELECT day,kind,block_id,source,device,qr,count FROM daily WHERE slug=? AND day>=? ORDER BY day LIMIT 50001').bind(slug,since).all();
  if(results.length>50000)return json({error:'Too many analytics rows; select a shorter period'},413);
  return json({rows:results});
 }
 return json({error:'Not found'},404);
}
async function event(req,env){
 const ua=req.headers.get('user-agent')||'';if(!ua||/bot|crawler|spider|preview|headless/i.test(ua))return new Response(null,{status:204});
 const b=await bodyJSON(req,2048);if(!slugOK(b.slug)||!['view','click'].includes(b.kind))return json({error:'Invalid event'},400);
 const doc=await env.PAGES.get(b.slug,'json');if(!doc)return new Response(null,{status:204});
 if(b.kind==='click'&&!doc.blocks.some(x=>x.id===b.blockId&&activeBlock(x)&&x.url))return new Response(null,{status:204});
 const source=typeof b.source==='string'?b.source.toLowerCase():'direct',bucket=source.includes('instagram')?'instagram':source.includes('facebook')?'facebook':source.includes('google')?'google':source==='direct'?'direct':'other';
 const device=['mobile','desktop','tablet'].includes(b.device)?b.device:'other';
 await env.ANALYTICS.prepare('INSERT INTO daily(slug,day,kind,block_id,source,device,qr,count) VALUES(?,?,?,?,?,?,?,1) ON CONFLICT(slug,day,kind,block_id,source,device,qr) DO UPDATE SET count=count+1').bind(b.slug,new Date().toISOString().slice(0,10),b.kind,b.kind==='click'?b.blockId:'',bucket,device,b.qr===true?1:0).run();
 return new Response(null,{status:204});
}
const secure={'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self'; frame-src https://www.youtube-nocookie.com; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"};
export default {async fetch(req,env){
 const url=new URL(req.url);
 try{
  if(['/api/media','/api/publish','/api/unpublish','/api/stats'].includes(url.pathname))return cors(req,env,await manage(req,env,url));
  if(url.pathname==='/api/event'&&req.method==='POST')return await event(req,env);
  if(req.method!=='GET'&&req.method!=='HEAD')return json({error:'Method not allowed'},405);
  if(url.pathname==='/client.js')return new Response(clientScript,{headers:{'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'public,max-age=300',...secure}});
  const match=url.pathname.match(/^\/media\/([a-z0-9][a-z0-9-]{0,59}\/[0-9a-f-]{36})$/);
  if(match){const {value,metadata}=await env.MEDIA.getWithMetadata(match[1],{type:'stream'});return value&&['image/png','image/jpeg','image/webp','image/gif'].includes(metadata?.type)?new Response(req.method==='HEAD'?null:value,{headers:{'Content-Type':metadata.type,'Cache-Control':'public,max-age=86400,immutable','X-Content-Type-Options':'nosniff'}}):new Response('Not found',{status:404});}
  const slug=url.pathname.slice(1).replace(/\/$/,'');if(!slugOK(slug))return new Response('Not found',{status:404});
  const doc=await env.PAGES.get(slug,'json');if(!doc)return new Response('Page not found',{status:404});
  return new Response(req.method==='HEAD'?null:doc.html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'public,max-age=30',...secure}});
 }catch(e){const res=json({error:'Service temporarily unavailable or request invalid'},503);return url.pathname.startsWith('/api/')?cors(req,env,res):new Response('Page temporarily unavailable. Please try again.',{status:503});}
}};
