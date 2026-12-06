'use client';
import {useEffect,useState} from 'react';
import {supabase} from '../lib/supabase';
export default function VersionHistory({id,onRestore}){
 const [rows,setRows]=useState([]),[status,setStatus]=useState(''),[refresh,setRefresh]=useState(0);
 useEffect(()=>{let ignore=false;if(!supabase)return;setStatus('Loading history…');supabase.from('page_versions').select('id,created_at,snapshot').eq('page_id',id).order('created_at',{ascending:false}).order('id',{ascending:false}).limit(30).then(({data,error})=>{if(ignore)return;setRows(data||[]);setStatus(error?error.message:'');});return()=>{ignore=true};},[id,refresh]);
 if(!supabase)return <p className="muted">Publication history requires Supabase.</p>;
 return <section className="fields"><div className="inline"><h3>Published versions</h3><button className="secondary" onClick={()=>setRefresh(n=>n+1)}>Refresh</button></div>{status&&<small role="status">{status}</small>}{!status&&!rows.length&&<p className="muted">Publish a page to create its first version.</p>}{rows.map(r=><div className="premium-version-row" key={r.id}><div><strong>{r.snapshot?.heading||'Publication'}</strong><p className="muted">{new Date(r.created_at).toLocaleString()}</p></div><button className="secondary" onClick={()=>onRestore(r.snapshot)}>Restore draft</button></div>)}<small className="muted">Up to 30 recent publications. Restoring does not publish automatically.</small></section>;
}
