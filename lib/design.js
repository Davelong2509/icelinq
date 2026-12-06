// Optional design fields keep existing published documents backward compatible.
export const headerLayouts=['classic','hero','banner','cutout','shape'];
export const designDefaults={headerLayout:'classic',headerHeight:380,headerFade:48,headerX:50,headerY:35,headerZoom:100,headerMonochrome:false,headerShape:'arch',headerGap:12,avatarSize:86,titleMode:'text',titleFont:'inherit',titleColor:'',titleWeight:'700',titleLogoWidth:220,bioFont:'inherit',bioColor:'',bioSize:15,hideBio:false,gradientAngle:150,wallpaperOverlay:73,wallpaperX:50,wallpaperY:50,wallpaperFit:'cover',wallpaperPattern:'dots',contentWidth:560,pagePadding:20,buttonRadius:16,buttonBorderWidth:1,buttonBorderColor:'',buttonOpacity:100,buttonShadow:'none',buttonHeight:56,buttonFont:'inherit',buttonWeight:'600',buttonAlign:'inherit',thumbnailShape:'rounded',thumbnailSize:45,socialPlacement:'links',socialSize:22,socialStyle:'plain',qrDark:'#161616',qrLight:'#ffffff'};
export const numberControls={headerHeight:[180,600],headerFade:[0,100],headerX:[0,100],headerY:[0,100],headerZoom:[100,170],headerGap:[4,36],avatarSize:[48,160],titleLogoWidth:[80,320],bioSize:[11,24],gradientAngle:[0,360],wallpaperOverlay:[0,100],wallpaperX:[0,100],wallpaperY:[0,100],contentWidth:[360,760],pagePadding:[10,36],buttonRadius:[0,48],buttonBorderWidth:[0,4],buttonOpacity:[20,100],buttonHeight:[44,96],thumbnailSize:[28,72],socialSize:[16,34]};
export const designChoices={headerLayout:headerLayouts,headerShape:['arch','circle','rounded','diamond','organic'],titleMode:['text','logo','both'],titleWeight:['400','500','600','700','800'],wallpaperFit:['cover','contain'],wallpaperPattern:['dots','grid','diagonal'],buttonShadow:['none','soft','floating','hard'],buttonWeight:['400','500','600','700','800'],buttonAlign:['inherit','left','center','right'],thumbnailShape:['square','rounded','circle'],socialPlacement:['links','top','bottom'],socialStyle:['plain','outline','filled']};
const hex=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v);
export function validDesign(s,fonts){
 for(const [key,[min,max]] of Object.entries(numberControls))if(s[key]!==undefined&&(!Number.isFinite(s[key])||s[key]<min||s[key]>max))return false;
 for(const [key,values] of Object.entries(designChoices))if(s[key]!==undefined&&!values.includes(s[key]))return false;
 for(const key of ['titleFont','bioFont','buttonFont'])if(s[key]!==undefined&&!['inherit',...fonts].includes(s[key]))return false;
 for(const key of ['titleColor','bioColor','buttonBorderColor'])if(s[key]!==undefined&&s[key]!==''&&!hex(s[key]))return false;
 for(const key of ['qrDark','qrLight'])if(s[key]!==undefined&&!hex(s[key]))return false;
 for(const key of ['headerMonochrome','hideBio'])if(s[key]!==undefined&&typeof s[key]!=='boolean')return false;
 return true;
}
export function opacityHex(n){return Math.round(Math.max(0,Math.min(100,n))*2.55).toString(16).padStart(2,'0');}
export function headerPreset(layout){return {headerLayout:layout,...(layout==='hero'?{headerHeight:410,headerFade:55,headerGap:10,headerY:32,headingSize:38,titleFont:'Georgia'}:layout==='banner'?{headerHeight:220,headerFade:42,avatarSize:92}:layout==='cutout'?{headerHeight:300,headerFade:0,headingSize:44}:layout==='shape'?{headerHeight:265,headerShape:'arch',headerFade:0,headingSize:40}:{headerGap:12,avatarSize:86})};}
export function buttonAppearance(s){const radius=s.shape==='pill'?999:s.shape==='square'?2:s.shape==='custom'?s.buttonRadius:15;const fill=s.buttonStyle==='outline'?'transparent':s.buttonStyle==='soft'?s.button+opacityHex(Math.round(s.buttonOpacity*.23)):s.button+opacityHex(s.buttonOpacity);
 const shadows={none:'none',soft:'0 5px 18px #00000015',floating:'0 12px 28px #00000024',hard:'4px 4px 0 '+(s.buttonBorderColor||s.fg)};
 return {borderRadius:radius,background:fill,color:s.buttonStyle==='solid'?s.buttonText:s.fg,border:s.buttonBorderWidth+'px solid '+(s.buttonBorderColor||s.button),boxShadow:shadows[s.buttonShadow],textAlign:s.buttonAlign==='inherit'?s.alignment:s.buttonAlign,fontFamily:s.buttonFont==='inherit'?s.font:s.buttonFont,fontWeight:Number(s.buttonWeight),minHeight:s.buttonHeight};
}
export function socialKind(url){try{const host=new URL(url).hostname.toLowerCase().replace(/^www\./,'');if(host==='instagram.com'||host.endsWith('.instagram.com'))return 'instagram';if(host==='youtube.com'||host.endsWith('.youtube.com')||host==='youtu.be')return 'youtube';if(host==='facebook.com'||host.endsWith('.facebook.com'))return 'facebook';if(host==='linkedin.com'||host.endsWith('.linkedin.com'))return 'linkedin';if(host==='github.com')return 'github';if(host==='tiktok.com'||host.endsWith('.tiktok.com'))return 'tiktok';if(host==='x.com'||host==='twitter.com')return 'x';return 'website';}catch{return 'website';}}

export function qrPalette(dark,light){
 const l=h=>{const rgb=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;};
 if(!hex(dark)||!hex(light)||((l(light)+.05)/(l(dark)+.05))<4.5)return {dark:'#161616',light:'#ffffff'};
 return {dark,light};
}
