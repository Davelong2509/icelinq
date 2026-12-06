import {notFound} from 'next/navigation';
import BioPage from '../../components/BioPage';
import {demo} from '../../lib/model';
import {publicDbConfigured,loadPublicPage} from '../../lib/public-db';
export const dynamic='force-dynamic';
export async function generateMetadata({params}){const {slug}=await params;if(!publicDbConfigured())return {title:'IceLinq'};const result=await loadPublicPage(slug);if(result.kind!=='found')return {title:'IceLinq'};const p=result.page,title=p.seoTitle||p.heading,description=p.seoDescription||p.bio;return {title,description,openGraph:{title,description,...(p.avatar?{images:[p.avatar]}:{})},twitter:{card:'summary',title,description}};}
export default async function PublicPage({params}){
 const {slug}=await params;
 if(!publicDbConfigured()){if(slug==='savvysphere')return <BioPage page={demo}/>;notFound();}
 const result=await loadPublicPage(slug);
 if(result.kind==='missing')notFound();
 if(result.kind!=='found')throw new Error('Public page temporarily unavailable');
 return <BioPage page={result.page} slug={slug} allowRedirect={!result.stale}/>;
}
