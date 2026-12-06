'use client';
import {useState,useEffect,useRef} from 'react';
import {newSticker,newSlide,stickerKinds,stickerSymbols,recommendations} from '../lib/creative';
import {paletteFromFile,paletteFromImage} from '../lib/creative-media';
import {safeUrl} from '../lib/model';
const Field=({label,children})=><label className="field"><span>{label}</span>{children}</label>;
const Select=({label,value,options,onChange})=><Field label={label}><select value={value} onChange={e=>onChange(e.target.value)}>{options.map(v=><option key={v} value={v}>{v}</option>)}</select></Field>;
const Range=({label,value,min,max,onChange})=><Field label={label+' · '+value}><input type="range" min={min} max={max} value={value} onChange={e=>onChange(+e.target.value)}/></Field>;
export function StickerEditor({page,edit,imageField}){
 const items=page.stickers||[],[selected,setSelected]=useState('');
 const sticker=items.find(x=>x.id===selected)||items[0];
 const patch=(id,key,val)=>edit(p=>({...p,stickers:(p.stickers||[]).map(s=>s.id===id?{...s,[key]:val}:s)}));
 const add=()=>{const next=newSticker();edit(p=>({...p,stickers:[...(p.stickers||[]),next].slice(0,8)}));setSelected(next.id);};
 return <section className="panel fields creative-controls"><div className="design-section-title"><h3>Stickers & overlays</h3><small>{items.length}/8</small></div><p className="design-note">Decorate the profile header with shapes or uploaded transparent artwork. Drag-free placement sliders give precise control on every screen.</p><div className="sticker-picker">{items.map(s=><button key={s.id} className={'secondary '+(s.id===sticker?.id?'selected':'')} onClick={()=>setSelected(s.id)} aria-label={'Select '+s.kind}>{s.kind==='custom'?(safeUrl(s.image)?<img src={safeUrl(s.image)} alt=""/>:'Image'):stickerSymbols[s.kind]}</button>)}<button className="secondary" disabled={items.length>=8} onClick={add}>+ Add</button></div>{sticker&&<><Select label="Artwork" value={sticker.kind} options={stickerKinds} onChange={v=>patch(sticker.id,'kind',v)}/>{sticker.kind==='custom'?imageField('Transparent overlay artwork',sticker.image,v=>patch(sticker.id,'image',v)):<Field label="Sticker colour"><input type="color" value={sticker.color} onChange={e=>patch(sticker.id,'color',e.target.value)}/></Field>}<div className="two-col">{[['x','Horizontal position',0,100],['y','Vertical position',0,100],['size','Size (px)',20,130],['rotation','Rotation (°)',-180,180],['opacity','Opacity (%)',10,100]].map(([k,label,min,max])=><Range key={k} label={label} min={min} max={max} value={sticker[k]} onChange={v=>patch(sticker.id,k,v)}/>)}</div><button className="secondary" onClick={()=>edit(p=>({...p,stickers:(p.stickers||[]).filter(s=>s.id!==sticker.id)}))}>Remove sticker</button></>}</section>;
}
export function GalleryEditor({block:b,edit,imageField}){
 const patch=(key,value)=>edit(p=>({...p,blocks:p.blocks.map(x=>x.id===b.id?{...x,[key]:value}:x)}));
 const slides=b.slides||[],change=(fn)=>edit(p=>({...p,blocks:p.blocks.map(x=>x.id===b.id?{...x,slides:fn(x.slides||[])}:x)}));
 const update=(id,key,v)=>change(items=>items.map(x=>x.id===id?{...x,[key]:v}:x));
 function move(index,delta){change(items=>{const next=[...items],to=index+delta;if(to<0||to>=next.length)return items;next.splice(to,0,next.splice(index,1)[0]);return next;});}
 return <div className="fields gallery-editor"><div className="two-col"><Select label="Display" value={b.galleryLayout||'carousel'} options={['carousel','grid']} onChange={v=>patch('galleryLayout',v)}/><Select label="Photo aspect ratio" value={b.galleryRatio||'landscape'} options={['landscape','portrait','square']} onChange={v=>patch('galleryRatio',v)}/></div>{b.galleryLayout==='grid'&&<Range label="Grid columns" min={1} max={3} value={b.galleryColumns||2} onChange={v=>patch('galleryColumns',v)}/>}
 {slides.map((item,i)=><div className="panel fields" key={item.id}><div className="inline"><strong>Image {i+1}</strong><button className="secondary" disabled={!i} onClick={()=>move(i,-1)} aria-label="Move image up">↑</button><button className="secondary" disabled={i===slides.length-1} onClick={()=>move(i,1)} aria-label="Move image down">↓</button><button className="secondary" onClick={()=>change(items=>items.filter(x=>x.id!==item.id))}>Remove</button></div>{imageField('Gallery photo',item.image,v=>update(item.id,'image',v))}<Field label="Caption (optional)"><input maxLength={160} value={item.caption} onChange={e=>update(item.id,'caption',e.target.value)}/></Field><Field label="Image description for accessibility"><input maxLength={160} value={item.alt} onChange={e=>update(item.id,'alt',e.target.value)}/></Field></div>)}
 <button className="secondary" disabled={slides.length>=12} onClick={()=>change(items=>[...items,newSlide()].slice(0,12))}>+ Add gallery image ({slides.length}/12)</button><p className="design-note">Visitors can swipe carousels or use arrows and dots. Photos are not outbound links; no click events are generated for gallery navigation.</p></div>;
}
export function Recommendations({page,edit}){
 const [palette,setPalette]=useState([]),[vibe,setVibe]=useState('editorial'),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[source,setSource]=useState('avatar');
 const sources={avatar:page.avatar,banner:page.banner,logo:page.titleLogo,wallpaper:page.style?.backgroundImage};
 const run=useRef(0),selectedURL=safeUrl(sources[source]);
 async function extract(task){const id=++run.current;setBusy(true);setStatus('Extracting colours…');try{const p=await task();if(id===run.current){setPalette(p);setStatus('Palette ready. Apply any suggested design below.');}}catch(err){if(id===run.current){setPalette([]);setStatus(err.message);}}finally{if(id===run.current)setBusy(false);}}
 useEffect(()=>{if(selectedURL)extract(()=>paletteFromImage(selectedURL));else{setPalette([]);setStatus('');setBusy(false);}return()=>{run.current++;};},[selectedURL,source]);
 const suggestions=recommendations(palette,vibe,Boolean(safeUrl(page.avatar)));
 return <section className="panel fields creative-controls"><div className="design-section-title"><h3>Design recommendations</h3><small>LOCAL DESIGN ENGINE</small></div><p className="design-note">Build a coordinated design from your photograph or logo. Analysis happens in your browser, not through an AI service.</p>
 <Select label="Design direction" value={vibe} options={['editorial','minimal','bold']} onChange={setVibe}/>
 <Select label="Existing photo source" value={source} options={Object.keys(sources)} onChange={setSource}/>
 <button className="secondary" disabled={busy||!safeUrl(sources[source])} onClick={()=>extract(()=>paletteFromImage(sources[source]))}>Extract colours from selected image</button>
 <Field label="Or analyse a local photo (not uploaded)"><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" disabled={busy} onChange={e=>{const file=e.target.files[0];if(file)extract(()=>paletteFromFile(file));e.target.value='';}}/></Field>
 {status&&<p className="design-note" role="status">{status}</p>}
 {palette.length>0&&<div className="palette-swatches">{palette.map(c=><span key={c} title={c}><i style={{background:c}}/><small>{c}</small></span>)}</div>}
 <div className="recommendation-grid">{suggestions.map(r=><button key={r.name} className="recommendation-card" onClick={()=>edit(p=>({...p,style:{...p.style,...r.style}}))}><div className="recommendation-sample" style={{background:r.style.bg,color:r.style.fg,fontFamily:r.style.titleFont}}><span>Aa</span><i style={{background:r.style.button,color:r.style.buttonText}}>Link</i><i style={{background:r.style.button,color:r.style.buttonText}}>Link</i></div><strong>{r.name}</strong><small>Apply design ↗</small></button>)}</div><small className="design-note">Recommendations change layout and styling only, not your links, images or text. Changes can be undone in Settings; live publishing follows your existing toggle.</small></section>;
}
