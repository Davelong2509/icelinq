// Pure helpers for the creative studio. No remote AI or image processing.
export const stickerKinds=['sparkle','star','orbit','heart','flower','sunburst','ring','custom'];
export const stickerSymbols={sparkle:'✧',star:'★',orbit:'◎',heart:'♡',flower:'✿',sunburst:'✺',ring:'○'};
const hex=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v);
const between=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
export function newSticker(id=globalThis.crypto.randomUUID()){return {id,kind:'sparkle',image:'',x:80,y:18,size:54,rotation:0,opacity:90,color:'#ffffff'};}
export function newSlide(id=globalThis.crypto.randomUUID()){return {id,image:'',caption:'',alt:''};}
export function validCreative(p,safeUrl){
 if(p.qrLogo!==undefined&&p.qrLogo!==''&&!safeUrl(p.qrLogo))return false;
 if(p.stickers!==undefined){
  if(!Array.isArray(p.stickers)||p.stickers.length>8)return false;
  const ids=new Set();for(const s of p.stickers){if(!s||typeof s.id!=='string'||!s.id||s.id.length>100||ids.has(s.id)||!stickerKinds.includes(s.kind)||!hex(s.color)||!between(s.x,0,100)||!between(s.y,0,100)||!between(s.size,20,130)||!between(s.rotation,-180,180)||!between(s.opacity,10,100)||s.image&&!safeUrl(s.image))return false;ids.add(s.id);}
 }
 for(const b of p.blocks){
  if(b.type!=='gallery')continue;
  if(!Array.isArray(b.slides)||b.slides.length>12||!['grid','carousel'].includes(b.galleryLayout)||!['square','portrait','landscape'].includes(b.galleryRatio)||!between(b.galleryColumns,1,3)||!Number.isInteger(b.galleryColumns))return false;
  const ids=new Set();for(const item of b.slides){if(!item||typeof item.id!=='string'||!item.id||item.id.length>100||ids.has(item.id)||typeof item.image!=='string'||item.image&&!safeUrl(item.image)||typeof item.caption!=='string'||item.caption.length>160||typeof item.alt!=='string'||item.alt.length>160)return false;ids.add(item.id);}
 }
 return true;
}
export function extractPalette(data,limit=6){
 const bins=new Map();for(let i=0;i+3<data.length;i+=4){if(data[i+3]<128)continue;const r=data[i],g=data[i+1],b=data[i+2],key=[r,g,b].map(v=>v>>5).join(',');const a=bins.get(key)||[0,0,0,0];a[0]+=r;a[1]+=g;a[2]+=b;a[3]++;bins.set(key,a);}
 const rgb=[...bins.values()].sort((a,b)=>b[3]-a[3]).map(a=>a.slice(0,3).map(v=>Math.round(v/a[3])));
 const selected=[];for(const c of rgb){if(selected.every(d=>Math.hypot(...c.map((v,i)=>v-d[i]))>=35))selected.push(c);if(selected.length>=limit)break;}return selected.map(c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''));
}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const toHex=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
export const mix=(a,b,t)=>toHex(rgb(a).map((v,i)=>v*(1-t)+rgb(b)[i]*t));
export function luminance(h){return rgb(h).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);}
export function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
export function readable(bg){return contrast(bg,'#ffffff')>=contrast(bg,'#161616')?'#ffffff':'#161616';}
export function recommendations(palette=[],vibe='editorial',hasPhoto=false){
 const valid=palette.filter(hex);const main=valid[0]||'#674178',accent=valid.find(c=>Math.max(...rgb(c))-Math.min(...rgb(c))>32)||main;
 const light=mix(main,'#ffffff',.88),dark=mix(main,'#101010',.78),bold=mix(accent,'#101010',.35);
 const base={titleColor:'',bioColor:'',buttonBorderColor:'',buttonStyle:'solid',buttonOpacity:100,buttonBorderWidth:0,backgroundType:'solid',titleWeight:'700',shape:'custom',buttonRadius:16,buttonHeight:58,headerLayout:hasPhoto&&vibe!=='minimal'?'hero':'classic',headerHeight:410,headerFade:55,headerGap:12,layout:'classic',alignment:'center',headerMonochrome:false,buttonAlign:'center'};
 const make=(name,bg,button,extra)=>({name,style:{...base,bg,gradient:mix(bg,button,.15),fg:readable(bg),button,buttonText:readable(button),...extra}});
 const options=[make('Soft editorial',light,bold,{titleFont:'Georgia',font:'Arial',headingSize:38,buttonShadow:'soft'}),make('After hours',dark,mix(accent,'#ffffff',.12),{titleFont:'Georgia',font:'system-ui',headingSize:40,buttonShadow:'floating'}),make('Clean essentials','#f8f8f8',mix(main,'#161616',.4),{titleFont:'system-ui',font:'system-ui',headingSize:32,headerLayout:'classic',buttonShadow:'none',buttonRadius:10})];
 return vibe==='minimal'?[options[2],options[0],options[1]]:vibe==='bold'?[options[1],options[0],options[2]]:options;
}
export function qrLogoBounds(width,fraction=.14){const size=Math.floor(width*Math.min(.16,Math.max(.08,fraction)));return {size,x:Math.floor((width-size)/2),y:Math.floor((width-size)/2)};}
