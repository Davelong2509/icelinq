'use client';
import {fonts} from '../lib/model';
import {designDefaults,headerLayouts,headerPreset,numberControls,designChoices} from '../lib/design';
const F=({label,children})=><label className="field"><span>{label}</span>{children}</label>;
const Dropdown=({label,value,options,change})=><F label={label}><select value={value} onChange={e=>change(e.target.value)}>{options.map(v=><option key={v} value={v}>{v==='inherit'?'Use page font / alignment':v.charAt(0).toUpperCase()+v.slice(1)}</option>)}</select></F>;
const Range=({label,value,limits,change,unit=''})=><F label={<>{label} <small className="range-value">· {value}{unit}</small></>}><input type="range" min={limits[0]} max={limits[1]} value={value} onChange={e=>change(+e.target.value)}/></F>;
const Colour=({label,value,fallback,change})=><F label={label}><div className="color-field"><input type="color" value={value||fallback} onChange={e=>change(e.target.value)}/><span>{value||'Inherited'}</span>{fallback&&value&&<button type="button" className="secondary" onClick={()=>change('')}>Reset</button>}</div></F>;
const Toggle=({label,value,change})=><label className="toggle"><input type="checkbox" checked={Boolean(value)} onChange={e=>change(e.target.checked)}/>{label}</label>;
export function DesignControls({section,s,page,style,prop,edit,imageField}){
 const choose=(key,label,options=designChoices[key])=><Dropdown label={label} value={s[key]} options={options} change={v=>style(key,v)}/>;
 const range=(key,label,unit='px')=><Range label={label} value={s[key]} limits={numberControls[key]} change={v=>style(key,v)} unit={unit}/>;
 const colour=(key,label,fallback)=><Colour label={label} value={s[key]} fallback={fallback} change={v=>style(key,v)}/>;
 const toggle=(key,label)=><Toggle label={label} value={s[key]} change={v=>style(key,v)}/>;
 if(section==='header')return <div className="panel fields premium-controls"><div className="design-section-title"><h3>Header studio</h3><small>5 layouts</small></div>
 <div className="header-layout-grid">{headerLayouts.map(layout=><button type="button" className={'header-layout-option '+(s.headerLayout===layout?'active':'')} aria-pressed={s.headerLayout===layout} key={layout} onClick={()=>edit(p=>({...p,style:{...s,...headerPreset(layout)}}))}><div className={'header-layout-visual '+layout}><i/><b/><span/><span/></div><small>{layout[0].toUpperCase()+layout.slice(1)}</small></button>)}</div>
 <p className="design-note">{({classic:'A timeless avatar and title.',hero:'An edge-to-edge portrait that fades into the page. Use a portrait or square photo and adjust its crop.',banner:'A separate cover image behind a circular profile photo.',cutout:'A large transparent portrait or logo. Upload an already transparent PNG or WebP; no automatic background removal.',shape:'A decorative portrait frame below the title.'})[s.headerLayout]}</p>
 {s.headerLayout==='banner'&&imageField('Separate banner / cover image',page.banner||'',v=>prop('banner',v))}
 {s.headerLayout!=='classic'&&<>{range('headerHeight','Image height')}{['hero','banner'].includes(s.headerLayout)&&range('headerFade','Fade into background','%')}{range('headerX','Horizontal crop','%')}{range('headerY','Vertical crop','%')}{range('headerZoom','Image zoom','%')}{toggle('headerMonochrome','Black and white portrait')}{s.headerLayout==='shape'&&choose('headerShape','Decorative frame')}</>}
 {['classic','banner'].includes(s.headerLayout)&&range('avatarSize','Avatar size')}
 {range('headerGap','Header spacing')}
 <h3>Title and branding</h3>{choose('titleMode','Display title as')}
 {s.titleMode!=='text'&&<>{imageField('Title logo (transparent image recommended)',page.titleLogo||'',v=>prop('titleLogo',v))}{range('titleLogoWidth','Logo width')}</>}
 {s.titleMode!=='logo'&&<>{choose('titleFont','Title font',['inherit',...fonts])}{colour('titleColor','Title colour',s.fg)}{choose('titleWeight','Title font weight')}<Range label="Title size" value={s.headingSize} limits={[18,64]} change={v=>style('headingSize',v)} unit="px"/></>}
 <h3>Bio typography</h3>{choose('bioFont','Bio font',['inherit',...fonts])}{colour('bioColor','Bio colour',s.fg)}{range('bioSize','Bio font size')}{toggle('hideBio','Hide biography')}
 </div>;
 if(section==='wallpaper')return <div className="panel fields premium-controls"><h3>Wallpaper</h3>
 {choose('backgroundType','Wallpaper type',['solid','gradient','image','pattern'])}
 <Colour label="Page colour" value={s.bg} change={v=>style('bg',v)}/>
 {s.backgroundType==='gradient'&&<><Colour label="Gradient second colour" value={s.gradient} change={v=>style('gradient',v)}/>{range('gradientAngle','Gradient direction','°')}</>}
 {s.backgroundType==='image'&&<>{imageField('Wallpaper image or GIF',s.backgroundImage,v=>style('backgroundImage',v))}{range('wallpaperOverlay','Colour overlay opacity','%')}{range('wallpaperX','Horizontal position','%')}{range('wallpaperY','Vertical position','%')}{choose('wallpaperFit','Image fit')}</>}
 {s.backgroundType==='pattern'&&choose('wallpaperPattern','Pattern')}
 <h3>Page dimensions</h3>{range('contentWidth','Maximum content width')}{range('pagePadding','Horizontal padding')}
 <p className="design-note">The page remains responsive on smaller screens.</p></div>;
 if(section==='buttons')return <div className="panel fields premium-controls"><h3>Button studio</h3>{choose('shape','Button shape',['square','rounded','pill','custom'])}{s.shape==='custom'&&range('buttonRadius','Corner radius')}{choose('buttonStyle','Button fill',['solid','outline','soft'])}{range('buttonOpacity','Fill opacity','%')}<div className="two-col"><Colour label="Fill colour" value={s.button} change={v=>style('button',v)}/><Colour label="Button text" value={s.buttonText} change={v=>style('buttonText',v)}/></div>{colour('buttonBorderColor','Border colour',s.button)}{range('buttonBorderWidth','Border thickness')}{choose('buttonShadow','Shadow effect')}{range('buttonHeight','Minimum button height')}{choose('buttonFont','Button font',['inherit',...fonts])}{choose('buttonWeight','Button text weight')}{choose('buttonAlign','Button text alignment')}{choose('thumbnailShape','Thumbnail shape')}{range('thumbnailSize','Thumbnail size')}
 </div>;
 if(section==='social')return <div className="panel fields premium-controls"><h3>Social icons</h3>{choose('socialPlacement','Placement')}{s.socialPlacement!=='links'&&<>{choose('socialStyle','Icon style')}{range('socialSize','Icon size')}</>}<p className="design-note">Add Social blocks in Links. Top or bottom placement converts them into a compact icon row; individual clicks still count.</p></div>;
 return null;
}
export function QRControls({s,style}){return <div className="fields"><h3>QR code appearance</h3><div className="two-col"><Colour label="Dark modules" value={s.qrDark} change={v=>style('qrDark',v)}/><Colour label="Light background" value={s.qrLight} change={v=>style('qrLight',v)}/></div><button className="secondary" onClick={()=>{style('qrDark',designDefaults.qrDark);style('qrLight',designDefaults.qrLight)}}>Reset QR colours</button></div>;}
