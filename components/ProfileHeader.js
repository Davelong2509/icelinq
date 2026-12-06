'use client';
import {safeUrl} from '../lib/model';
import {StickerLayer} from './CreativeVisuals';
export default function ProfileHeader({page,s,children}){
 const layout=s.headerLayout||'classic',avatar=safeUrl(page.avatar),banner=safeUrl(page.banner)||avatar,titleLogo=safeUrl(page.titleLogo);
 const title=<div className="bio-title-group" style={{gap:s.headerGap}}>{(s.titleMode==='logo'||s.titleMode==='both')&&titleLogo&&<img className="bio-title-logo" src={titleLogo} alt={page.heading} style={{width:s.titleLogoWidth}}/>}{(s.titleMode!=='logo'||!titleLogo)&&<h1 style={{fontSize:s.headingSize,fontFamily:s.titleFont==='inherit'?s.font:s.titleFont,color:s.titleColor||s.fg,fontWeight:Number(s.titleWeight)}}>{page.heading}</h1>}</div>;
 const description=<div className="bio-header-copy" style={{gap:s.headerGap}}>{title}{!s.hideBio&&page.bio&&<p style={{fontSize:s.bioSize,color:s.bioColor||s.fg,fontFamily:s.bioFont==='inherit'?s.font:s.bioFont}}>{page.bio}</p>}{page.tagline&&<small className="tagline">{page.tagline}</small>}{children}</div>;
 const avatarStyle={width:s.avatarSize,height:s.avatarSize,borderRadius:s.avatarShape==='circle'?'50%':s.avatarShape==='rounded'?18:0};
 const thumb=avatar?<img className="avatar" src={avatar} alt="" style={avatarStyle}/>:<div className="avatar monogram" style={{...avatarStyle,background:s.button,color:s.buttonText}}>{page.heading?.slice(0,1)||'L'}</div>;
 const photo=(src,kind)=><div className={'profile-art profile-art-'+kind} style={{height:s.headerHeight,'--fade':s.headerFade+'%','--fade-bg':s.bg,'--art-position':s.headerX+'% '+s.headerY+'%','--art-scale':s.headerZoom/100,'--art-filter':s.headerMonochrome?'grayscale(1)':'none'}}>{src?<img src={src} alt="" loading="eager"/>:<div className="profile-art-placeholder" style={{background:'linear-gradient(135deg,'+s.button+','+s.gradient+')',color:s.buttonText}}>{page.heading?.slice(0,1)||'L'}</div>}{(kind==='hero'||kind==='banner')&&s.headerFade>0&&<span className="profile-art-fade" aria-hidden="true"/>}</div>;
 return <header className={'bio-head premium-header header-'+layout} style={{gap:s.headerGap,textAlign:s.alignment}}>
 {layout==='classic'&&<>{thumb}{description}</>}
 {layout==='hero'&&<>{photo(avatar,'hero')}<div className="hero-copy" style={{marginTop:s.headerFade>0?-Math.min(30,s.headerFade/2):0}}>{description}</div></>}
 {layout==='banner'&&<>{photo(banner,'banner')}<div className="banner-avatar" style={{marginTop:-Math.round(s.avatarSize*.48)}}>{thumb}</div>{description}</>}
 {layout==='cutout'&&<div className="cutout-wrap">{photo(avatar,'cutout')}{description}</div>}
 {layout==='shape'&&<>{title}<div className={'shape-frame shape-'+s.headerShape}>{photo(avatar,'shape')}</div><div className="bio-header-copy" style={{gap:s.headerGap}}>{!s.hideBio&&page.bio&&<p style={{fontSize:s.bioSize,color:s.bioColor||s.fg,fontFamily:s.bioFont==='inherit'?s.font:s.bioFont}}>{page.bio}</p>}{page.tagline&&<small className="tagline">{page.tagline}</small>}{children}</div></>}
 <StickerLayer items={page.stickers||[]}/>
 </header>;
}
