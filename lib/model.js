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
].map(([name,bg,fg,button,buttonText,font,shape,layout])=>({name,bg,fg,button:button==='#fff'?'#ffffff':button,buttonText,font,shape,layout}));
export const fonts=['Arial','Georgia','Verdana','Trebuchet MS','Times New Roman','monospace','system-ui'];
export const defaultStyle={...themes[0],backgroundType:'solid',gradient:'#e0c9ed',backgroundImage:'',buttonStyle:'solid',alignment:'center',headingSize:32,bodySize:15,spacing:12,avatarShape:'circle',showBrand:false};
export function newBlock(type='link',id=globalThis.crypto.randomUUID()){return {id,type,title:type==='heading'?'New section':type==='text'?'Add your text':type==='divider'?'': 'New link',url:'',description:'',image:'',enabled:true,starts:'',ends:''};}
export function newPage(name='Your brand'){return {heading:name,bio:'One place for everything we do.',tagline:'',avatar:'',style:{...defaultStyle},blocks:[]};}
export const demo={...newPage('SavvySphere Academy'),bio:'Practical data training. Expert consultancy. Meaningful career growth.',tagline:'Govern · Trust · Transform',blocks:[{...newBlock('card','academy'),title:'Explore our academy',description:'Build skills. Shape your future.',url:'https://savvyspheregroup.com'},{...newBlock('link','housing'),title:'Housing & property consultancy',url:'https://savvyspheregroup.com'},{...newBlock('link','instagram'),title:'Follow our journey',url:'https://linktr.ee/SavvysphereAcademy'}]};
export function safeUrl(value){try{const u=new URL(value);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null;}catch{return null;}}
export function activeBlock(b,now=Date.now()){return b.enabled!==false&&(!b.starts||Date.parse(b.starts)<=now)&&(!b.ends||Date.parse(b.ends)>now);}
export function validatePage(p){if(!p||!p.style||typeof p.style!=='object'||typeof p.heading!=='string'||!p.heading.trim()||p.heading.length>100||typeof p.bio!=='string'||p.bio.length>600||!Array.isArray(p.blocks)||p.blocks.length>100)return false;if(p.avatar&&!safeUrl(p.avatar)||p.style.backgroundImage&&!safeUrl(p.style.backgroundImage))return false;for(const k of ['bg','fg','button','buttonText','gradient'])if(p.style[k]&&!/^#[0-9a-f]{6}$/i.test(p.style[k]))return false;const ids=new Set();for(const b of p.blocks){if(typeof b.id!=='string'||!b.id||b.id.length>100||ids.has(b.id)||typeof b.title!=='string'||b.title.length>200||!['link','card','heading','text','divider','video','social'].includes(b.type))return false;ids.add(b.id);if(b.url&&!safeUrl(b.url))return false;if(b.image&&!safeUrl(b.image))return false;if((b.starts&&!Number.isFinite(Date.parse(b.starts)))||(b.ends&&!Number.isFinite(Date.parse(b.ends)))||(b.starts&&b.ends&&Date.parse(b.starts)>=Date.parse(b.ends)))return false;}return JSON.stringify(p).length<200000;}
export function youtubeEmbed(url){try{const u=new URL(url);let id=u.hostname==='youtu.be'?u.pathname.slice(1):['www.youtube.com','youtube.com','m.youtube.com'].includes(u.hostname)?(u.searchParams.get('v')||u.pathname.match(/^\/shorts\/([^/]+)/)?.[1]):null;return /^[\w-]{11}$/.test(id||'')?'https://www.youtube-nocookie.com/embed/'+id:null;}catch{return null;}}
export function slugify(s){return s.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);}
