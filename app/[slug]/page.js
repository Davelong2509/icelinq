import {notFound,redirect} from 'next/navigation';
import BioPage from '../../components/BioPage';
import {demo} from '../../lib/model';
import {publicDbConfigured,loadPublicPage} from '../../lib/public-db';
export const dynamic='force-dynamic';
export default async function PublicPage({params}){
 const {slug}=await params;
 const publicUrl=process.env.NEXT_PUBLIC_ICELINQ_PUBLIC_URL;
 if(publicUrl&&publicDbConfigured()&&/^[a-z0-9][a-z0-9-]{0,59}$/.test(slug))redirect(new URL('/'+slug,publicUrl).href);
 if(!publicDbConfigured()){if(slug==='savvysphere')return <BioPage page={demo}/>;notFound();}
 const result=await loadPublicPage(slug);
 if(result.kind==='missing')notFound();
 if(result.kind!=='found')throw new Error('Public page temporarily unavailable');
 return <BioPage page={result.page} slug={slug}/>;
}
