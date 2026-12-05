import {renderPage,ownedMedia,mediaRefs,imageType} from './render.js';
import {newPage,validatePage,activeBlock} from '../../lib/model.js';
import {studioHTML,studioJS,studioCSS,modelJS,renderJS} from './studio-assets.js';
const SLUG='savvysphere', MAX=2*1024*1024, KEY='studio:single', COOKIE='ice_session', TTL=43200;
const json=(data,status=200,extra={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}});
const clientScript=`(()=>{const slug=document.body.dataset.slug;function schedules(){const now=Date.now();document.querySelectorAll('[data-start]').forEach(e=>{e.hidden=!!((e.dataset.start&&Number(e.dataset.start)>now)||(e.dataset.end&&Number(e.dataset.end)<=now));});}schedules();setInterval(schedules,15000);const source=(()=>{try{return new URL(document.referrer).hostname}catch{return 'direct'}})();function event(kind,blockId=''){const body=JSON.stringify({slug,kind,blockId,source,device:/tablet|ipad/i.test(navigator.userAgent)?'tablet':/mobile|android|iphone/i.test(navigator.userAgent)?'mobile':'desktop',qr:new URLSearchParams(location.search).get('src')==='qr'});fetch('/api/event',{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:true}).catch(()=>{});}event('view');document.addEventListener('click',e=>{const a=e.target.closest('a[data-link]');if(a)event('click',a.dataset.link);});})();`;
async function bounded(req,max){if(Number(req.headers.get('content-length')||0)>max)throw Error('Too large');const reader=req.body?.getReader();if(!reader)return new Uint8Array();let n=0,parts=[];try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>max)throw Error('Too large');parts.push(value);}}finally{await reader.cancel().catch(()=>{});}const result=new Uint8Array(n);let off=0;for(const p of parts){result.set(p,off);off+=p.length;}return result;}
async function bodyJSON(req,max=4096){return JSON.parse(new TextDecoder().decode(await bounded(req,max)));}

