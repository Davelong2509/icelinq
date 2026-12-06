import {extractPalette,qrLogoBounds} from './creative.js';
import {qrPalette} from './design.js';
import QRCode from 'qrcode';
export function loadImage(src){return new Promise((resolve,reject)=>{const img=new Image(),timer=setTimeout(()=>{img.src='';reject(Error('Image loading timed out'));},10000);img.crossOrigin='anonymous';img.onload=()=>{clearTimeout(timer);resolve(img);};img.onerror=()=>{clearTimeout(timer);reject(Error('Image cannot be read. Upload a local file or a CORS-enabled image.'));};img.src=src;});}
export async function paletteFromImage(src){const img=await loadImage(src),canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,64,64);const colors=extractPalette(ctx.getImageData(0,0,64,64).data);if(!colors.length)throw Error('No visible colours found');return colors;}
export async function paletteFromFile(file){if(!file||!['image/png','image/jpeg','image/webp','image/gif'].includes(file.type)||file.size>10*1024*1024)throw Error('Choose a JPG, PNG, WebP or GIF up to 10 MB');const src=URL.createObjectURL(file);try{return await paletteFromImage(src);}finally{URL.revokeObjectURL(src);}}
export async function makeBrandedQR(url,dark,light,logo){
 const color=qrPalette(dark,light),canvas=document.createElement('canvas');
 await QRCode.toCanvas(canvas,url,{width:640,margin:4,errorCorrectionLevel:logo?'H':'M',color});
 if(!logo)return {data:canvas.toDataURL('image/png'),warning:''};
 try{const img=await loadImage(logo),ctx=canvas.getContext('2d'),{size,x,y}=qrLogoBounds(canvas.width);
 // Central mark with a quiet background, small footprint and high error correction.
 const inset=Math.max(4,Math.round(size*.09));ctx.fillStyle=color.light;ctx.fillRect(x,y,size,size);const scale=Math.min((size-2*inset)/img.naturalWidth,(size-2*inset)/img.naturalHeight);const w=img.naturalWidth*scale,h=img.naturalHeight*scale;ctx.drawImage(img,x+(size-w)/2,y+(size-h)/2,w,h);
 return {data:canvas.toDataURL('image/png'),warning:'Scan-test the branded code before printing.'};
 }catch{const data=await QRCode.toDataURL(url,{width:640,margin:4,errorCorrectionLevel:'H',color});return {data,warning:'Logo could not be loaded for export. Showing an unbranded QR code; upload the logo directly.'};}
}
