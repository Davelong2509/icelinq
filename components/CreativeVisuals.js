'use client';
import {useState,useRef,useEffect} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import {safeUrl} from '../lib/model';
import {stickerSymbols} from '../lib/creative';
export function StickerLayer({items=[]}){return <div className="sticker-layer" aria-hidden="true">{items.map(s=><span key={s.id} className="sticker-art" style={{left:s.x+'%',top:s.y+'%',width:s.size,height:s.size,fontSize:s.size,color:s.color,opacity:s.opacity/100,transform:'translate(-50%,-50%) rotate('+s.rotation+'deg)'}}>{s.kind==='custom'?(safeUrl(s.image)&&<img src={safeUrl(s.image)} alt=""/>):stickerSymbols[s.kind]}</span>)}</div>}
export function Gallery({block}){
 const slides=(block.slides||[]).filter(x=>safeUrl(x.image)),track=useRef(null),[index,setIndex]=useState(0);
 const carousel=block.galleryLayout==='carousel',count=slides.length;
 useEffect(()=>{setIndex(i=>Math.min(i,Math.max(0,count-1)));},[count]);
 function go(n){const i=Math.max(0,Math.min(count-1,n)),el=track.current;if(!el)return;const child=el.children[i];if(child)el.scrollTo({left:child.offsetLeft-el.offsetLeft,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});setIndex(i);}
 function scroll(){const el=track.current;if(!el||!carousel)return;let best=0,dist=Infinity;Array.from(el.children).forEach((child,i)=>{const d=Math.abs(child.offsetLeft-el.offsetLeft-el.scrollLeft);if(d<dist){dist=d;best=i;}});setIndex(best);}
 if(!count)return null;
 return <section className="bio-gallery" aria-label={block.title||'Image gallery'}>{block.title&&<h2>{block.title}</h2>}<div ref={track} onScroll={scroll} className={'gallery-track gallery-'+(carousel?'carousel':'grid')} style={{'--gallery-cols':block.galleryColumns||2,'--gallery-ratio':block.galleryRatio==='square'?'1 / 1':block.galleryRatio==='portrait'?'3 / 4':'16 / 10'}}>{slides.map(item=><figure key={item.id}><img src={safeUrl(item.image)} alt={item.alt||item.caption||''} loading="lazy"/>{item.caption&&<figcaption>{item.caption}</figcaption>}</figure>)}</div>{carousel&&count>1&&<div className="gallery-navigation"><button type="button" aria-label="Previous image" disabled={index===0} onClick={()=>go(index-1)}><ChevronLeft size={18}/></button><div className="gallery-dots">{slides.map((item,i)=><button type="button" key={item.id} aria-label={'Go to image '+(i+1)} aria-current={index===i?'true':undefined} onClick={()=>go(i)} />)}</div><button type="button" aria-label="Next image" disabled={index===count-1} onClick={()=>go(index+1)}><ChevronRight size={18}/></button><span className="gallery-count" aria-live="polite">{index+1}/{count}</span></div>}</section>
}