const secure={'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self'; frame-src https://www.youtube-nocookie.com; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"};
const adminHeaders={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-src 'self' https://www.youtube-nocookie.com; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"};
const bytes=s=>new TextEncoder().encode(s);
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
async function hash(s){return hex(await crypto.subtle.digest('SHA-256',bytes(s)));}
function eq(a,b){if(a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0;}
function cookie(token,age){return COOKIE+'='+token+'; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age='+age;}
function token(req){return (req.headers.get('cookie')||'').match(/(?:^|;\s*)ice_session=([a-f0-9]{64})(?:;|$)/)?.[1];}
function configured(env){return typeof env.ADMIN_PASSWORD==='string'&&env.ADMIN_PASSWORD.length>=24;}
async function setup(env){
 await env.ANALYTICS.batch([
 env.ANALYTICS.prepare("CREATE TABLE IF NOT EXISTS studio_state (id TEXT PRIMARY KEY, doc TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 0)"),
 env.ANALYTICS.prepare("CREATE TABLE IF NOT EXISTS studio_sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL, generation TEXT NOT NULL)"),
 env.ANALYTICS.prepare("CREATE TABLE IF NOT EXISTS studio_attempts (ip TEXT PRIMARY KEY, window INTEGER NOT NULL, attempts INTEGER NOT NULL)"),
 env.ANALYTICS.prepare("CREATE TABLE IF NOT EXISTS daily (slug TEXT NOT NULL, day TEXT NOT NULL, kind TEXT NOT NULL CHECK(kind IN ('view','click')), block_id TEXT NOT NULL, source TEXT NOT NULL, device TEXT NOT NULL, qr INTEGER NOT NULL, count INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(slug,day,kind,block_id,source,device,qr)) WITHOUT ROWID")
 ]);
}
async function generation(env){return hash('icelinq-session-v1:'+env.ADMIN_PASSWORD);}
async function authenticated(req,env){
 if(!configured(env)||!token(req))return false;
 const session=await env.ANALYTICS.prepare('SELECT expires,generation FROM studio_sessions WHERE token=?').bind(await hash(token(req))).first();
 return !!session&&session.expires>Math.floor(Date.now()/1000)&&eq(session.generation,await generation(env));
}
async function login(req,env){
 if(!configured(env))return json({error:'Owner setup required: configure the ADMIN_PASSWORD Worker secret (24+ characters).'},503);
 const body=await bodyJSON(req,1024);
 if(typeof body.password!=='string'||body.password.length>256)return json({error:'Invalid credentials'},401);
 await setup(env);
 const now=Math.floor(Date.now()/1000),win=Math.floor(now/900);
 const ip=await hash('icelinq-rate:'+env.ADMIN_PASSWORD+':'+(req.headers.get('CF-Connecting-IP')||'unknown'));
 const limit=await env.ANALYTICS.prepare('INSERT INTO studio_attempts(ip,window,attempts) VALUES(?,?,1) ON CONFLICT(ip) DO UPDATE SET attempts=CASE WHEN window=excluded.window THEN attempts+1 ELSE 1 END,window=excluded.window RETURNING attempts').bind(ip,win).first();
 if(limit.attempts>5)return json({error:'Too many attempts. Try again in 15 minutes.'},429);
 if(!eq(await hash(body.password),await hash(env.ADMIN_PASSWORD)))return json({error:'Invalid credentials'},401);
 const value=hex(crypto.getRandomValues(new Uint8Array(32)));
 await env.ANALYTICS.batch([
 env.ANALYTICS.prepare('DELETE FROM studio_sessions WHERE expires<=?').bind(now),
 env.ANALYTICS.prepare('DELETE FROM studio_attempts WHERE window<?').bind(win-4),
 env.ANALYTICS.prepare('DELETE FROM studio_attempts WHERE ip=?').bind(ip),
 env.ANALYTICS.prepare('INSERT INTO studio_sessions(token,expires,generation) VALUES(?,?,?)').bind(await hash(value),now+TTL,await generation(env))
 ]);
 return json({ok:true},200,{'Set-Cookie':cookie(value,TTL)});
}
function initial(){return {...newPage('SavvySphere Academy'),bio:'Learn. Grow. Transform.',tagline:'',blocks:[]};}
async function state(env){
 await env.ANALYTICS.prepare('INSERT OR IGNORE INTO studio_state(id,doc,revision) VALUES(?,?,0)').bind(KEY,JSON.stringify(initial())).run();
 return env.ANALYTICS.prepare('SELECT doc,revision FROM studio_state WHERE id=?').bind(KEY).first();
}
async function snapshot(env){return env.PAGES.get(SLUG,'json');}
function publicDoc(doc,origin){
 if(!validatePage(doc))throw Error('Invalid page fields or links');
 if(new Set(mediaRefs(doc)).size>30)throw Error('Maximum 30 distinct images');
 for(const ref of mediaRefs(doc))if(!ownedMedia(ref,origin,SLUG))throw Error('Upload images through Studio before publishing.');
 return doc;
}
async function manage(req,env,url){
 if(req.method!=='GET'&&req.headers.get('origin')!==url.origin)return json({error:'Forbidden origin'},403);
 if(url.pathname==='/api/login'&&req.method==='POST')return login(req,env);
 if(!await authenticated(req,env))return json({error:'Sign in to Studio'},401);
 if(url.pathname==='/api/logout'&&req.method==='POST'){
  await env.ANALYTICS.prepare('DELETE FROM studio_sessions WHERE token=?').bind(await hash(token(req))).run();
  return json({ok:true},200,{'Set-Cookie':cookie('',0)});
 }
 if(url.pathname==='/api/state'&&req.method==='GET'){
  const row=await state(env),live=await snapshot(env);
  return json({doc:JSON.parse(row.doc),revision:row.revision,publishedAt:live?.publishedAt||null});
 }
 if(url.pathname==='/api/save'&&req.method==='POST'){
  const b=await bodyJSON(req,220000);
  if(!Number.isInteger(b.revision)||b.revision<0||typeof b.publish!=='boolean')return json({error:'Invalid save request'},400);
  let doc;try{doc=publicDoc(b.doc,url.origin);}catch(e){return json({error:e.message},400);}
  await state(env);
  const result=await env.ANALYTICS.prepare('UPDATE studio_state SET doc=?,revision=revision+1 WHERE id=? AND revision=?').bind(JSON.stringify(doc),KEY,b.revision).run();
  if(!result.meta.changes)return json({error:'A newer draft exists. Reload Studio before editing again.'},409);
  const revision=b.revision+1;
  if(!b.publish)return json({ok:true,revision});
  try{
   for(const ref of new Set(mediaRefs(doc))){if(!await env.MEDIA.get(new URL(ref).pathname.slice(7),{type:'stream'}))throw Error('Image missing; upload it again');}
   const publishedAt=new Date().toISOString();
   const html=renderPage(doc,SLUG);
   await env.PAGES.put(SLUG,JSON.stringify({html,blocks:doc.blocks.filter(x=>['link','card','social','video'].includes(x.type)).map(({id,type,enabled,starts,ends,url})=>({id,type,enabled,starts,ends,url})),publishedAt,revision}));
   return json({ok:true,revision,publishedAt});
  }catch(e){return json({ok:true,revision,publishError:'Draft saved, but publishing failed. Retry Publish in a moment.'});}
 }
 if(url.pathname==='/api/unpublish'&&req.method==='POST'){await env.PAGES.delete(SLUG);return json({ok:true});}
 if(url.pathname==='/api/media'&&req.method==='POST'){
  const buffer=await bounded(req,MAX),type=imageType(buffer);
  if(!type||type!==req.headers.get('content-type'))return json({error:'Use a valid JPG, PNG, GIF or WebP image (max 2 MB).'},400);
  const key=SLUG+'/'+crypto.randomUUID();await env.MEDIA.put(key,buffer,{metadata:{type}});return json({url:url.origin+'/media/'+key});
 }
 if(url.pathname==='/api/stats'&&req.method==='GET'){
  const days=Number(url.searchParams.get('days'));if(![7,30,90].includes(days))return json({error:'Invalid period'},400);
  const since=new Date(Date.now()-(days-1)*86400000).toISOString().slice(0,10);
  const {results}=await env.ANALYTICS.prepare('SELECT day,kind,block_id,source,device,qr,count FROM daily WHERE slug=? AND day>=? ORDER BY day LIMIT 50001').bind(SLUG,since).all();
  if(results.length>50000)return json({error:'Choose a shorter date range'},413);return json({rows:results});
 }
 return json({error:'Not found'},404);
}
async function event(req,env){
 const ua=req.headers.get('user-agent')||'';if(!ua||/bot|crawler|spider|preview|headless/i.test(ua))return new Response(null,{status:204});
 const origin=req.headers.get('origin');if(origin!==new URL(req.url).origin)return new Response(null,{status:403});
 const b=await bodyJSON(req,2048);if(b.slug!==SLUG||!['view','click'].includes(b.kind))return json({error:'Invalid event'},400);
 const doc=await snapshot(env);if(!doc)return new Response(null,{status:204});
 if(b.kind==='click'&&!doc.blocks.some(x=>x.id===b.blockId&&activeBlock(x)&&x.url))return new Response(null,{status:204});
 const source=typeof b.source==='string'?b.source.toLowerCase():'direct',bucket=source.includes('instagram')?'instagram':source.includes('facebook')?'facebook':source.includes('google')?'google':source==='direct'?'direct':'other';
 const device=['mobile','desktop','tablet'].includes(b.device)?b.device:'other';
 await env.ANALYTICS.prepare('INSERT INTO daily(slug,day,kind,block_id,source,device,qr,count) VALUES(?,?,?,?,?,?,?,1) ON CONFLICT(slug,day,kind,block_id,source,device,qr) DO UPDATE SET count=count+1').bind(SLUG,new Date().toISOString().slice(0,10),b.kind,b.kind==='click'?b.blockId:'',bucket,device,b.qr===true?1:0).run();
 return new Response(null,{status:204});
}
export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname;
 try{
  if(path==='/api/event'&&req.method==='POST')return event(req,env).catch(()=>new Response(null,{status:503}));
  if(path.startsWith('/api/'))return await manage(req,env,url);
  if(!['GET','HEAD'].includes(req.method))return json({error:'Method not allowed'},405);
  const asset={'/studio': [studioHTML,'text/html; charset=utf-8'],'/studio/':[studioHTML,'text/html; charset=utf-8'],'/studio/app.js':[studioJS,'application/javascript; charset=utf-8'],'/studio/style.css':[studioCSS,'text/css; charset=utf-8'],'/studio/model.js':[modelJS,'application/javascript; charset=utf-8'],'/studio/render.js':[renderJS,'application/javascript; charset=utf-8']};
  if(Object.hasOwn(asset,path)){const [body,type]=asset[path];return new Response(req.method==='HEAD'?null:body,{headers:{...adminHeaders,'Content-Type':type}});}
  if(path==='/client.js')return new Response(clientScript,{headers:{'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'public,max-age=300',...secure}});
  const match=path.match(/^\/media\/(savvysphere\/[0-9a-f-]{36})$/);
  if(match){const {value,metadata}=await env.MEDIA.getWithMetadata(match[1],{type:'stream'});return value&&['image/png','image/jpeg','image/webp','image/gif'].includes(metadata?.type)?new Response(req.method==='HEAD'?null:value,{headers:{'Content-Type':metadata.type,'Cache-Control':'public,max-age=86400,immutable','X-Content-Type-Options':'nosniff'}}):new Response('Not found',{status:404});}
  if(path!=='/'&&path!=='/'+SLUG&&path!=='/'+SLUG+'/')return new Response('Not found',{status:404});
  const doc=await snapshot(env);if(!doc)return new Response('<!doctype html><meta name="viewport" content="width=device-width"><title>SavvySphere</title><main style="font-family:system-ui;text-align:center;padding:15vh 24px"><h1>SavvySphere Academy</h1><p>Our new link page is coming soon.</p></main>',{status:404,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',...secure}});
  return new Response(req.method==='HEAD'?null:doc.html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'public,max-age=30',...secure}});
 }catch(e){return path.startsWith('/api/')?json({error:'Temporarily unavailable or invalid request'},503):new Response('Page temporarily unavailable. Please try again.',{status:503});}
}};
