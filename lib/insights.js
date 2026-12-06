
const iso=d=>new Date(d).toISOString().slice(0,10);
export function reportDates(period,start,end,now=Date.now()){
 const today=iso(now),validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&iso(Date.parse(s))===s;
 if(period==='all')return {start:null,end:today,valid:true};
 if(period==='custom')return {start,end,valid:validDate(start)&&validDate(end)&&start<=end&&end<=today};
 const days=Number(period);
 return {start:iso(now-(Math.max(1,days||30)-1)*86400000),end:today,valid:[7,30,90,365].includes(days)};
}
export function filterRows(rows,{source='all',device='all',link='all'}={}){
 return rows.filter(r=>(source==='all'||r.source===source)&&(device==='all'||r.device===device)&&(link==='all'||r.kind==='view'||r.block_id===link));
}
export function summarize(rows,range={}){
 let views=0,clicks=0,qrViews=0;const byLink=Object.create(null),groups=new Map();
 const earliest=range.start||rows.reduce((a,r)=>!a||r.day<a?r.day:a,null),latest=range.end||rows.reduce((a,r)=>!a||r.day>a?r.day:a,null);
 const span=earliest&&latest?(Date.parse(latest)-Date.parse(earliest))/86400000:0;
 const granularity=span>92?'monthly':'daily',bucket=r=>granularity==='monthly'?r.day.slice(0,7):r.day;
 for(const row of rows){const count=Number(row.count)||0;if(row.kind==='view'){views+=count;if(row.qr)qrViews+=count;}else if(row.kind==='click'){clicks+=count;byLink[row.block_id]=(byLink[row.block_id]||0)+count;}if(range.valid){const key=bucket(row),g=groups.get(key)||{period:key,views:0,clicks:0};if(row.kind==='view')g.views+=count;else if(row.kind==='click')g.clicks+=count;groups.set(key,g);}}
 return {views,clicks,qrViews,byLink,granularity,series:[...groups.values()].sort((a,b)=>a.period.localeCompare(b.period))};
}
// Escape quotes, newlines and spreadsheet formula prefixes.
export function csvCell(value){let s=String(value??'');if(/^[\s]*[=+@-]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
export function detailCSV(rows,names=new Map()){
 return [['date','event','link_id','link_title','source','device','qr_attributed','count'],...rows.map(r=>[r.day,r.kind,r.block_id,names.get(r.block_id)||'',r.source,r.device,r.qr?'yes':'no',r.count])].map(row=>row.map(csvCell).join(',')).join('\n');
}
export function activityCSV(series){return ['period,views,clicks',...series.map(r=>[r.period,r.views,r.clicks].map(csvCell).join(','))].join('\n');}
