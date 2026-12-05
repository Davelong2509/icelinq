import {createClient} from '@supabase/supabase-js';
import {notFound} from 'next/navigation';
import BioPage from '../../components/BioPage';
import {demo} from '../../lib/model';
export const dynamic='force-dynamic';
export default async function PublicPage({params}){const {slug}=await params;const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;if(!url||!key){if(slug==='savvysphere')return <BioPage page={demo}/>;notFound();}const db=createClient(url,key,{auth:{persistSession:false}});const {data,error}=await db.rpc('public_page',{p_slug:slug});if(error||!data)notFound();return <BioPage page={data} slug={slug}/>;}
