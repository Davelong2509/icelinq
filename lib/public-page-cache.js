/** Bounded, per-instance public snapshots. Never caches private drafts. */
export function createPublicPageLoader({fetchPage,now=Date.now,maxEntries=64,staleMs=300000}) {
 const cache=new Map(), pending=new Map();
 async function load(slug) {
  if(!/^[a-z0-9][a-z0-9-]{0,59}$/.test(slug))return {kind:'missing'};
  if(pending.has(slug))return pending.get(slug);
  const task=(async()=>{
   let result;
   try{result=await fetchPage(slug);}catch{result={kind:'unavailable',retryable:true};}
   if(result.kind==='found'){
    cache.delete(slug);cache.set(slug,{page:result.page,at:now()});
    while(cache.size>maxEntries)cache.delete(cache.keys().next().value);
    return {...result,stale:false};
   }
   if(result.kind==='unavailable'&&result.retryable){
    const last=cache.get(slug);
    if(last&&now()-last.at<staleMs)return {kind:'found',page:last.page,stale:true};
   }
   cache.delete(slug);
   return result;
  })();
  pending.set(slug,task);
  try{return await task;}finally{pending.delete(slug);}
 }
 return load;
}
