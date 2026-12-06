'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowUpRight,Link2,Instagram,Youtube,Facebook,Linkedin,Github,Music2,Globe} from 'lucide-react';
import {activeBlock,defaultStyle,safeUrl,youtubeEmbed,fonts,destination,deviceType,campaignDestination} from '../lib/model';
import {buttonAppearance,opacityHex,socialKind} from '../lib/design';
import ProfileHeader from './ProfileHeader';
import {Gallery} from './CreativeVisuals';
const icons={instagram:Instagram,youtube:Youtube,facebook:Facebook,linkedin:Linkedin,github:Github,tiktok:Music2,x:Globe,website:Globe};
export function track(slug,kind,blockId){if(!slug)return;const data=JSON.stringify({slug,kind,blockId,source:document.referrer?(()=>{try{return new URL(document.referrer).hostname}catch{return 'direct'}})():'direct',device:deviceType(navigator.userAgent),qr:new URLSearchParams(location.search).get('src')==='qr'});fetch('/api/track',{method:'POST',headers:{'Content-Type':'application/json'},body:data,keepalive:true}).catch(()=>{});}
export default function BioPage({page,slug,preview=false,previewDevice='mobile',allowRedirect=true}){
 const seen=useRef(false),[device,setDevice]=useState('desktop');
 useEffect(()=>{const d=deviceType(navigator.userAgent);setDevice(d);if(!preview&&slug&&!seen.current){seen.current=true;track(slug,'view');if(allowRedirect){const target=campaignDestination(page,d);if(target&&new URL(target.url).origin!==location.origin){track(slug,'click',target.id);location.replace(target.url);}}}},[slug,preview,allowRedirect,page.campaignLink]);
 const s={...defaultStyle,...page.style};
 const wallpaper=safeUrl(s.backgroundImage),overlay=s.bg+opacityHex(s.wallpaperOverlay);
 const bg=s.backgroundType==='gradient'?'linear-gradient('+s.gradientAngle+'deg,'+s.bg+','+s.gradient+')':s.backgroundType==='image'&&wallpaper?'linear-gradient('+overlay+','+overlay+'),url('+JSON.stringify(wallpaper)+') '+s.wallpaperX+'% '+s.wallpaperY+'%/'+s.wallpaperFit+' no-repeat':s.bg;
 const bs=buttonAppearance(s),visible=page.blocks.filter(b=>preview?b.enabled!==false:activeBlock(b)),targetDevice=preview?previewDevice:device;
 const action=b=>{const url=destination(b,page,targetDevice);return {href:preview?undefined:url||undefined,onClick:()=>!preview&&url&&track(slug,'click',b.id),rel:'noopener noreferrer',target:preview?undefined:'_blank'};};
 const socials=s.socialPlacement==='links'?[]:visible.filter(b=>b.type==='social'&&destination(b,page,targetDevice));
 const socialBar=socials.length>0&&<div className={'bio-socials social-'+s.socialStyle} style={{justifyContent:s.alignment==='left'?'flex-start':s.alignment==='right'?'flex-end':'center'}}>{socials.map(b=>{const I=icons[socialKind(destination(b,page,targetDevice))];return <a key={b.id} {...action(b)} aria-label={b.title} title={b.title} style={{color:s.socialStyle==='filled'?s.buttonText:s.fg,background:s.socialStyle==='filled'?s.button:'transparent',border:s.socialStyle==='outline'?'1px solid currentColor':'0'}}><I size={s.socialSize}/></a>})}</div>;
 const renderBlock=b=>{const image=safeUrl(b.image),video=youtubeEmbed(b.url);if(b.type==='gallery')return <Gallery key={b.id} block={b}/>;if(b.type==='heading')return <h2 key={b.id}>{b.title}</h2>;if(b.type==='text')return <p key={b.id} className="text-block">{b.title}</p>;if(b.type==='divider')return <hr key={b.id}/>;if(b.type==='faq')return <details className="bio-faq" key={b.id} style={bs}><summary>{b.title}</summary><p>{b.description}</p></details>;if(b.type==='video'&&video)return <div key={b.id} className="video-block">{preview?<div className="video-placeholder">Video preview</div>:<iframe title={b.title} src={video} loading="lazy" allowFullScreen/>}<p>{b.title}</p></div>;
 const mode=b.presentation&&b.presentation!=='auto'?b.presentation:b.type==='card'?'featured':'classic';
 return <a key={b.id} className={'bio-link link-'+mode+' '+(mode==='featured'?'featured ':'')+(b.priority==='spotlight'?'priority-spotlight':b.priority==='pulse'?'priority-pulse':'')} style={{...bs,...(mode==='compact'?{minHeight:44}:{}),'--thumbnail-size':s.thumbnailSize+'px','--thumbnail-radius':s.thumbnailShape==='circle'?'50%':s.thumbnailShape==='square'?'0':'9px'}} {...action(b)}>{image&&mode!=='compact'&&<img src={image} alt=""/>}<div className="link-copy"><strong>{b.title}</strong>{b.description&&mode!=='compact'&&<small>{b.description}</small>}</div><ArrowUpRight size={mode==='compact'?14:17}/></a>;
 };
 return <div className={'bio premium-bio '+(s.layout==='editorial'?'bio-editorial ':'')+(s.backgroundType==='pattern'?'wallpaper-'+s.wallpaperPattern:'')} style={{background:bg,color:s.fg,fontFamily:fonts.includes(s.font)?s.font:'Arial',textAlign:s.alignment,fontSize:s.bodySize,'--page-pad':s.pagePadding+'px','--page-color':s.bg,'--pattern-color':s.fg+'12'}}>
 <div className="bio-inner" style={{maxWidth:s.contentWidth}}>
 <ProfileHeader page={page} s={s}>{s.socialPlacement==='top'&&socialBar}</ProfileHeader>
 <div className={'bio-blocks '+(s.layout==='grid'?'bio-grid':'')} style={{gap:s.spacing}}>{visible.filter(b=>s.socialPlacement==='links'||b.type!=='social'||!destination(b,page,targetDevice)).map(renderBlock)}</div>
 {s.socialPlacement==='bottom'&&socialBar}{s.showBrand&&<footer className="bio-brand"><Link2 size={14}/> Made with IceLinq</footer>}</div></div>;
}
