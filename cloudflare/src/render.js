import {defaultStyle,fonts,safeUrl,youtubeEmbed,validatePage} from '../../lib/model.js';
export const slugOK=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]{0,59}$/.test(s)&&!['api','media','client.js','robots.txt','favicon.ico'].includes(s);
export const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const choice=(v,allowed,fallback)=>allowed.includes(v)?v:fallback;
const num=(v,min,max,f)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):f;
const color=(v,f)=>/^#[0-9a-f]{6}$/i.test(v)?v:f;
export function mediaRefs(page){return [page.avatar,page.style?.backgroundImage,...page.blocks.map(b=>b.image)].filter(Boolean);}
export function ownedMedia(url,origin,slug){try{const u=new URL(url);return u.origin===origin&&new RegExp('^/media/'+slug+'/[0-9a-f-]{36}$').test(u.pathname)&&!u.search&&!u.hash;}catch{return false;}}
export function renderPage(page,slug){
 if(!slugOK(slug)||!validatePage(page))throw Error('Invalid page');
 const raw={...defaultStyle,...page.style},s={...raw};
 for(const k of ['bg','fg','button','buttonText','gradient'])s[k]=color(raw[k],defaultStyle[k]);
 s.font=choice(s.font,fonts,'Arial');s.alignment=choice(s.alignment,['left','center','right'],'center');
 const bg=s.backgroundType==='gradient'?'linear-gradient(150deg,'+s.bg+','+s.gradient+')':s.backgroundType==='image'&&safeUrl(s.backgroundImage)?'linear-gradient(0deg,'+s.bg+'bb,'+s.bg+'bb),url("'+safeUrl(s.backgroundImage).replace(/["\\\n\r]/g,c=>encodeURIComponent(c))+'") center/cover':s.bg;
 const radius=s.shape==='pill'?999:s.shape==='square'?2:15,align=s.layout==='editorial'?'left':s.alignment;
 const style='background:'+bg+';color:'+s.fg+';font-family:'+s.font+';text-align:'+align+';font-size:'+num(s.bodySize,12,22,15)+'px';
 const button='border-radius:'+radius+'px;background:'+(s.buttonStyle==='outline'?'transparent':s.buttonStyle==='soft'?s.button+'35':s.button)+';color:'+(s.buttonStyle==='solid'?s.buttonText:s.fg)+';border:1px solid '+s.button;
 const avatarRadius=s.avatarShape==='circle'?'50%':s.avatarShape==='rounded'?'18px':'0';
 const image=(url,cls,alt='')=>safeUrl(url)?'<img class="'+cls+'" src="'+esc(safeUrl(url))+'" alt="'+esc(alt)+'" loading="lazy">':'';
 const avatar=safeUrl(page.avatar)?'<img class="avatar" style="border-radius:'+avatarRadius+'" src="'+esc(safeUrl(page.avatar))+'" alt="Profile">':'<div class="avatar monogram" style="border-radius:'+avatarRadius+';background:'+s.button+';color:'+s.buttonText+'">'+esc(page.heading.slice(0,1))+'</div>';
 const content=page.blocks.filter(b=>b.enabled!==false).map(b=>{
 const scheduled=!!(b.starts||b.ends),start=b.starts?Date.parse(b.starts):'',end=b.ends?Date.parse(b.ends):'';
 const wrap=(inner,cls='')=>'<div class="block '+cls+'"'+(scheduled?' hidden data-start="'+start+'" data-end="'+end+'"':'')+'>'+inner+'</div>';
 if(b.type==='heading')return wrap('<h2>'+esc(b.title)+'</h2>','wide');
 if(b.type==='text')return wrap('<p>'+esc(b.title)+'</p>','wide');
 if(b.type==='divider')return wrap('<hr>','wide');
 const video=b.type==='video'&&youtubeEmbed(b.url);
 if(video)return wrap('<iframe title="'+esc(b.title)+'" src="'+esc(video)+'" loading="lazy" allowfullscreen></iframe><p>'+esc(b.title)+'</p>','wide');
 const url=safeUrl(b.url);if(!url)return '';
 return wrap('<a class="link '+(b.type==='card'?'featured':'')+'" style="'+esc(button)+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" data-link="'+esc(b.id)+'">'+image(b.image,'thumbnail')+'<span class="copy"><strong>'+esc(b.title)+'</strong>'+(b.description?'<small>'+esc(b.description)+'</small>':'')+'</span><span aria-hidden="true">↗</span></a>',b.type==='card'?'wide':'');
 }).join('');
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="'+esc(page.bio)+'"><title>'+esc(page.heading)+'</title><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;padding:42px 20px;line-height:1.4}main{max-width:560px;margin:auto;display:grid;gap:25px}header{display:grid;gap:12px}h1,h2,p{margin:0;overflow-wrap:anywhere}h1{line-height:1.1;letter-spacing:-1px}p{white-space:pre-wrap}header p{opacity:.82}.avatar{width:86px;height:86px;object-fit:cover;justify-self:'+ (align==='left'?'start':align==='right'?'end':'center')+'}.monogram{display:grid;place-items:center;font:48px Georgia}.tag{text-transform:uppercase;letter-spacing:2px;font-size:10px}.blocks{display:grid;gap:'+num(s.spacing,4,28,12)+'px}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.wide{grid-column:1/-1}.link{display:flex;align-items:center;gap:12px;padding:17px;text-decoration:none;overflow:hidden;transition:transform .2s}.link:hover{transform:translateY(-2px)}.copy{flex:1;min-width:0;overflow-wrap:anywhere}.copy strong,.copy small{display:block}.copy small{margin-top:5px}.thumbnail{width:45px;height:45px;object-fit:cover;border-radius:7px}.featured{flex-wrap:wrap;padding:20px;min-height:86px}.featured .thumbnail{width:100%;height:150px}.block[hidden]{display:none!important}iframe{width:100%;aspect-ratio:16/9;border:0;border-radius:10px}hr{border:0;border-top:1px solid currentColor;opacity:.2}footer{text-align:center;font-size:11px;opacity:.7}@media(prefers-reduced-motion:reduce){*{transition:none!important}}</style></head><body style="'+esc(style)+'" data-slug="'+esc(slug)+'"><main><header>'+avatar+'<h1 style="font-size:'+num(s.headingSize,18,48,32)+'px">'+esc(page.heading)+'</h1><p>'+esc(page.bio)+'</p>'+(page.tagline?'<small class="tag">'+esc(page.tagline)+'</small>':'')+'</header><div class="blocks '+(s.layout==='grid'?'grid':'')+'">'+content+'</div>'+(s.showBrand?'<footer>Made with IceLinq</footer>':'')+'</main><script src="/client.js" defer></script></body></html>';
}
export function imageType(b){if(b.length<12)return null;if(b[0]===255&&b[1]===216&&b[2]===255)return 'image/jpeg';if([137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v))return 'image/png';const str=(a,z)=>String.fromCharCode(...b.slice(a,z));if(['GIF87a','GIF89a'].includes(str(0,6)))return 'image/gif';if(str(0,4)==='RIFF'&&str(8,12)==='WEBP')return 'image/webp';return null;}
