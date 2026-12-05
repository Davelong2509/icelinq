import {checkPublicDatabase} from '../../../lib/public-db';
export const dynamic='force-dynamic';
export async function GET(){
 const ok=await checkPublicDatabase();
 return Response.json({status:ok?'healthy':'unavailable'},{status:ok?200:503,headers:{'Cache-Control':'no-store'}});
}
