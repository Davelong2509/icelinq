import {validCreative} from './creative.js';
import {designDefaults,validDesign} from './design.js';
export const themes = [
 ['Lavender atelier','#f3edf8','#32243b','#6f427e','#ffffff','Georgia','rounded','classic'],
 ['Midnight','#171925','#f5f1ff','#38384d','#ffffff','Arial','rounded','classic'],
 ['Paper','#faf8f5','#292724','#fff','#292724','Georgia','square','editorial'],
 ['Noir','#121212','#f5f5f5','#262626','#ffffff','Arial','square','editorial'],
 ['Rosewater','#faeaf1','#562c45','#9b5575','#ffffff','Georgia','pill','classic'],
 ['Botanical','#e9f0e9','#223f31','#3b6551','#ffffff','Arial','rounded','classic'],
 ['Ocean','#edf3fa','#193957','#234f7b','#ffffff','Arial','pill','classic'],
 ['Gallery','#e9e6e3','#252324','#ffffff','#252324','Georgia','square','grid'],
 ['Studio','#eee8fa','#322453','#7961a8','#ffffff','Arial','rounded','grid'],
 ['Clay','#f5e6e2','#592f2d','#945c58','#ffffff','Georgia','rounded','editorial'],
 ['Frost','#e8edf4','#293347','#ffffff','#293347','Arial','pill','classic'],
 ['Typewriter','#f7f7f7','#161616','#ffffff','#161616','monospace','square','editorial'],
 ['Plum silk','#eee3ef','#3a243e','#58365e','#ffffff','Georgia','rounded','classic'],
 ['Espresso','#292321','#f7ece5','#514039','#ffffff','Georgia','rounded','editorial'],
 ['Sage paper','#f1f3eb','#314237','#dbe4d5','#314237','Georgia','pill','classic'],
 ['Terracotta','#f5e7e0','#603c32','#9d5c49','#ffffff','Arial','rounded','grid'],
 ['Obsidian','#1b191f','#f3edf6','#3f3748','#ffffff','system-ui','pill','classic'],
 ['Lilac studio','#f4edf9','#43334f','#82649b','#ffffff','Arial','rounded','grid'],
 ['Pearl','#faf9f6','#3c3834','#eeeae3','#3c3834','Georgia','pill','classic'],
 ['Burgundy','#351d2a','#faeff3','#79445c','#ffffff','Georgia','rounded','editorial'],
].map(([name,bg,fg,button,buttonText,font,shape,layout])=>({name,bg,fg,button:button==='#fff'?'#ffffff':button,buttonText,font,shape,layout}));
export const fonts=['Arial','Georgia','Verdana','Trebuchet MS','Times New Roman','monospace','system-ui'];
export const defaultStyle={...themes[0],backgroundType:'solid',gradient:'#e0c9ed',backgroundImage:'',buttonStyle:'solid',alignment:'center',headingSize:32,bodySize:15,spacing:12,avatarShape:'circle',showBrand:false,...designDefaults};
export function newBlock(type='link',id=globalThis.crypto.randomUUID()){return {id,type,title:type==='heading'?'New section':type==='text'?'Add your text':type==='divider'?'':type==='faq'?'New question':type==='gallery'?'Image gallery':'New link',url:'',description:'',image:'',enabled:true,starts:'',ends:'',priority:'none',mobileUrl:'',desktopUrl:'',presentation:'auto',...(type==='gallery'?{slides:[],galleryLayout:'carousel',galleryRatio:'landscape',galleryColumns:2}:{})};}
export function newPage(name='Your brand'){return {heading:name,bio:'One place for everything we do.',tagline:'',avatar:'',banner:'',titleLogo:'',qrLogo:'',stickers:[],style:{...defaultStyle},blocks:[],seoTitle:'',seoDescription:'',utmSource:'',utmMedium:'',utmCampaign:'',campaignLink:''};}
export const demo={...newPage('SavvySphere Academy'),bio:'Practical data training. Expert consultancy. Meaningful career growth.',tagline:'Govern · Trust · Transform',blocks:[{...newBlock('card','academy'),title:'Explore our academy',description:'Build skills. Shape your future.',url:'https://savvyspheregroup.com'},{...newBlock('link','housing'),title:'Housing & property consultancy',url:'https://savvyspheregroup.com'},{...newBlock('link','instagram'),title:'Follow our journey',url:'https://linktr.ee/SavvysphereAcademy'}]};
export function safeUrl(value){try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null;}catch{return null;}}
export function activeBlock(b,now=Date.now()){return b.enabled!==false&&(!b.starts||Date.parse(b.starts)<=now)&&(!b.ends||Date.parse(b.ends)>now);}
export function validatePage(p){if(!p||!p.style||typeof p.style!=='object'||typeof p.heading!=='string'||!p.heading.trim()||p.heading.length>100||typeof p.bio!=='string'||p.bio.length>600||!Array.isArray(p.blocks)||p.blocks.length>100)return false;if(p.avatar&&!safeUrl(p.avatar)||p.banner&&!safeUrl(p.banner)||p.titleLogo&&!safeUrl(p.titleLogo)||p.style.backgroundImage&&!safeUrl(p.style.backgroundImage))return false;if(!validDesign(p.style,fonts))return false;if(p.style.headingSize!==undefined&&(!Number.isFinite(p.style.headingSize)||p.style.headingSize<18||p.style.headingSize>64))return false;if(p.style.backgroundType!==undefined&&!['solid','gradient','image','pattern'].includes(p.style.backgroundType))return false;if(p.style.shape!==undefined&&!['square','rounded','pill','custom'].includes(p.style.shape))return false;for(const k of ['bg','fg','button','buttonText','gradient'])if(p.style[k]&&!/^#[0-9a-f]{6}$/i.test(p.style[k]))return false;const ids=new Set();for(const b of p.blocks){if(typeof b.id!=='string'||!b.id||b.id.length>100||ids.has(b.id)||typeof b.title!=='string'||b.title.length>200||!['link','card','heading','text','divider','video','social','faq','gallery'].includes(b.type))return false;ids.add(b.id);if(b.url&&!safeUrl(b.url))return false;if(b.mobileUrl&&!safeUrl(b.mobileUrl)||b.desktopUrl&&!safeUrl(b.desktopUrl))return false;if(b.priority&&!['none','spotlight','pulse'].includes(b.priority))return false;if(b.presentation&&!['auto','classic','compact','featured'].includes(b.presentation))return false;if(b.description!==undefined&&(typeof b.description!=='string'||b.description.length>4000))return false;if(b.image&&!safeUrl(b.image))return false;if((b.starts&&!Number.isFinite(Date.parse(b.starts)))||(b.ends&&!Number.isFinite(Date.parse(b.ends)))||(b.starts&&b.ends&&Date.parse(b.starts)>=Date.parse(b.ends)))return false;}for(const [k,max] of [['seoTitle',70],['seoDescription',160],['utmSource',100],['utmMedium',100],['utmCampaign',100],['campaignLink',100]])if(p[k]!==undefined&&(typeof p[k]!=='string'||p[k].length>max))return false;return validCreative(p,safeUrl)&&JSON.stringify(p).length<190000;}
export function youtubeEmbed(url){try{const u=new URL(url);let id=u.hostname==='youtu.be'?u.pathname.slice(1):['www.youtube.com','youtube.com','m.youtube.com'].includes(u.hostname)?(u.searchParams.get('v')||u.pathname.match(/^\/shorts\/([^/]+)/)?.[1]):null;return /^[\w-]{11}$/.test(id||'')?'https://www.youtube-nocookie.com/embed/'+id:null;}catch{return null;}}
export function slugify(s){return s.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);}

export function deviceType(ua=''){return /tablet|ipad/i.test(ua)?'tablet':/mobile|android|iphone/i.test(ua)?'mobile':'desktop';}
export function destination(b,p,device='desktop'){
 const url=safeUrl((device==='mobile'||device==='tablet'?b.mobileUrl:b.desktopUrl)||b.url);
 if(!url)return null;
 const u=new URL(url);
 for(const [name,key] of [['utm_source','utmSource'],['utm_medium','utmMedium'],['utm_campaign','utmCampaign']])if(typeof p[key]==='string'&&p[key].trim()&&!u.searchParams.has(name))u.searchParams.set(name,p[key].trim());
 return u.href;
}
export function campaignDestination(p,device,now=Date.now()){
 const block=p.blocks.find(b=>b.id===p.campaignLink&&['link','card','social'].includes(b.type)&&activeBlock(b,now));
 const url=block&&destination(block,p,device);
 return url?{id:block.id,url}:null;
}
